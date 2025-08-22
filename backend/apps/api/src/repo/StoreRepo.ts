import { Op, WhereOptions } from 'sequelize';
import { Store, StoreAttributes } from '../models/Store';

export class StoreRepository {

    public static async createStore(storeData: {
        name: string;
        email: string;
        address: string;
        owner_id: number;
      }): Promise<Store> {
        return await Store.create({
          name: storeData.name,
          email: storeData.email,
          address: storeData.address,
          owner_id: storeData.owner_id
        });
      }
    
    /**
     * Get all stores with filters
     */
    public static async getStores(filters: {
        name?: string;
        email?: string;
        owner_id?: number;
        sortBy?: string;
        sortOrder?: 'ASC' | 'DESC';
        limit?: number;
        offset?: number;
    } = {}): Promise<{ stores: Store[]; totalCount: number }> {
        
        const where: WhereOptions<StoreAttributes> = {};
        
        if (filters.name) {
            where.name = { [Op.iLike]: `%${filters.name}%` };
        }

        if (filters.email) {
            where.email = { [Op.iLike]: `%${filters.email}%` };
        }

        if (filters.owner_id) {
            where.owner_id = filters.owner_id;
        }

        const order: any[] = [];
        if (filters.sortBy) {
            order.push([filters.sortBy, filters.sortOrder || 'ASC']);
        } else {
            order.push(['created_at', 'DESC']);
        }

        const { count, rows } = await Store.findAndCountAll({
            where,
            order,
            include: ['owner'],
            limit: filters.limit,
            offset: filters.offset
        });

        return {
            stores: rows,
            totalCount: count
        };
    }


    public static async findByEmail(email: string): Promise<Store | null> {
        return await Store.findOne({
            where: { email }
        });
    }
}
