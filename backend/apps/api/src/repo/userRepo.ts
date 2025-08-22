import { Op, WhereOptions } from 'sequelize';
import { User, UserCreationAttributes, UserAttributes } from '../models/User';
import { sequelize } from '../config/postgreDB';
import { FilterItem } from '@/models/pagination';

export class UserRepository {
    
    /**
     * Create a new user (Sign up)
     */
    public static async createUser(userData: UserCreationAttributes): Promise<User> {
        try {
            // Check if user already exists
            const existingUser = await User.findOne({
                where: { email: userData.email }
            });
            
            if (existingUser) {
                throw new Error("User already exists with this email");
            }

            // Create user
            const user = await User.create(userData);
            return user;
            
        } catch (error) {
            console.error('Error creating user:', error);
            throw error;
        }
    }

    /**
     * Find user by email (for login)
     */
    public static async findByEmail(email: string): Promise<User | null> {
        return await User.findOne({
            where: { email }
        });
    }

    /**
     * Find user by ID
     */
    public static async findById(id: number): Promise<User | null> {
        return await User.findByPk(id, {
            attributes: { exclude: ['password'] } // Don't return password
        });
    }

    /**
     * Update user password
     */
    public static async updatePassword(userId: number, newPassword: string): Promise<void> {
        try {
            const user = await User.findByPk(userId);
            if (!user) {
                throw new Error("User not found");
            }

            // This will automatically hash the password due to our setter
            await user.update({ password: newPassword });
            
        } catch (error) {
            console.error('Error updating password:', error);
            throw error;
        }
    }

    /**
     * Get all users with filters (for admin)
     */
    // public static async getUsers(filters: {
    //     name?: string;
    //     email?: string;
    //     role?: string;
    //     sortBy?: string;
    //     sortOrder?: 'ASC' | 'DESC';
    //     limit?: number;
    //     offset?: number;
    // } = {}): Promise<{ users: User[]; totalCount: number }> {
        
    //     const where: WhereOptions<UserAttributes> = {};
        
    //     if (filters.name) {
    //         where.name = { [Op.iLike]: `%${filters.name}%` };
    //     }
    
    //     if (filters.email) {
    //         where.email = { [Op.iLike]: `%${filters.email}%` };
    //     }
    
    //     if (filters.role) {
    //         where.role = filters.role;
    //     }
    
    //     const order: any[] = [];
    //     if (filters.sortBy) {
    //         order.push([filters.sortBy, filters.sortOrder || 'ASC']);
    //     } else {
    //         order.push(['created_at', 'DESC']);
    //     }
    
    //     const { count, rows } = await User.findAndCountAll({
    //         where,
    //         order,
    //         attributes: { 
    //             exclude: ['password'],
    //             include: [
    //                 // ✅ Average rating of all stores owned by this user
    //                 [
    //                     sequelize.literal(`(
    //                         SELECT COALESCE(AVG(r.rating), 0)
    //                         FROM store_ratings.ratings r
    //                         JOIN store_ratings.stores s ON s.id = r.store_id
    //                         WHERE s.owner_id = "User".id
    //                     )`),
    //                     'storeOwnerRating'
    //                 ],
    //                 // ✅ Count stores owned by this user
    //                 [
    //                     sequelize.literal(`(
    //                         SELECT COUNT(s.id)
    //                         FROM store_ratings.stores s
    //                         WHERE s.owner_id = "User".id
    //                     )`),
    //                     'storesOwned'
    //                 ]
    //             ]
    //         },
    //         limit: filters.limit,
    //         offset: filters.offset
    //     });
    
    //     return {
    //         users: rows,
    //         totalCount: count
    //     };
    // }
    

    public static async getUsers(offset: number, limit: number, filters: FilterItem[]): Promise<{ users: User[]; totalCount: number }> {
        const where: { [key: string]: any } = {};
      
        if (filters?.length) {
          filters.forEach(filter => {
            if (filter.columnField === "role") {
              where[filter.columnField] = filter.value;
            } else {
              switch (filter.operatorValue) {
                case "contains":
                case "like": where[filter.columnField] = { [Op.iLike]: `%${filter.value}%` }; break;
                case "equals": where[filter.columnField] = filter.value; break;
                case "gt": where[filter.columnField] = { [Op.gt]: filter.value }; break;
                case "lt": where[filter.columnField] = { [Op.lt]: filter.value }; break;
                case "gte": where[filter.columnField] = { [Op.gte]: filter.value }; break;
                case "lte": where[filter.columnField] = { [Op.lte]: filter.value }; break;
                default: where[filter.columnField] = filter.value;
              }
            }
          });
        }
      
        const { count, rows } = await User.findAndCountAll({
          where: where as WhereOptions<UserAttributes>,
          order: [["created_at", "DESC"]],
          attributes: { exclude: ["password"] },
          limit: limit === -1 ? undefined : limit,
          offset,
        });
      
        return { users: rows, totalCount: count };
      }      
      

    /**
     * Search users by name or email (for admin search functionality)
     */
    public static async searchUsers(searchStr: string, limit: number = 10): Promise<User[]> {
        return await User.findAll({
            where: {
                [Op.or]: [
                    { name: { [Op.iLike]: `%${searchStr}%` } },
                    { email: { [Op.iLike]: `%${searchStr}%` } }
                ]
            },
            limit,
            attributes: { exclude: ['password'] }
        });
    }

    /**
     * Get users count by role (for admin dashboard)
     */
    public static async getUsersCountByRole(): Promise<{ role: string; count: number }[]> {
        const result = await User.findAll({
            attributes: [
                'role',
                [sequelize.fn('COUNT', sequelize.col('id')), 'count']
            ],
            group: ['role'],
            raw: true
        });

        return result as unknown as { role: string; count: number }[];
    }

    /**
     * Get total users count
     */
    public static async getTotalUsersCount(): Promise<number> {
        return await User.count();
    }

    /**
     * Update user profile (for users to update their own info)
     */
    public static async updateUserProfile(userId: number, updateData: {
        name?: string;
        address?: string;
    }): Promise<User> {
        const user = await User.findByPk(userId);
        if (!user) {
            throw new Error("User not found");
        }

        // Only allow updating name and address
        const allowedUpdates: Partial<UserAttributes> = {};
        if (updateData.name !== undefined) allowedUpdates.name = updateData.name;
        if (updateData.address !== undefined) allowedUpdates.address = updateData.address;

        return await user.update(allowedUpdates);
    }

    /**
     * Delete user (admin only)
     */
    public static async deleteUser(userId: number): Promise<number> {
        return await User.destroy({
            where: { id: userId }
        });
    }

    /**
     * Check if email exists (for validation)
     */
    public static async emailExists(email: string, excludeUserId?: number): Promise<boolean> {
        const where: WhereOptions<UserAttributes> = { email };
        
        if (excludeUserId) {
            where.id = { [Op.ne]: excludeUserId };
        }

        const count = await User.count({ where });
        return count > 0;
    }
}