/**
 * Dish Service Module
 * 
 * Business logic layer for dish-related operations.
 * Implements the Service pattern to encapsulate business rules and data processing.
 * 
 * Features:
 * - Dish data retrieval and manipulation
 * - Search and filtering algorithms
 * - Autosuggest functionality
 * - Ingredient-based recommendations
 * - Data validation and normalization
 * - Performance optimization
 * 
 * Business Logic:
 * - Pagination and sorting
 * - Multi-field search capabilities
 * - Flexible ingredient matching
 * - Data aggregation and statistics
 * - Error handling and validation
 * 
 * Architecture:
 * - Service pattern for business logic
 * - Repository pattern for data access
 * - Dependency injection for testability
 * - Clean separation of concerns
 */

import { FileDishRepository } from "../repositories/fileDishRepository";
import { Dish } from "../models/dish";

/**
 * Dish Service Class
 * 
 * Encapsulates all business logic related to dish operations.
 * Acts as an intermediary between controllers and repositories.
 * 
 * Responsibilities:
 * - Implement business rules and validation
 * - Coordinate data access through repository
 * - Process and transform data as needed
 * - Handle complex queries and aggregations
 * - Provide clean API for controllers
 */
export class DishService {
  /**
   * Constructor
   * 
   * Initializes the service with a repository instance.
   * Uses dependency injection for better testability and flexibility.
   * 
   * @param repo - FileDishRepository instance for data access
   */
  constructor(private repo: FileDishRepository) { }

  /**
   * Get All Dishes with Pagination and Filtering
   * 
   * Retrieves a paginated list of dishes with optional filtering and sorting.
   * Delegates to repository for data access while handling business logic.
   * 
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 20)
   * @param filters - Filter criteria object
   * @param sortBy - Field to sort by (optional)
   * @param sortOrder - Sort direction (asc/desc, default: asc)
   * @returns Paginated dish results with metadata
   */
  getAll(page = 1, limit = 20, filters: any = {}, sortBy?: string, sortOrder?: "asc" | "desc") {
    return this.repo.query({ page, limit, filters, sortBy, sortOrder });
  }

  /**
   * Get Dish by ID
   * 
   * Retrieves a specific dish by its unique identifier.
   * Throws an error if dish is not found.
   * 
   * @param id - Unique dish identifier
   * @returns Dish object
   * @throws Error if dish not found
   */
  getById(id: string): Dish {
    const dish = this.repo.findById(id);
    if (!dish) {
      throw new Error("Dish not found");
    }
    return dish;
  }

  /**
   * Get Search Suggestions
   * 
   * Provides autocomplete suggestions based on search query and type.
   * Supports different suggestion types for enhanced user experience.
   * 
   * @param q - Search query string
   * @param by - Search type (name/ingredient/origin, default: name)
   * @param limit - Maximum suggestions (default: 10)
   * @returns Array of suggestion objects or strings
   */
  
  autosuggest(q: string, by: "name" | "ingredient" | "origin" | "state" = "name", limit = 10) {
    const term = q.trim().toLowerCase();
    if (!term) return [];

    if (by === "name") {
      // Name search (already working)
      return this.repo.searchByNamePrefix(term, limit)
        .map(d => ({ id: d.id, name: d.name }));
    }

    if (by === "ingredient") {
      // Find dishes containing this ingredient
      return this.repo.all()
        .filter(dish => dish.ingredients.some(ing => ing.includes(term)))
        .slice(0, limit)
        .map(d => ({ id: d.id, name: d.name }));
    }

    if (by === "origin") {
      // Find dishes matching origin
      return this.repo.all()
        .filter(dish => (dish.origin || "").toLowerCase().includes(term))
        .slice(0, limit)
        .map(d => ({ id: d.id, name: d.name }));
    }

    if (by === "state") {
      return this.repo.all()
        .filter(dish => (dish.state || "").toLowerCase().includes(term))
        .slice(0, limit)
        .map(d => ({ id: d.id, name: d.name }));
    }


    return [];
  }


  /**
   * Search Dishes by Query
   * 
   * Performs full-text search across multiple fields.
   * Uses efficient algorithms to find relevant dishes.
   * 
   * @param q - Search query string
   * @param fields - Fields to search in (default: all)
   * @param limit - Maximum results (default: 50)
   * @returns Array of matching dishes
   */
  search(q: string, fields: ("name" | "ingredient" | "origin")[] = ["name", "ingredient", "origin"], limit = 50) {
    const term = q.trim().toLowerCase();

    // Return empty array for empty queries
    if (!term) return [];

    // Use Map to avoid duplicate results
    const resultsSet = new Map<string, Dish>();

    // Search through all dishes
    for (const dish of this.repo.all()) {
      let matched = false;

      // Check each specified field for matches
      if (fields.includes("name") && dish.name.toLowerCase().includes(term)) {
        matched = true;
      }
      if (!matched && fields.includes("ingredient") &&
        dish.ingredients.some(i => i.includes(term))) {
        matched = true;
      }
      if (!matched && fields.includes("origin") &&
        (dish.origin || "").toLowerCase().includes(term)) {
        matched = true;
      }

      // Add to results if matched and not already included
      if (matched && !resultsSet.has(dish.id)) {
        resultsSet.set(dish.id, dish);
        if (resultsSet.size >= limit) break;
      }
    }

    return Array.from(resultsSet.values());
  }

  /**
   * Find Dishes by Ingredients (Legacy)
   * 
   * Legacy method for finding dishes by ingredients.
   * Uses "all ingredients" matching by default.
   * 
   * @deprecated Use dishesFromIngredients with match parameter
   * @param ingredients - Array of ingredient names
   * @returns Array of matching dishes
   */
  dishesFromIngredients1111(ingredients: string[]) {
    const normalized = ingredients
      .map(i => i.toLowerCase().trim())
      .filter(Boolean);

    if (normalized.length === 0) return [];

    return this.repo.findByIngredientsSet(normalized);
  }

  /**
   * Find Dishes by Ingredients
   * 
   * Finds dishes based on ingredient availability with flexible matching.
   * Supports both "all ingredients" and "some ingredients" modes.
   * 
   * @param ingredients - Array of ingredient names
   * @param match - Matching mode (all/some, default: all)
   * @returns Array of matching dishes
   */
  dishesFromIngredients(ingredients: string[], match: "all" | "some" = "all") {
    // Normalize and validate ingredients
    const normalized = ingredients
      .map(i => i.toLowerCase().trim())
      .filter(Boolean);

    if (normalized.length === 0) return [];

    return this.repo.findByIngredientsSet(normalized, match);
  }

  /**
   * Get All Unique Ingredients
   * 
   * Retrieves a complete list of all unique ingredients used across all dishes.
   * Useful for ingredient selection interfaces and filtering.
   * 
   * @returns Sorted array of unique ingredient names
   */
  getAllIngredients(): string[] {
    const allIngredients = this.repo.all()
      .flatMap(dish => dish.ingredients);

    // Create unique set and sort alphabetically
    const unique = Array.from(new Set(
      allIngredients.map(ing => ing.toLowerCase().trim())
    )).sort();

    return unique;
  }
}
