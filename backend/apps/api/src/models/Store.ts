import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { Optional } from 'sequelize';
import { User } from './User';

interface StoreAttributes {
  id: number;
  name: string;
  email: string;
  address: string;
  owner_id: number | null;
  created_at: Date;
  updated_at: Date;
}

interface StoreCreationAttributes extends Optional<StoreAttributes, 'id' | 'owner_id' | 'created_at' | 'updated_at'> { }

@Table({
  tableName: 'stores',
  schema: process.env.POSTGRES_SCHEMA,
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
})
class Store extends Model<StoreAttributes, StoreCreationAttributes> implements StoreAttributes {

  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true
  })
  id: number = undefined as unknown as number;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Store name cannot be empty'
      }
    }
  })
  name!: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: {
        msg: 'Please provide a valid email address for the store'
      }
    }
  })
  email!: string;

  @Column({
    type: DataType.STRING(400),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Store address cannot be empty'
      }
    }
  })
  address!: string;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    references: {
      model: User,
      key: 'id'
    }
  })
  owner_id!: number | null;

  @BelongsTo(() => User)
  owner!: User;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW
  })
  created_at!: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW
  })
  updated_at!: Date;
}

export { Store };
export type { StoreAttributes, StoreCreationAttributes };