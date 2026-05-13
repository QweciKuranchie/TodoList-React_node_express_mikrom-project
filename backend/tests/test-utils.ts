import request from "supertest";
import { app, configureRoutes } from "../server";
import db from "../helpers/db.helper";
import { UserRole } from "../entities/user.entity";

configureRoutes();

export const api = () => request(app);

export const registerUser = async (email: string, password = "password123") => {
  return api().post("/register").send({ email, password });
};

export const loginUser = async (email: string, password = "password123") => {
  return api().post("/login").send({ email, password });
};

export const promoteToAdmin = async (email: string) => {
  const user = await db.users!.findOne({ email });
  if (!user) {
    throw new Error(`User not found: ${email}`);
  }
  user.role = UserRole.ADMIN;
  await db.em!.flush();
  return user;
};
