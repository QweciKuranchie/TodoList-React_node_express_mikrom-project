import { Request, Response, NextFunction } from "express";
import { UserRole } from "../entities/user.entity";

// Role-based access control (RBAC) middleware to gate routes by user role.
export const requireRoles =
  (...roles: UserRole[]) =>
  (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const role = user.role ?? UserRole.USER;
    if (!roles.includes(role)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    return next();
  };
