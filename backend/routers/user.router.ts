import express from "express";
import { auth } from "../middleware/auth";
import { EntityRepository, UniqueConstraintViolationException } from "@mikro-orm/core";
import { UserEntity, UserRole } from "../entities/user.entity";
import { requireRoles } from "../middleware/authorize";
import db from "../helpers/db.helper";
// User routes (protected by auth)
const userRouter = express.Router();
userRouter.use((req, res, next) =>
  auth(req, res, next, db.users as EntityRepository<UserEntity>)
);

const toSafeUser = (user: UserEntity) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role ?? UserRole.USER,
});

userRouter.get("/me", async (req, res) => {
  if (!req.user) {
    return res.status(401).send({ message: "Authentication required" });
  }
  return res.send(toSafeUser(req.user));
});

userRouter.get("/", requireRoles(UserRole.ADMIN), async (req, res) => {
  const users = await db.users!.findAll();
  return res.send(users.map(toSafeUser));
});

userRouter.get("/:id", requireRoles(UserRole.ADMIN), async (req, res) => {
  const { id } = req.params;
  if (!id) return res.status(400).send("Bad Request");
  const user = await db.users!.findOne({ id: Number(id) });
  if (!user) return res.status(404).send("Not Found");
  return res.send(toSafeUser(user));
});

userRouter.patch("/:id", requireRoles(UserRole.ADMIN), async (req, res) => {
  const { id } = req.params;
  const data = req.body;
  if (!id) return res.status(400).send("Bad Request");

  if (!data || typeof data !== "object") {
    return res
      .status(400)
      .send({ error: "Request body is required and must be an object" });
  }

  const updates: Partial<UserEntity> = {};
  if (data.email !== undefined) {
    if (typeof data.email !== "string" || !data.email.trim()) {
      return res.status(400).send({ error: "Email must be a non-empty string" });
    }
    updates.email = data.email.trim();
  }

  if (data.name !== undefined) {
    if (typeof data.name !== "string") {
      return res.status(400).send({ error: "Name must be a string" });
    }
    updates.name = data.name;
  }

  if (data.role !== undefined) {
    if (
      typeof data.role !== "string" ||
      !Object.values(UserRole).includes(data.role as UserRole)
    ) {
      return res.status(400).send({ error: "Role must be USER or ADMIN" });
    }
    updates.role = data.role as UserRole;
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).send({ error: "No valid fields to update" });
  }

  const user = await db.users!.findOne({ id: Number(id) });
  if (!user) return res.status(404).send("Not Found");

  Object.assign(user, updates);

  try {
    await db.em!.flush();
  } catch (error: any) {
    if (error instanceof UniqueConstraintViolationException) {
      return res.status(400).send({ error: "Email already registered" });
    }
    console.error("Error updating user:", error?.stack ?? error);
    if (process.env.NODE_ENV === "production") {
      return res.status(500).send("Internal Server Error");
    }
    return res.status(500).send({
      error: error?.message ?? "Internal Server Error",
      stack: error?.stack,
    });
  }

  return res.send(toSafeUser(user));
});

userRouter.delete("/:id", requireRoles(UserRole.ADMIN), async (req, res) => {
  const { id } = req.params;
  if (!id) return res.status(400).send("Bad Request");

  const user = await db.users!.findOne({ id: Number(id) });
  if (!user) return res.status(404).send("Not Found");

  await db.tasks!.nativeDelete({ user });
  await db.users!.nativeDelete({ id: Number(id) });

  return res.send({ success: true });
});

export default userRouter;
