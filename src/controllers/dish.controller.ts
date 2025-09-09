/**
 * Dish Controller Module
 * 
 * HTTP request handlers for dish-related API endpoints.
 * Implements the Controller pattern to separate HTTP concerns from business logic.
 * 
 * Features:
 * - RESTful API endpoints
 * - Request validation and sanitization
 * - Response formatting
 * - Error handling and propagation
 * - Query parameter processing
 * - Pagination support
 * - Search and filtering capabilities
 * 
 * Endpoints:
 * - GET /api/dishes - List dishes with pagination and filtering
 * - GET /api/dishes/:id - Get specific dish by ID
 * - GET /api/dishes/autosuggest - Get search suggestions
 * - GET /api/dishes/search - Search dishes by query
 * - GET/POST /api/dishes/from-ingredients - Find dishes by ingredients
 * - GET /api/dishes/ingredients - Get all available ingredients
 * 
 * Architecture:
 * - Controller pattern for HTTP handling
 * - Service layer for business logic
 * - Consistent error handling
 * - Type-safe request/response handling
 */

import { Request, Response, NextFunction } from "express";
import { DishService } from "../services/dish.service";

/**
 * Dish Controller Factory
 * 
 * Creates a controller object with all dish-related HTTP handlers.
 * Uses dependency injection to provide service layer access.
 * 
 * @param service - DishService instance for business logic
 * @returns Object containing all controller methods
 */
export function createDishController(service: DishService) {
  return {
    /**
     * Get All Dishes Handler
     * 
     * Handles GET /api/dishes requests with pagination, filtering, and sorting.
     * Supports query parameters for advanced dish discovery.
     * 
     * Query Parameters:
     * - page: Page number (default: 1)
     * - limit: Items per page (default: 20)
     * - sortBy: Field to sort by
     * - sortOrder: Sort direction (asc/desc, default: asc)
     * - origin: Filter by dish origin
     * - ingredient: Filter by ingredient (comma-separated)
     * 
     * @param req - Express request object
     * @param res - Express response object
     * @param next - Express next function for error handling
     */
    getAll: (req: Request, res: Response, next: NextFunction) => {
      try {
        // Extract and validate query parameters
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 20;
        const sortBy = req.query.sortBy as string | undefined;
        const sortOrder = (req.query.sortOrder as string as "asc" | "desc") || "asc";

        // Build filter object from query parameters
        const filters: any = {};
        if (req.query.origin) {
          filters.origin = req.query.origin as string;
        }
        if (req.query.ingredient) {
          // Handle comma-separated ingredient list
          const ings = (req.query.ingredient as string)
            .split(",")
            .map(s => s.trim().toLowerCase());
          filters.ingredient = ings;
        }

        // Call service layer for business logic
        const data = service.getAll(page, limit, filters, sortBy, sortOrder);
        
        // Return formatted response
        res.json({ 
          success: true, 
          meta: { page, limit, total: data.total }, 
          data: data.results 
        });
      } catch (err) {
        next(err);
      }
    },

    /**
     * Get Dish by ID Handler
     * 
     * Handles GET /api/dishes/:id requests to retrieve a specific dish.
     * Returns detailed dish information including all properties.
     * 
     * @param req - Express request object with dish ID in params
     * @param res - Express response object
     * @param next - Express next function for error handling
     */
    getById: (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = req.params.id;
        const dish = service.getById(id);
        res.json({ success: true, data: dish });
      } catch (err) {
        next(err);
      }
    },

    /**
     * Autosuggest Handler
     * 
     * Handles GET /api/dishes/autosuggest requests for search suggestions.
     * Provides real-time suggestions for search inputs.
     * 
     * Query Parameters:
     * - q: Search query string
     * - by: Search type (name/ingredient/origin, default: name)
     * - limit: Maximum suggestions (default: 10)
     * 
     * @param req - Express request object
     * @param res - Express response object
     * @param next - Express next function for error handling
     */
    autosuggest: (req: Request, res: Response, next: NextFunction) => {
      try {
        const q = (req.query.q as string) || "";
        const by = (req.query.by as string) as "name" | "ingredient" | "origin" || "name";
        const limit = parseInt(req.query.limit as string) || 10;
        
        const suggestions = service.autosuggest(q, by, limit);
        res.json({ success: true, data: suggestions });
      } catch (err) {
        next(err);
      }
    },

    /**
     * Search Dishes Handler
     * 
     * Handles GET /api/dishes/search requests for full-text search.
     * Searches across multiple fields with configurable scope.
     * 
     * Query Parameters:
     * - q: Search query string
     * - fields: Comma-separated fields to search (default: name,ingredient,origin)
     * - limit: Maximum results (default: 50)
     * 
     * @param req - Express request object
     * @param res - Express response object
     * @param next - Express next function for error handling
     */
    search: (req: Request, res: Response, next: NextFunction) => {
      try {
        const q = (req.query.q as string) || "";
        const fieldsParam = (req.query.fields as string) || "name,ingredient,origin";
        const fields = fieldsParam.split(",").map(s => s.trim() as "name" | "ingredient" | "origin");
        const limit = parseInt(req.query.limit as string) || 50;
        
        const results = service.search(q, fields, limit);
        res.json({ success: true, data: results });
      } catch (err) {
        next(err);
      }
    },

    /**
     * Dishes from Ingredients Handler (Legacy)
     * 
     * Legacy handler for finding dishes by ingredients.
     * Supports both GET and POST methods for backward compatibility.
     * 
     * @deprecated Use dishesFromIngredients instead
     * @param req - Express request object
     * @param res - Express response object
     * @param next - Express next function for error handling
     */
    dishesFromIngredients1111: (req: Request, res: Response, next: NextFunction) => {
      try {
        let ingredients: string[] = [];
        
        // Handle both GET and POST methods
        if (req.method === "GET") {
          if (req.query.ingredients) {
            ingredients = (req.query.ingredients as string)
              .split(",")
              .map(s => s.trim());
          }
        } else {
          ingredients = req.body.ingredients || [];
        }
        
        const results = service.dishesFromIngredients(ingredients);
        res.json({ success: true, data: results });
      } catch (err) {
        next(err);
      }
    },

    /**
     * Dishes from Ingredients Handler
     * 
     * Handles GET/POST /api/dishes/from-ingredients requests.
     * Finds dishes based on ingredient availability with flexible matching.
     * 
     * Query Parameters (GET):
     * - ingredients: Comma-separated ingredient list
     * - match: Matching mode (all/some, default: all)
     * 
     * Request Body (POST):
     * - ingredients: Array of ingredient names
     * - match: Matching mode (all/some, default: all)
     * 
     * @param req - Express request object
     * @param res - Express response object
     * @param next - Express next function for error handling
     */
    dishesFromIngredients: (req: Request, res: Response, next: NextFunction) => {
      try {
        let ingredients: string[] = [];
        let match: "all" | "some" = "all";

        // Handle both GET and POST methods
        if (req.method === "GET") {
          if (req.query.ingredients) {
            ingredients = (req.query.ingredients as string)
              .split(",")
              .map(s => s.trim());
          }
          if (req.query.match === "some") {
            match = "some";
          }
        } else {
          ingredients = req.body.ingredients || [];
          if (req.body.match === "some") {
            match = "some";
          }
        }

        const results = service.dishesFromIngredients(ingredients, match);
        res.json({ success: true, data: results });
      } catch (err) {
        next(err);
      }
    },

    /**
     * Get All Ingredients Handler
     * 
     * Handles GET /api/dishes/ingredients requests.
     * Returns a complete list of all unique ingredients used in dishes.
     * 
     * @param req - Express request object
     * @param res - Express response object
     * @param next - Express next function for error handling
     */
    getAllIngredients: (req: Request, res: Response, next: NextFunction) => {
      try {
        const ingredients = service.getAllIngredients();
        res.json({ success: true, data: ingredients });
      } catch (err) {
        next(err);
      }
    },
  };
}
