import { EntityRepository } from "@mikro-orm/core";
import { UserEntity } from "entities/user.entity";
import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../helpers/token.helper";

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

    const decodedToken = verifyAccessToken(token);

    if (decodedToken.tokenType !== "access") {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    const existing = await dbuser!.findOne({ id: decodedToken.userId });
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
      user?: UserEntity;
    }
  }
}
