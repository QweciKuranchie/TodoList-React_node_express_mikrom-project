import { EntityRepository } from "@mikro-orm/core";
import { UserEntity } from "entities/user.entity";
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const SECRET_KEY = "secretkeyappearshere";

export const auth = async (
  req: Request,
  res: Response,
  next: NextFunction,
  dbuser: EntityRepository<UserEntity>
) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const decodedToken = jwt.verify(token, SECRET_KEY) as {
      userId: number;
      email: string;
    };

    const existing = await dbuser!.findOne({ email: decodedToken.email });
    if (!existing) {
      return res.status(400).json({
        success: false,
        message: "Authentication required",
      });
    }
    req.user = existing;

    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

// Augment Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: { userId: number; email: string };
    }
  }
}
