/**
 * Application Factory Module
 * 
 * Creates and configures the Express.js application with all middleware,
 * routes, and services. This module follows the factory pattern to allow
 * for flexible app creation with different configurations.
 * 
 * Features:
 * - Express.js application setup with middleware
 * - CSV data loading and parsing
 * - Repository pattern implementation
 * - Service layer integration
 * - Route configuration
 * - Error handling middleware
 * - CORS configuration for frontend integration
 * 
 * Architecture:
 * - Factory pattern for app creation
 * - Dependency injection for services
 * - Clean separation of concerns
 * - Environment-based configuration
 */

import express from "express";
import morgan from "morgan";
import bodyParser from "body-parser";
import cors from "cors";

// Internal module imports
import { loadCsvToDishes } from "./utils/csvLoader";
import { FileDishRepository } from "./repositories/fileDishRepository";
import { DishService } from "./services/dish.service";
import { createDishRouter } from "./routes/dishes";
import { errorHandler } from "./middlewares/errorHandler";

/**
 * Application Factory Function
 * 
 * Creates and configures a complete Express.js application with all
 * necessary middleware, routes, and services for the Indian Food API.
 * 
 * @param csvFilePath - Optional path to CSV file (defaults to environment or 'indian_food.csv')
 * @returns Promise<Express> - Configured Express application
 * 
 * Configuration Flow:
 * 1. Create Express app instance
 * 2. Apply middleware (logging, parsing, CORS)
 * 3. Load and parse CSV data
 * 4. Initialize repository and service layers
 * 5. Configure API routes
 * 6. Set up error handling
 * 7. Return configured app
 */
export async function createApp(csvFilePath?: string): Promise<express.Application> {
  // Create Express application instance
  const app = express();
  
  // Apply middleware in order of execution
  
  // HTTP request logging middleware
  app.use(morgan("dev"));
  
  // JSON body parsing middleware
  app.use(bodyParser.json());
  
  // CORS middleware for frontend integration
  app.use(cors());

  // Determine CSV file path with fallback hierarchy
  const csvPath = csvFilePath || process.env.CSV_PATH || "indian_food.csv";
  console.log("Loading CSV from", csvPath);
  
  // Load and parse CSV data into Dish objects
  const dishes = await loadCsvToDishes(csvPath);

  // Initialize data access layer (Repository pattern)
  const repo = new FileDishRepository(dishes);
  
  // Initialize business logic layer (Service pattern)
  const service = new DishService(repo);

  // Create and configure API routes
  const dishesRouter = createDishRouter(service);
  
  // Mount API routes under /api/dishes prefix
  app.use("/api/dishes", dishesRouter);
  
  // Health check and API info endpoint
  app.get("/", (req, res) => 
    res.json({ 
      success: true, 
      message: "Indian Food API", 
      totalDishes: dishes.length 
    })
  );

  // Global error handling middleware (must be last)
  app.use(errorHandler);

  return app;
}
