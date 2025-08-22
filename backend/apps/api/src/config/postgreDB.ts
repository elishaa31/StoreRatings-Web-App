import { Sequelize } from "sequelize-typescript";
import { User } from "../models/User";
import { Store } from "../models/Store";
import { Rating } from "../models/Ratings";

class Database {
  public sequelize: Sequelize;

  private POSTGRES_DB = process.env.POSTGRES_DB;
  private POSTGRES_HOST = process.env.POSTGRES_HOST;
  private POSTGRES_PORT = parseInt(process.env.POSTGRES_PORT || '5432');
  private POSTGRES_USER = process.env.POSTGRES_USER;
  private POSTGRES_PASSWORD = process.env.POSTGRES_PASSWORD ;
  private POSTGRES_SCHEMA = process.env.POSTGRES_SCHEMA;

  constructor() {
    this.sequelize = new Sequelize({
      database: this.POSTGRES_DB,
      username: this.POSTGRES_USER,
      password: this.POSTGRES_PASSWORD,
      host: this.POSTGRES_HOST,
      schema: this.POSTGRES_SCHEMA,
      port: this.POSTGRES_PORT,
      dialect: "postgres",
      define: {
        timestamps: true,
      },
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      models: [
        User,
        Store,
        Rating
      ]
    });

    this.sequelize
      .authenticate()
      .then(() => {
        console.log(
          "PostgreSQL Connection has been established successfully."
        );
        console.log(`Using database schema: ${this.POSTGRES_SCHEMA}`);
        console.log(`Connected to database: ${this.POSTGRES_DB} on ${this.POSTGRES_HOST}:${this.POSTGRES_PORT}`);
      })
      .catch((err) => {
        console.error("Unable to connect to the PostgreSQL database:", err);
      });
  }
}

const db = new Database();
export const sequelize = db.sequelize;

export default Database;