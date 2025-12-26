import express from "express";
import { auth } from "../middleware/auth";
import { EntityRepository } from "@mikro-orm/core";
import { UserEntity } from "../entities/user.entity";
import db from "../helpers/db.helper";
// User routes (protected by auth)
const userRouter = express.Router();
userRouter.use((req, res, next) =>
  auth(req, res, next, db.users as EntityRepository<UserEntity>)
);

userRouter.get("/me", async (req, res) => {
  const user = req?.user;
  res.send(user);
});

export default userRouter;
