import { Request, Response } from 'express';
import { RatingRepository } from '../repo/RatingRepo';

const status = {
  success: 200,
  created: 201,
  bad: 400,
  unauthorized: 401,
  error: 500
};

export const getRatings = async (req: Request, res: Response) => {
  try {
    console.log('Full req.user:', req.user); // Debug: check entire user object
    console.log('req.user?.id:', req.user?.id); // Debug: check specific ID
    //console.log('Is authenticated?', req.isAuthenticated?.()); // If using passport

    const { page = '1', limit = '10', sortBy = 'created_at', sortOrder = 'DESC' } = req.query;

    const result = await RatingRepository.getRatings({
      page: parseInt(page as string),
      limit: parseInt(limit as string),
      sortBy: sortBy as 'created_at' | 'name' | 'updated_at',
      sortOrder: sortOrder as 'ASC' | 'DESC',
      userId: req.user?.id, // This is undefined
    });

    return res.status(status.success).json(result);
  } catch (error: any) {
    console.error('RatingsController - getRatings error:', error);
    return res.status(status.error).json({ error: error.message });
  }
};

export const updateRatings = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(status.unauthorized).json({ error: 'Authentication required' });
    }

    const { storeId, rating } = req.body as { storeId?: number; rating?: number };

    if (!storeId || !rating) {
      return res.status(status.bad).json({ error: 'storeId and rating are required' });
    }

    const updated = await RatingRepository.updateRatings({
      userId: req.user.id,
      storeId: Number(storeId),
      rating: Number(rating)
    });

    return res.status(status.success).json({ message: 'Rating saved', rating: updated });
  } catch (error: any) {
    console.error('RatingsController - updateRatings error:', error);
    return res.status(status.error).json({ error: error.message });
  }
};

export const getStoreRatings = async (req: Request, res: Response) => {
  try {
    const { storeId } = req.params;
    const { page = '1', limit = '10', sortBy = 'created_at', sortOrder = 'DESC' } = req.query;

    const result = await RatingRepository.getStoreRatings({
      storeId: parseInt(storeId, 10),
      page: parseInt(page as string),
      limit: parseInt(limit as string),
      sortBy: sortBy as 'created_at' | 'updated_at',
      sortOrder: sortOrder as 'ASC' | 'DESC',
    });

    return res.status(status.success).json(result);
  } catch (error: any) {
    console.error('RatingsController - getStoreRatings error:', error);
    return res.status(status.error).json({ error: error.message });
  }
};

export const getStoreAverageRating = async (req: Request, res: Response) => {
  try {
    const { storeId } = req.params;

    const avgResult = await RatingRepository.getStoreAverageRating(parseInt(storeId, 10));

    return res.status(status.success).json(avgResult);
  } catch (error: any) {
    console.error('RatingsController - getStoreAverageRating error:', error);
    return res.status(status.error).json({ error: error.message });
  }
};
