import {
  EntityRepository,
  UniqueConstraintViolationException,
} from "@mikro-orm/core";
import { TaskEntity } from "../entities/task.entity";
import { UserEntity, UserRole } from "../entities/user.entity";
import express from "express";
import { auth } from "../middleware/auth";
import db from "../helpers/db.helper";
// Tasks routes (protected by auth)
const tasksRouter = express.Router();
tasksRouter.use((req, res, next) =>
  auth(req, res, next, db.users as EntityRepository<UserEntity>)
); // Protect all task routes

const isAdmin = (req: express.Request) =>
  (req.user?.role ?? UserRole.USER) === UserRole.ADMIN;

tasksRouter.get("/", async (req, res) => {
  const pageRaw = Array.isArray(req.query.page)
    ? req.query.page[0]
    : req.query.page;
  const limitRaw = Array.isArray(req.query.limit)
    ? req.query.limit[0]
    : req.query.limit;
  const completedRaw = Array.isArray(req.query.completed)
    ? req.query.completed[0]
    : req.query.completed;
  const dateRaw = Array.isArray(req.query.date)
    ? req.query.date[0]
    : req.query.date;
  const searchRaw = Array.isArray(req.query.search)
    ? req.query.search[0]
    : req.query.search;

  const page = Math.max(1, Number(pageRaw ?? 1) || 1);
  const limit = Math.min(100, Math.max(1, Number(limitRaw ?? 10) || 10));
  const offset = (page - 1) * limit;
  const search = typeof searchRaw === "string" ? searchRaw.trim() : "";

  const filters: any = {};
  if (!isAdmin(req)) {
    filters.user = req.user;
  }

  if (completedRaw !== undefined) {
    if (completedRaw === "true" || completedRaw === "1") {
      filters.done = true;
    } else if (completedRaw === "false" || completedRaw === "0") {
      filters.done = false;
    } else {
      return res.status(400).send({
        error: "Invalid completed filter. Use true/false.",
      });
    }
  }

  if (search) {
    filters.$or = [
      { name: { $like: `%${search}%` } },
      { description: { $like: `%${search}%` } },
    ];
  }

  if (typeof dateRaw === "string" && dateRaw.trim()) {
    const date = new Date(dateRaw);
    if (Number.isNaN(date.getTime())) {
      return res
        .status(400)
        .send({ error: "Invalid date filter. Use YYYY-MM-DD." });
    }
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    filters.createdAt = { $gte: start, $lt: end };
  }

  const [tasks, total] = await db.tasks!.findAndCount(filters, {
    limit,
    offset,
    orderBy: { createdAt: "desc" },
    populate: isAdmin(req) ? ["user"] : [],
  });

  const includeOwner = isAdmin(req);
  const safeTasks = tasks.map((task) => {
    const base = {
      id: task.id,
      name: task.name,
      description: task.description,
      done: task.done,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    } as any;
    if (includeOwner && task.user) {
      base.user = {
        id: task.user.id,
        email: task.user.email,
        name: task.user.name,
        role: task.user.role,
      };
    }
    return base;
  });

  return res.send({
    data: safeTasks,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      hasNext: offset + tasks.length < total,
      hasPrev: page > 1,
    },
  });
});

tasksRouter.get("/:id", async (req, res) => {
  const { id } = req.params;
  if (id) {
    const task = await db.tasks!.find(
      isAdmin(req)
        ? { id: Number(id) }
        : { id: Number(id), user: req.user }
    );
    return res.send(task);
  }
  return res.status(404).send("Not Found");
});

tasksRouter.delete("/:id", async (req, res) => {
  const { id } = req.params;
  if (id) {
    const successNumber = await db.tasks!.nativeDelete({
      ...(isAdmin(req)
        ? { id: Number(id) }
        : { id: Number(id), user: req.user }),
    });
    if (successNumber === 0) {
      return res.status(404).send("Not Found");
    }
    return res.send({ success: successNumber !== 0 });
  }
  return res.status(404).send("Not Found");
});

tasksRouter.post("/", async (req, res) => {
  try {
    const task = req.body;
    if (!task || typeof task !== "object") {
      return res
        .status(400)
        .send({ error: "Request body is required and must be an object" });
    }

    if (!task.name || typeof task.name !== "string") {
      return res
        .status(400)
        .send({ error: 'Field "name" is required and must be a string' });
    }
    const { name, description, done } = task as {
      name?: string;
      description?: string;
      done?: boolean;
    };

    if (!name) {
      return res.status(400).send({ error: "Name is required" });
    }

    const newTask = new TaskEntity();
    newTask.name = name;
    newTask.user = req.user;
    newTask.description = description ?? "";
    newTask.done = typeof done === "boolean" ? done : false;
    await db.em!.persistAndFlush(newTask);

    res.status(201).send(newTask);
  } catch (error: any) {
    if (error instanceof UniqueConstraintViolationException) {
      return res.status(400).send({
        error: "Task name must be unique",
      });
    }
    console.error("Error creating task:", error?.stack ?? error);
    if (process.env.NODE_ENV === "production") {
      return res.status(500).send("Internal Server Error");
    }
    return res.status(500).send({
      error: error?.message ?? "Internal Server Error",
      stack: error?.stack,
    });
  }
});

tasksRouter.put("/:id", async (req, res) => {
  const { id } = req.params;
  const data = req.body;
  if (!id) return res.status(400).send("Bad Request");

  if (!data || typeof data !== "object") {
    return res
      .status(400)
      .send({ error: "Request body is required and must be an object" });
  }

  // Only allow updating specific fields to prevent foreign key constraint errors
  const allowedFields: Partial<TaskEntity> = {};
  if (data.name !== undefined) allowedFields.name = data.name;
  if (data.description !== undefined)
    allowedFields.description = data.description;
  if (data.done !== undefined) allowedFields.done = data.done;

  if (Object.keys(allowedFields).length === 0) {
    return res.status(400).send({ error: "No valid fields to update" });
  }

  const successNumber = await db.tasks!.nativeUpdate(
    isAdmin(req)
      ? { id: Number(id) }
      : { id: Number(id), user: req.user },
    allowedFields
  );
  if (successNumber === 0) {
    return res.status(404).send("Not Found");
  }

  // Fetch and return the updated task
  const updatedTask = await db.tasks!.findOne({
    ...(isAdmin(req)
      ? { id: Number(id) }
      : { id: Number(id), user: req.user }),
  });
  return res.send(updatedTask);
});

export default tasksRouter;
