import { Op, QueryTypes } from 'sequelize';
import { sequelize } from '../config/postgreDB';
import { Store } from '../models/Store';
import { Rating } from '../models/Ratings';

export class RatingRepository {
  /**
   * Get store listings with overall rating and the current user's rating
   */
  // public static async getRatings(params: {
  //   userId?: number;
  //   page?: number;
  //   limit?: number;
  //   sortBy?: 'created_at' | 'name' | 'updated_at';
  //   sortOrder?: 'ASC' | 'DESC';
  // } = {}) {
  //   const schema = process.env.POSTGRES_SCHEMA || 'store_ratings';
  //   const pageNum = params.page ?? 1;
  //   const limitNum = params.limit ?? 10;
  //   const offset = (pageNum - 1) * limitNum;

  //   // Correlated subqueries for aggregate and user-specific rating
  //   console.log("Schema used in repo:", process.env.POSTGRES_SCHEMA);
  //   const overallRatingLiteral = sequelize.literal(
  //     `(SELECT COALESCE(AVG(r.rating), 0)
  //        FROM "${schema}"."ratings" r
  //       WHERE r."store_id" = "Store"."id")`
  //   );

  //   const userRatingLiteral = params.userId
  //     ? sequelize.literal(
  //         `(SELECT r.rating
  //            FROM "${schema}"."ratings" r
  //           WHERE r."store_id" = "Store"."id" AND r."user_id" = ${params.userId}
  //           LIMIT 1)`
  //       )
  //     : sequelize.literal('NULL');

  //   const { count, rows } = await Store.findAndCountAll({
  //     attributes: [
  //       'id',
  //       'name',
  //       'address',
  //       [overallRatingLiteral, 'overallRating'],
  //       [userRatingLiteral, 'userRating']
  //     ],
  //     order: [[params.sortBy || 'created_at', params.sortOrder || 'DESC']],
  //     limit: limitNum,
  //     offset
  //   });

  //   return {
  //     stores: rows,
  //     pagination: {
  //       currentPage: pageNum,
  //       totalPages: Math.ceil(count / limitNum),
  //       totalStores: count,
  //       storesPerPage: limitNum
  //     }
  //   };
  // }

  // RatingRepository.ts

  public static async getRatings(params: {
    page?: number;
    limit?: number;
    sortBy?: 'created_at' | 'name' | 'updated_at';
    sortOrder?: 'ASC' | 'DESC';
    userId?: number;
  } = {}) {
    const schema = process.env.POSTGRES_SCHEMA || 'store_ratings';
    const pageNum = params.page ?? 1;
    const limitNum = params.limit ?? 10;
    const offset = (pageNum - 1) * limitNum;
  
    // Simple: Use COALESCE to handle both cases in one query
    const { count, rows } = await Store.findAndCountAll({
      attributes: [
        'id',
        'name',
        'address',
        [
          sequelize.literal(
            `(SELECT COALESCE(AVG(r.rating),0) 
             FROM "${schema}"."ratings" r 
             WHERE r."store_id" = "Store"."id")`
          ),
          'overallRating',
        ],
        [
          sequelize.literal(
            `(SELECT COALESCE(
              (SELECT r.rating 
               FROM "${schema}"."ratings" r 
               WHERE r."store_id" = "Store"."id" 
                 AND r."user_id" = ${params.userId || 'NULL'}
               LIMIT 1),
              NULL
            ))`
          ),
          'userRating',
        ],
      ],
      order: [[params.sortBy || 'created_at', params.sortOrder || 'DESC']],
      limit: limitNum,
      offset,
    });
  
    return {
      stores: rows,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(count / limitNum),
        totalStores: count,
        storesPerPage: limitNum,
      },
    };
  }

  /**
   * Create or update a user's rating for a store (1..5)
   */
  public static async updateRatings(params: { userId: number; storeId: number; rating: number }) {
    const { userId, storeId, rating } = params;

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new Error('Rating must be an integer between 1 and 5');
    }

    // Upsert ensures submit or modify existing
    const [record] = await Rating.upsert({
      user_id: userId,
      store_id: storeId,
      rating
    }, { returning: true });

    return record;
  }

  public static async getStoreRatings({
    storeId,
    page,
    limit,
    sortBy,
    sortOrder,
  }: {
    storeId: number;
    page: number;
    limit: number;
    sortBy: string;
    sortOrder: 'ASC' | 'DESC';
  }) {
    const offset = (page - 1) * limit;
  
    const ratings = await sequelize.query(
      `
      SELECT r.id, r.rating, r.created_at,
             u.id AS user_id, u.name AS user_name, u.email AS user_email
      FROM store_ratings.ratings r
      JOIN store_ratings.users u ON r.user_id = u.id
      WHERE r.store_id = $1
      ORDER BY ${sortBy} ${sortOrder}
      LIMIT $2 OFFSET $3
      `,
      {
        bind: [storeId, limit, offset],
        type: QueryTypes.SELECT,
      }
    );
  
    return ratings;
  }
  
  public static async getStoreAverageRating(storeId: number) {
    const result = await sequelize.query(
      `
      SELECT store_id,
             AVG(rating)::numeric(10,2) AS avg_rating,
             COUNT(*) AS total_ratings
      FROM store_ratings.ratings
      WHERE store_id = $1
      GROUP BY store_id
      `,
      {
        bind: [storeId],
        type: QueryTypes.SELECT,
      }
    );
  
    return result[0] || { store_id: storeId, avg_rating: null, total_ratings: 0 };
  }  

  // public static async getStoresAverageRatings(storeIds: number[]) {
  //   if (!storeIds || storeIds.length === 0) return [];
  
  //   const result = await sequelize.query(
  //     `
  //     SELECT store_id,
  //            AVG(rating)::numeric(10,2) AS avg_rating,
  //            COUNT(*) AS total_ratings
  //     FROM store_ratings.ratings
  //     WHERE store_id = ANY(ARRAY[:storeIds]::int[])
  //     GROUP BY store_id
  //     `,
  //     {
  //       replacements: { storeIds },
  //       type: QueryTypes.SELECT,
  //     }
  //   );
  
  //   const ratingsMap = result.reduce((acc: Record<number, any>, curr: any) => {
  //     acc[curr.store_id] = curr;
  //     return acc;
  //   }, {});
  
  //   return storeIds.map(id => ratingsMap[id] || { store_id: id, avg_rating: null, total_ratings: 0 });
  // }

 
  public static async getStoresAverageRatings(storeIds: number[]): Promise<{ stores: any[]; overall_total: number }> {
    if (!storeIds || storeIds.length === 0) {
      return { stores: [], overall_total: 0 };
    }
  
    const result = await sequelize.query(
      `
      SELECT store_id,
             AVG(rating)::numeric(10,2) AS avg_rating,
             COUNT(*) AS total_ratings
      FROM store_ratings.ratings
      WHERE store_id = ANY(ARRAY[:storeIds]::int[])
      GROUP BY store_id
      `,
      {
        replacements: { storeIds },
        type: QueryTypes.SELECT,
      }
    );
  
    const overall = await sequelize.query(
      `
      SELECT COUNT(*)::int AS overall_total
      FROM store_ratings.ratings
      WHERE store_id = ANY(ARRAY[:storeIds]::int[])
      `,
      {
        replacements: { storeIds },
        type: QueryTypes.SELECT,
      }
    );
  
    const ratingsMap = (result as any[]).reduce((acc: Record<number, any>, curr: any) => {
      acc[curr.store_id] = curr;
      return acc;
    }, {});
  
    const stores = storeIds.map(id => ratingsMap[id] || { store_id: id, avg_rating: null, total_ratings: 0 });
  
    return {
      stores,
      overall_total: (overall[0] as any).overall_total,
    };
  }
  

}
