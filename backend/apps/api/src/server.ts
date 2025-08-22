require("dotenv").config();
import express, { Request, Response } from "express";
const morgan = require("morgan");
import cors from "cors";
import path from "path";
import { sequelize } from "./config/postgreDB";
import userRoutes from "./routes/userRoutes";
import storeRoutes from "./routes/storeRoutes";
import ratingRoutes from "./routes/ratingRoutes";

interface ResponseError extends Error {
  status?: number;
}

const port = process.env.PORT || 5000;

const initExpressApp = (app: express.Application) => {
  console.log("Initializing Express App...");

  app.use(morgan("[:date[clf]] - :method :url - :status - :response-time ms"));
  app.use(express.static(path.join(__dirname, "../frontend/build")));
  app.use(cors<Request>());
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json({ limit: "10mb" }));
  app.use(function (req, res, next) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader(
      "Access-Control-Allow-Methods",
      "GET, POST, PUT, DELETE, OPTIONS"
    );
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization"
    );
    next();
  });

  app.use("/api/users", userRoutes);
  app.use("/api/store", storeRoutes);
  app.use("/api/ratings", ratingRoutes);

  app.get("/api/health", (req: Request, res: Response) => {
    res.json({
      message: "Store Ratings API Server is running!",
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || "development",
    });
  });

  if (process.env.NODE_ENV === "production") {
    app.use(express.static(path.join(__dirname, "../frontend/build")));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(__dirname, "../frontend/build", "index.html"));
    });
  }

  app.use(function (req: Request, res: Response, next: Function) {
    const err: ResponseError = new Error("Not Found");
    err.status = 404;
    next(err);
  });

  app.use(function (
    err: ResponseError,
    req: Request,
    res: Response,
    next: Function
  ) {
    console.error("Error:", err.message);
    res.status(err.status || 500);
    res.json({
      error: {
        message: err.message,
        ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
      },
    });
  });

  return app;
};

const initServer = async () => {
  try {
    console.log("Starting Store Ratings Server...");
    await sequelize.authenticate();
    console.log("✅ Database connected successfully");
    await sequelize.sync();
    console.log("✅ Database synced safely");

    const app = express();
    initExpressApp(app);

    app.listen(port, () => {
      console.log(`🚀 Server listening on port ${port}!`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(`📊 API Health: http://localhost:${port}/api/health`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

initServer();

export default initServer;
