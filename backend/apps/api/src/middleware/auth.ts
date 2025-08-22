import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { User } from "../models/User";

declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

const status = {
  unauthorized: 401,
  forbidden: 403,
  error: 500
};

export const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(status.unauthorized).json({ error: "Access token required" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    
    const user = await User.findByPk(decoded.userId, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(status.unauthorized).json({ error: "Invalid token - user not found" });
    }

    req.user = user;
    return next();
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      return res.status(status.unauthorized).json({ error: "Token expired" });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(status.unauthorized).json({ error: "Invalid token" });
    }
    console.error('Auth middleware error:', error);
    return res.status(status.error).json({ error: "Authentication failed" });
  }
};

export const requireRole = (role: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(status.unauthorized).json({ error: "Authentication required" });
    }

    if (req.user.role !== role) {
      return res.status(status.forbidden).json({ error: "Insufficient permissions" });
    }

    return next();
  };
};

export const requireAnyRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(status.unauthorized).json({ error: "Authentication required" });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(status.forbidden).json({ 
        error: `Required roles: ${roles.join(', ')}` 
      });
    }

    return next();
  };
};

export const requireOwnerOrAdmin = (paramName: string = 'id') => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(status.unauthorized).json({ error: "Authentication required" });
    }

    const resourceId = parseInt(req.params[paramName]);
    
    if (req.user.role === 'admin' || req.user.id === resourceId) {
      return next();
    }

    return res.status(status.forbidden).json({ error: "Access denied" });
  };
};

export const optionalAuth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      const user = await User.findByPk(decoded.id, {
        attributes: { exclude: ['password'] }
      });

      if (user) {
        req.user = user;
      }
    }

    return next();
  } catch (error) {
    return next();
  }
};
