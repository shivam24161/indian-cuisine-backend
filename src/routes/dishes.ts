/**
 * Dish Routes Module
 * 
 * Express router configuration for dish-related API endpoints.
 * Implements RESTful API design with proper HTTP method mapping.
 * 
 * Features:
 * - RESTful API endpoints
 * - HTTP method mapping (GET, POST)
 * - Route parameter handling
 * - Controller integration
 * - Clean route organization
 * 
 * API Endpoints:
 * - GET /api/dishes - List dishes with pagination and filtering
 * - GET /api/dishes/:id - Get specific dish by ID
 * - GET /api/dishes/ingredients - Get all available ingredients
 * - GET /api/dishes/autosuggest - Get search suggestions
 * - GET /api/dishes/search - Search dishes by query
 * - GET /api/dishes/from-ingredients - Find dishes by ingredients (GET)
 * - POST /api/dishes/from-ingredients - Find dishes by ingredients (POST)
 * 
 * Architecture:
 * - Router factory pattern
 * - Controller dependency injection
 * - RESTful design principles
 * - Clean separation of concerns
 */

import { Router } from "express";
import { DishService } from "../services/dish.service";
import { createDishController } from "../controllers/dish.controller";

/**
 * Create Dish Router
 * 
 * Factory function that creates and configures an Express router
 * for all dish-related API endpoints.
 * 
 * @param service - DishService instance for business logic
 * @returns Configured Express router
 * 
 * Route Configuration:
 * - Routes are ordered from most specific to least specific
 * - Parameter routes (/:id) are placed after static routes
 * - Both GET and POST methods supported for flexibility
 */
export function createDishRouter(service: DishService): Router {
  // Create Express router instance
  const router = Router();
  
  // Create controller with service dependency injection
  const controller = createDishController(service);

  // Static routes (must come before parameter routes)
  
  /**
   * GET /api/dishes
   * 
   * List all dishes with pagination, filtering, and sorting.
   * Supports query parameters for advanced dish discovery.
   */
  router.get("/", controller.getAll);
  
  /**
   * GET /api/dishes/ingredients
   * 
   * Get all unique ingredients used across all dishes.
   * Useful for ingredient selection interfaces.
   */
  router.get("/ingredients", controller.getAllIngredients);
  
  /**
   * GET /api/dishes/autosuggest
   * 
   * Get search suggestions for autocomplete functionality.
   * Supports different suggestion types (name, ingredient, origin).
   */
  router.get("/autosuggest", controller.autosuggest);
  
  /**
   * GET /api/dishes/search
   * 
   * Search dishes using full-text search across multiple fields.
   * Supports configurable search scope and result limiting.
   */
  router.get("/search", controller.search);
  
  /**
   * GET /api/dishes/from-ingredients
   * 
   * Find dishes based on ingredient availability (GET method).
   * Accepts ingredients as query parameters for simple requests.
   */
  router.get("/from-ingredients", controller.dishesFromIngredients);
  
  /**
   * POST /api/dishes/from-ingredients
   * 
   * Find dishes based on ingredient availability (POST method).
   * Accepts ingredients in request body for complex requests.
   */
  router.post("/from-ingredients", controller.dishesFromIngredients);
  
  /**
   * GET /api/dishes/:id
   * 
   * Get specific dish by ID.
   * Must be placed after static routes to avoid conflicts.
   */
  router.get("/:id", controller.getById);

  return router;
}
