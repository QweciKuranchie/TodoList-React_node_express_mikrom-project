import {
  EntityRepository,
  UniqueConstraintViolationException,
} from "@mikro-orm/core";
import { TaskEntity } from "../entities/task.entity";
import { UserEntity } from "../entities/user.entity";
import express from "express";
import { auth } from "../middleware/auth";
import db from "../helpers/db.helper";
// Tasks routes (protected by auth)
const tasksRouter = express.Router();
tasksRouter.use((req, res, next) =>
  auth(req, res, next, db.users as EntityRepository<UserEntity>)
); // Protect all task routes

tasksRouter.get("/", async (req, res) => {
  const tasks = await db.tasks!.find({
    user: req.user,
  });
  res.send(tasks);
});

tasksRouter.get("/:id", async (req, res) => {
  const { id } = req.params;
  if (id) {
    const task = await db.tasks!.find({ id: Number(id), user: req.user });
    return res.send(task);
  }
  return res.status(404).send("Not Found");
});

tasksRouter.delete("/:id", async (req, res) => {
  const { id } = req.params;
  if (id) {
    const successNumber = await db.tasks!.nativeDelete({
      id: Number(id),
      user: req.user,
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
    { id: Number(id), user: req.user },
    allowedFields
  );
  if (successNumber === 0) {
    return res.status(404).send("Not Found");
  }

  // Fetch and return the updated task
  const updatedTask = await db.tasks!.findOne({
    id: Number(id),
    user: req.user,
  });
  return res.send(updatedTask);
});

export default tasksRouter;
