import { Request, Response } from "express";
import { StoreRepository } from "../repo/StoreRepo";
import { RatingRepository } from "../repo/RatingRepo";
import { UserRepository } from '../repo/userRepo'; // ADD THIS


/*
    Model - Store
    Get stores functionality
*/

// Status codes
const status = {
  success: 200,
  error: 500
};

export const createStore = async (req: Request, res: Response) => {
  try {
    const { name, email, address, owner_email } = req.body;

    if (!name || !email || !address || !owner_email) {
      return res.status(400).json({
        error: "Name, email, address, and owner email are required"
      });
    }

    const existingStore = await StoreRepository.findByEmail(email);
    if (existingStore) {
      return res.status(400).json({
        error: "Store already exists with this email"
      });
    }

    const owner = await UserRepository.findByEmail(owner_email);
    if (!owner) {
      return res.status(400).json({
        error: "Owner not found with this email"
      });
    }

    const newStore = await StoreRepository.createStore({
      name,
      email,
      address,
      owner_id: owner.id
    });

    return res.status(201).json({
      message: "Store created successfully",
      store: newStore
    });

  } catch (error: any) {
    console.error('StoreController - createStore error:', error);
    return res.status(500).json({ error: error.message });
  }
};


/**
 * Get all stores
 */
export const getStores = async (req: Request, res: Response) => {
  try {
    const { 
      name, 
      email, 
      owner_id,
      sortBy = 'created_at', 
      sortOrder = 'DESC'
    } = req.body;

    const limitNum = parseInt(req.body.limit) || 10;
    const offsetNum = parseInt(req.body.offset) || 0;

    const { stores, totalCount } = await StoreRepository.getStores({
      name: name as string,
      email: email as string,
      owner_id: owner_id ? parseInt(owner_id as string) : undefined,
      sortBy: sortBy as string,
      sortOrder: sortOrder as 'ASC' | 'DESC',
      limit: limitNum,
      offset: offsetNum
    });

    return res.status(status.success).json({
      stores,
      pagination: {
        currentPage: Math.floor(offsetNum / limitNum) + 1, // ✅ derive page from offset
        totalPages: Math.ceil(totalCount / limitNum),
        totalStores: totalCount,
        storesPerPage: limitNum
      }
    });
  } catch (error: any) {
    console.error('StoreController - getStores error:', error);
    return res.status(status.error).json({ error: error.message });
  }
};

export const getStoresAverageRatings = async (req: Request, res: Response) => {
  try {
    const { storeIds } = req.body;

    if (!Array.isArray(storeIds) || storeIds.length === 0) {
      return res.status(400).json({ message: "storeIds must be a non-empty array" });
    }

    const { stores, overall_total } = await RatingRepository.getStoresAverageRatings(storeIds);

    return res.status(200).json({
      data: stores,
      total: overall_total,
    });
  } catch (error) {
    console.error("Error fetching store ratings:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
