import { Request, Response } from "express";
import { UserRepository } from "../repo/userRepo";
import { User, UserCreationAttributes } from "../models/User";
import jwt from 'jsonwebtoken';
import { authenticateToken } from "../middleware/auth";
import { getOffsetAndLimitFromRequest } from "./helper/request";
import { Logger } from "./helper/logger";
import { FilterItem } from "../models/pagination";

const status = {
  success: 200,
  created: 201,
  bad: 400,
  unauthorized: 401,
  forbidden: 403,
  notfound: 404,
  error: 500
};

export const createUser = async (req: Request, res: Response) => {
  try {
    const { name, email, address, password } = req.body;

    if (!name || !email || !password) {
      return res.status(status.bad).json({
        error: "Name, email, and password are required"
      });
    }

    const existingUser = await UserRepository.findByEmail(email);
    if (existingUser) {
      return res.status(status.bad).json({
        error: "User already exists with this email"
      });
    }

    const userData: UserCreationAttributes = {
      name,
      email,
      password,
      address: address || null,
      role: 'user'
    };

    const newUser = await UserRepository.createUser(userData);

    const { password: _, ...userWithoutPassword } = newUser.toJSON();

    return res.status(status.created).json({
      message: "User created successfully",
      user: userWithoutPassword
    });
  } catch (error: any) {
    console.error('UsersController - createUser error:', error);
    return res.status(status.error).json({ error: error.message });
  }
};

export const loginUser = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await UserRepository.findByEmail(email);
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const isPasswordValid = await user.checkPassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email,
        role: user.role 
      },
      process.env.JWT_SECRET!,
      { expiresIn: '24h' }
    );

    const { password: _, ...userWithoutPassword } = user.toJSON();

    return res.status(200).json({
      message: "Login successful",
      user: userWithoutPassword,
      token: token
    });
  } catch (error: any) {
    console.error("UsersController - loginUser error:", error);
    return res.status(500).json({ error: error.message });
  }
};

export const getUsers = async (req: Request, res: Response) => {
  try {
    if (req.user?.role !== "admin")
      return res.status(status.forbidden).json({ error: "Insufficient permissions" });

    const offset = req.body?.offset && req.body.offset >= 0 ? req.body.offset : 0;
    const limit = req.body?.limit && req.body.limit > 0 ? req.body.limit : 10;
    const filters: FilterItem[] = req.body?.filters || [];

    const { users, totalCount } = await UserRepository.getUsers(offset, limit, filters);

    return res.status(status.success).json({
      users,
      pagination: {
        offset,
        limit,
        totalUsers: totalCount,
        totalPages: Math.ceil(totalCount / limit),
        currentPage: Math.floor(offset / limit) + 1,
      },
    });
  } catch (error: any) {
    await Logger.logError("usersController", "getUsers", error, req);
    return res.status(status.error).json({ error: error.message });
  }
};

export const getUserById = async (req: Request, res: Response) => {
  try {
    const userId = parseInt(req.params.id);
    
    if (req.user?.role !== 'admin' && req.user?.id !== userId) {
      return res.status(status.forbidden).json({ error: "Insufficient permissions" });
    }

    const user = await UserRepository.findById(userId);
    
    if (!user) {
      return res.status(status.notfound).json({ error: "User not found" });
    }

    return res.status(status.success).json(user);
  } catch (error: any) {
    console.error('UsersController - getUserById error:', error);
    return res.status(status.error).json({ error: error.message });
  }
};

export const getCurrentUser = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(status.unauthorized).json({ error: "Not authenticated" });
    }

    const user = await UserRepository.findById(req.user.id);
    
    if (!user) {
      return res.status(status.notfound).json({ error: "User not found" });
    }

    return res.status(status.success).json(user);
  } catch (error: any) {
    console.error('UsersController - getCurrentUser error:', error);
    return res.status(status.error).json({ error: error.message });
  }
};

export const updateUserProfile = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(status.unauthorized).json({ error: "Not authenticated" });
    }

    const { name, address } = req.body;

    if (name && (name.length < 20 || name.length > 60)) {
      return res.status(status.bad).json({ error: "Name must be between 20 and 60 characters" });
    }

    if (address && address.length > 400) {
      return res.status(status.bad).json({ error: "Address cannot exceed 400 characters" });
    }

    const updatedUser = await UserRepository.updateUserProfile(req.user.id, {
      name,
      address
    });

    return res.status(status.success).json(updatedUser);
  } catch (error: any) {
    console.error('UsersController - updateUserProfile error:', error);
    return res.status(status.error).json({ error: error.message });
  }
};

export const updatePassword = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(status.unauthorized).json({ error: "Not authenticated" });
    }

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(status.bad).json({ error: "Current password and new password are required" });
    }

    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*])(?=.{8,16})/;
    if (!passwordRegex.test(newPassword)) {
      return res.status(status.bad).json({ 
        error: "Password must be 8-16 characters with at least one uppercase letter and one special character" 
      });
    }

    const user = await UserRepository.findByEmail(req.user.email);
    if (!user || !(await user.checkPassword(currentPassword))) {
      return res.status(status.unauthorized).json({ error: "Current password is incorrect" });
    }

    await UserRepository.updatePassword(req.user.id, newPassword);

    return res.status(status.success).json({ message: "Password updated successfully" });
  } catch (error: any) {
    console.error('UsersController - updatePassword error:', error);
    return res.status(status.error).json({ error: error.message });
  }
};

export const searchUsers = async (req: Request, res: Response) => {
  try {
    if (req.user?.role !== 'admin') {
      return res.status(status.forbidden).json({ error: "Insufficient permissions" });
    }

    const { query, limit = '10' } = req.query;

    if (!query || query.toString().length < 2) {
      return res.status(status.bad).json({ error: "Please provide at least 2 characters to search" });
    }

    const users = await UserRepository.searchUsers(
      query.toString(), 
      parseInt(limit as string)
    );

    return res.status(status.success).json(users);
  } catch (error: any) {
    console.error('UsersController - searchUsers error:', error);
    return res.status(status.error).json({ error: error.message });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    if (req.user?.role !== 'admin') {
      return res.status(status.forbidden).json({ error: "Insufficient permissions" });
    }

    const userId = parseInt(req.params.id);
    const deletedCount = await UserRepository.deleteUser(userId);

    if (deletedCount === 0) {
      return res.status(status.notfound).json({ error: "User not found" });
    }

    return res.status(status.success).json({ message: "User deleted successfully" });
  } catch (error: any) {
    console.error('UsersController - deleteUser error:', error);
    return res.status(status.error).json({ error: error.message });
  }
};

export const getUsersStats = async (req: Request, res: Response) => {
  try {
    if (req.user?.role !== 'admin') {
      return res.status(status.forbidden).json({ error: "Insufficient permissions" });
    }

    const [totalCount, usersByRole] = await Promise.all([
      UserRepository.getTotalUsersCount(),
      UserRepository.getUsersCountByRole()
    ]);

    return res.status(status.success).json({
      totalUsers: totalCount,
      usersByRole
    });
  } catch (error: any) {
    console.error('UsersController - getUsersStats error:', error);
    return res.status(status.error).json({ error: error.message });
  }
};
