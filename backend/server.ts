import express, { Application } from "express";
import bodyParser from "body-parser";
import cors from "cors";
import { UniqueConstraintViolationException } from "@mikro-orm/core";
import { UserEntity } from "./entities/user.entity";
import bcrypt from "bcryptjs";
import tasksRouter from "./routers/task.router";
import userRouter from "./routers/user.router";
import dataBaseConfig from "./helpers/db.helper";
import { sendWelcomeEmail } from "./helpers/email.helper";
import dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();

const jwt = require("jsonwebtoken");

const app: Application = express();
const port: number = 3001; // Changed to 3001 since React will use 3000
const SECRET_KEY = "secretkeyappearshere";

// Configure CORS
app.use(
  cors({
    origin: "http://localhost:3000", // React app address
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

function configureRoutes() {
  // Middlewares first
  app.use(bodyParser.json());

  // simple request logger
  app.use((req, res, next) => {
    console.log(`[req] ${req.method} ${req.originalUrl}`);
    next();
  });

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

      const token = jwt.sign(
        {
          userId: existingUser.id,
          email: existingUser.email,
        },
        SECRET_KEY,
        { expiresIn: "1h" }
      );

      res.status(200).json({
        token,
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

      // Generate token
      const token = jwt.sign(
        {
          userId: newUser.id,
          email: newUser.email,
        },
        SECRET_KEY,
        { expiresIn: "1h" }
      );

      res.status(201).json({
        success: true,
        token,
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

  app.use("/tasks", tasksRouter);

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
