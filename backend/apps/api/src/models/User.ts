import { Table, Column, Model, DataType } from 'sequelize-typescript';
import { Optional } from 'sequelize';
import bcrypt from 'bcryptjs';

export type UserRole = 'admin' | 'user' | 'store_owner';
export const UserRole_Admin: UserRole = 'admin';
export const UserRole_User: UserRole = 'user';
export const UserRole_StoreOwner: UserRole = 'store_owner';

interface UserAttributes {
  id: number;
  name: string;
  email: string;
  password: string;
  address: string | null;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

interface UserCreationAttributes extends Optional<UserAttributes, 'id' | 'address' | 'created_at' | 'updated_at'> { }

@Table({
  tableName: 'users',
  schema: process.env.POSTGRES_SCHEMA,
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
})
class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {

  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true
  })
  id: number = undefined as unknown as number;
  

  @Column({
    type: DataType.TEXT,
    allowNull: false
  })
  name!: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: {
        msg: 'Please provide a valid email address'
      }
    }
  })
  email!: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    set(this: User, value: string) {
      if (!value) {
        return;
      }
      const salt = bcrypt.genSaltSync(10);
      const hashed = bcrypt.hashSync(value, salt);
      this.setDataValue('password', hashed);
    }
  })
  password!: string;

  @Column({
    type: DataType.STRING(400),
    allowNull: true,
    validate: {
      len: {
        args: [0, 400],
        msg: 'Address cannot exceed 400 characters'
      }
    }
  })
  address!: string | null;

  @Column({
    type: DataType.ENUM('admin', 'user', 'store_owner'),
    allowNull: false,
    defaultValue: UserRole_User
  })
  role!: UserRole;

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

  public async checkPassword(plainPassword: string): Promise<boolean> {
    if (!this.password) return false;
    return await bcrypt.compare(plainPassword, this.password);
  }
}

export { User };
export type { UserAttributes, UserCreationAttributes };