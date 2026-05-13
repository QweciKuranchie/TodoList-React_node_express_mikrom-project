import express, { Application } from "express";
import bodyParser from "body-parser";
import cors from "cors";
import { UniqueConstraintViolationException } from "@mikro-orm/core";
import { UserEntity, UserRole } from "./entities/user.entity";
import bcrypt from "bcryptjs";
import tasksRouter from "./routers/task.router";
import userRouter from "./routers/user.router";
import dataBaseConfig from "./helpers/db.helper";
import { sendWelcomeEmail, sendPasswordResetEmail } from "./helpers/email.helper";
import dotenv from "dotenv";
import {
  hashRefreshToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  getRefreshTokenExpiry,
  hashResetToken,
} from "./helpers/token.helper";
import crypto from "node:crypto";

// Load environment variables from .env file
dotenv.config();

export const app: Application = express();
const port: number = 3001; // Changed to 3001 since React will use 3000

const RESET_TOKEN_TTL_MINUTES = Number(process.env.RESET_TOKEN_TTL_MINUTES ?? 60);
const APP_BASE_URL = process.env.APP_BASE_URL || "http://localhost:3000";

// Manual CORS and logging - TOP PRIORITY
app.use((req, res, next) => {
  console.log(`[CORS-DEBUG] ${req.method} ${req.url} - Origin: ${req.headers.origin}`);
  
  // Set CORS headers manually
  res.header("Access-Control-Allow-Origin", "http://localhost:3000");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
  res.header("Access-Control-Allow-Credentials", "true");
  
  // Handle preflight
  if (req.method === "OPTIONS") {
    console.log(`[CORS-DEBUG] Handled OPTIONS preflight for ${req.url}`);
    return res.sendStatus(200);
  }
  
  next();
});

// Remove old cors middleware to avoid conflict
// app.use(cors(...));

let routesConfigured = false;

export function configureRoutes() {
  if (routesConfigured) return;
  routesConfigured = true;
  // Middlewares first
  app.use(bodyParser.json());

  // simple request logger (already at top)

  // Auth routes (no auth middleware needed)
  app.post("/login", async (req, res, next) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ message: "Email and password required" });
      }

      const existingUser = await dataBaseConfig.users!.findOne({ email });

      if (
        !existingUser ||
        !(await bcrypt.compare(password, existingUser.password))
      ) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const accessToken = signAccessToken({
        userId: existingUser.id,
        email: existingUser.email,
      });
      const refreshToken = signRefreshToken({
        userId: existingUser.id,
        email: existingUser.email,
      });

      existingUser.refreshTokenHash = hashRefreshToken(refreshToken);
      existingUser.refreshTokenExpiresAt = getRefreshTokenExpiry();
      await dataBaseConfig.em!.flush();

      res.status(200).json({
        accessToken,
        refreshToken,
        message: "Login successful",
      });
    } catch (error) {
      console.error("Login error:", error);
      next(error);
    }
  });

  app.post("/register", async (req, res, next) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: "Invalid credentials",
        });
      }

      // Check if user exists
      /*const existing = await db.users!.findOne({ email });
      if (existing) {
        return res.status(400).json({ 
          success: false,
          message: "Email already registered" 
        });
      }*/

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Create user
      const newUser = new UserEntity();
      newUser.email = email;
      newUser.password = hashedPassword;
      newUser.role = UserRole.USER;

      try {
        await dataBaseConfig.em!.persistAndFlush(newUser);
      } catch (err) {
        if (err instanceof UniqueConstraintViolationException) {
          return res.status(400).json({ message: "Email already registered" });
        }
        throw err;
      }

      // Send welcome email
      try {
        await sendWelcomeEmail(newUser.email);
      } catch (emailError) {
        console.error("Failed to send welcome email:", emailError);
        // Don't fail the registration if email fails, just log it
      }

      // Generate tokens
      const accessToken = signAccessToken({
        userId: newUser.id,
        email: newUser.email,
      });
      const refreshToken = signRefreshToken({
        userId: newUser.id,
        email: newUser.email,
      });

      newUser.refreshTokenHash = hashRefreshToken(refreshToken);
      newUser.refreshTokenExpiresAt = getRefreshTokenExpiry();
      await dataBaseConfig.em!.flush();

      res.status(201).json({
        success: true,
        accessToken,
        refreshToken,
        message: "Registration successful",
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({
        success: false,
        message: "An error occurred during registration",
      });
    }
  });

  app.post("/forgot-password", async (req, res) => {
    const { email } = req.body ?? {};
    if (!email || typeof email !== "string") {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await dataBaseConfig.users!.findOne({ email });
    if (user) {
      const resetToken = crypto.randomBytes(32).toString("hex");
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + RESET_TOKEN_TTL_MINUTES);

      user.passwordResetTokenHash = hashResetToken(resetToken);
      user.passwordResetTokenExpiresAt = expiresAt;
      await dataBaseConfig.em!.flush();

      const resetLink = `${APP_BASE_URL}/?reset_token=${resetToken}`;

      try {
        await sendPasswordResetEmail(email, resetLink);
      } catch (error) {
        console.error("Password reset email failed:", error);
      }
    }

    return res.status(200).json({
      message: "If an account exists, a reset link has been sent.",
    });
  });

  app.post("/reset-password", async (req, res) => {
    const { token, password } = req.body ?? {};
    if (!token || !password) {
      return res.status(400).json({ message: "Token and password required" });
    }
    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const tokenHash = hashResetToken(token);
    const user = await dataBaseConfig.users!.findOne({
      passwordResetTokenHash: tokenHash,
    });
    if (
      !user ||
      !user.passwordResetTokenHash ||
      !user.passwordResetTokenExpiresAt
    ) {
      return res.status(400).json({ message: "Invalid or expired reset token" });
    }

    if (user.passwordResetTokenExpiresAt < new Date()) {
      user.passwordResetTokenHash = null;
      user.passwordResetTokenExpiresAt = null;
      await dataBaseConfig.em!.flush();
      return res.status(400).json({ message: "Reset token expired" });
    }

    if (tokenHash !== user.passwordResetTokenHash) {
      return res.status(400).json({ message: "Invalid or expired reset token" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    user.password = hashedPassword;
    user.passwordResetTokenHash = null;
    user.passwordResetTokenExpiresAt = null;
    user.refreshTokenHash = null;
    user.refreshTokenExpiresAt = null;
    await dataBaseConfig.em!.flush();

    return res.status(200).json({ success: true, message: "Password updated" });
  });

  app.post("/refresh", async (req, res) => {
    const { refreshToken } = req.body ?? {};
    if (!refreshToken || typeof refreshToken !== "string") {
      return res.status(400).json({ message: "Refresh token required" });
    }

    try {
      const decoded = verifyRefreshToken(refreshToken);
      if (decoded.tokenType !== "refresh") {
        return res.status(401).json({ message: "Invalid refresh token" });
      }

      const user = await dataBaseConfig.users!.findOne({
        id: decoded.userId,
      });
      if (!user || !user.refreshTokenHash || !user.refreshTokenExpiresAt) {
        return res.status(401).json({ message: "Invalid refresh token" });
      }

      if (user.refreshTokenExpiresAt < new Date()) {
        user.refreshTokenHash = null;
        user.refreshTokenExpiresAt = null;
        await dataBaseConfig.em!.flush();
        return res.status(401).json({ message: "Refresh token expired" });
      }

      const incomingHash = hashRefreshToken(refreshToken);
      if (incomingHash !== user.refreshTokenHash) {
        user.refreshTokenHash = null;
        user.refreshTokenExpiresAt = null;
        await dataBaseConfig.em!.flush();
        return res.status(401).json({ message: "Refresh token revoked" });
      }

      const newAccessToken = signAccessToken({
        userId: user.id,
        email: user.email,
      });
      const newRefreshToken = signRefreshToken({
        userId: user.id,
        email: user.email,
      });

      user.refreshTokenHash = hashRefreshToken(newRefreshToken);
      user.refreshTokenExpiresAt = getRefreshTokenExpiry();
      await dataBaseConfig.em!.flush();

      return res.status(200).json({
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      });
    } catch (error) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }
  });

  app.post("/logout", async (req, res) => {
    const { refreshToken } = req.body ?? {};
    if (!refreshToken || typeof refreshToken !== "string") {
      return res.status(400).json({ message: "Refresh token required" });
    }

    try {
      const decoded = verifyRefreshToken(refreshToken);
      const user = await dataBaseConfig.users!.findOne({
        id: decoded.userId,
      });
      if (user) {
        user.refreshTokenHash = null;
        user.refreshTokenExpiresAt = null;
        await dataBaseConfig.em!.flush();
      }
    } catch (error) {
      // ignore invalid refresh token on logout
    }

    return res.status(200).json({ success: true });
  });

  app.use("/tasks", tasksRouter);
  app.use("/todos", tasksRouter);

  app.use("/user", userRouter);

  // Global error handler - must be last
  app.use(
    (
      err: any,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      console.error("Unhandled error:", err?.stack ?? err);
      if (res.headersSent) return next(err);
      if (process.env.NODE_ENV === "production") {
        return res.status(500).send({ error: "Internal Server Error" });
      }
      res.status(500).send({
        error: err?.message ?? "Internal Server Error",
        stack: err?.stack,
      });
    }
  );
}

// keep backward-compatible start
if (require.main === module) {
  (async () => {
    configureRoutes();
    app.listen(port, () => {
      console.log(`listening on port ${port}`);
    });
  })();
}
