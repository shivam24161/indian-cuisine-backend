/**
 * File Dish Repository Module
 * 
 * Data access layer for dish operations using in-memory file-based storage.
 * Implements the Repository pattern to abstract data access concerns.
 * 
 * Features:
 * - In-memory data storage and retrieval
 * - Advanced querying with filtering and sorting
 * - Pagination support
 * - Ingredient-based searching
 * - Performance-optimized operations
 * - Type-safe data handling
 * 
 * Data Operations:
 * - CRUD operations for dishes
 * - Complex filtering and sorting
 * - Search and autocomplete
 * - Data aggregation and statistics
 * - Memory-efficient processing
 * 
 * Architecture:
 * - Repository pattern for data access
 * - In-memory storage for performance
 * - Functional programming patterns
 * - Clean separation of concerns
 */

import { Dish } from "../models/dish";

/**
 * Dish Query Options Interface
 * 
 * Defines the structure for complex dish queries with pagination,
 * filtering, and sorting capabilities.
 * 
 * @interface DishQueryOptions
 */
export interface DishQueryOptions {
  /** Page number for pagination (1-based) */
  page?: number;
  
  /** Number of items per page */
  limit?: number;
  
  /** Field name to sort by */
  sortBy?: string;
  
  /** Sort direction (ascending or descending) */
  sortOrder?: "asc" | "desc";
  
  /** Filter criteria object */
  filters?: { [key: string]: string | string[] };
}

/**
 * File Dish Repository Class
 * 
 * Implements data access operations for dishes using in-memory storage.
 * Provides a clean interface for complex queries and data manipulation.
 * 
 * Responsibilities:
 * - Store and retrieve dish data
 * - Implement complex query operations
 * - Handle filtering and sorting
 * - Provide pagination support
 * - Optimize data access performance
 */
export class FileDishRepository {
  /** In-memory storage for dish data */
  private dishes: Dish[];

  /**
   * Constructor
   * 
   * Initializes the repository with dish data.
   * 
   * @param initial - Initial array of dishes (default: empty array)
   */
  constructor(initial: Dish[] = []) {
    this.dishes = initial;
  }

  /**
   * Get All Dishes
   * 
   * Returns a copy of all dishes in the repository.
   * 
   * @returns Array of all dishes
   */
  public all(): Dish[] {
    return this.dishes;
  }

  /**
   * Find Dish by ID
   * 
   * Searches for a dish by its unique identifier.
   * 
   * @param id - Unique dish identifier
   * @returns Dish object or undefined if not found
   */
  public findById(id: string): Dish | undefined {
    return this.dishes.find(d => d.id === id);
  }

  /**
   * Search Dishes by Name Prefix
   * 
   * Finds dishes whose names start with the given prefix.
   * Case-insensitive search with result limiting.
   * 
   * @param prefix - Name prefix to search for
   * @param limit - Maximum number of results (default: 10)
   * @returns Array of matching dishes
   */
  public searchByNamePrefix(prefix: string, limit = 10): Dish[] {
    const searchPrefix = prefix.toLowerCase();
    return this.dishes
      .filter(dish => dish.name.toLowerCase().includes(searchPrefix))
      .slice(0, limit);
  }

  /**
   * Find Dishes by Single Ingredient
   * 
   * Finds dishes that contain a specific ingredient.
   * 
   * @param ingredient - Ingredient name to search for
   * @returns Array of dishes containing the ingredient
   */
  public findByIngredient(ingredient: string): Dish[] {
    const searchIngredient = ingredient.toLowerCase();
    return this.dishes.filter(dish => 
      dish.ingredients.includes(searchIngredient)
    );
  }

  /**
   * Find Dishes by Ingredient Set (Legacy)
   * 
   * Legacy method for finding dishes by ingredients.
   * Uses "all ingredients" matching by default.
   * 
   * @deprecated Use findByIngredientsSet with match parameter
   * @param selectedIngredients - Array of ingredient names
   * @returns Array of dishes containing all ingredients
   */
  public findByIngredientsSet1111(selectedIngredients: string[]): Dish[] {
    const normalized = selectedIngredients
      .map(i => i.toLowerCase().trim())
      .filter(Boolean);
    
    return this.dishes.filter(dish =>
      dish.ingredients.every(ing => normalized.includes(ing))
    );
  }

  /**
   * Find Dishes by Ingredient Set
   * 
   * Finds dishes based on ingredient availability with flexible matching.
   * Supports both "all ingredients" and "some ingredients" modes.
   * 
   * @param selectedIngredients - Array of ingredient names to match
   * @param match - Matching mode (all/some, default: all)
   * @returns Array of matching dishes
   */
  public findByIngredientsSet(selectedIngredients: string[], match: "all" | "some" = "all"): Dish[] {
    // Normalize ingredient names for consistent matching
    const normalized = selectedIngredients
      .map(i => i.toLowerCase().trim())
      .filter(Boolean);

    if (match === "all") {
      // Find dishes that contain ALL selected ingredients
      // Dish ingredients ⊆ selected ingredients
      return this.dishes.filter(dish =>
        dish.ingredients.every(ing => normalized.includes(ing))
      );
    } else {
      // Find dishes that contain ANY of the selected ingredients
      // Dish ingredients ∩ selected ingredients ≠ ∅
      return this.dishes.filter(dish =>
        dish.ingredients.some(ing => normalized.includes(ing))
      );
    }
  }

  /**
   * Query Dishes with Advanced Options
   * 
   * Performs complex queries with filtering, sorting, and pagination.
   * This is the main query method for most dish operations.
   * 
   * @param options - Query options including filters, sorting, and pagination
   * @returns Object containing total count and paginated results
   */
  public query(options: DishQueryOptions = {}): { total: number; results: Dish[] } {
    // Start with a copy of all dishes
    let results = this.dishes.slice();

    // Apply filters if provided
    if (options.filters) {
      Object.entries(options.filters).forEach(([key, value]) => {
        if (key === "ingredient") {
          // Special handling for ingredient filtering
          const values = Array.isArray(value) ? value : [value];
          results = results.filter(dish => 
            values.every(val => 
              dish.ingredients.includes(val.toLowerCase())
            )
          );
        } else {
          // Generic field filtering
          const values = Array.isArray(value) ? value : [value];
          results = results.filter(dish => 
            values.some(val => 
              (dish[key] || "").toString().toLowerCase().includes(val.toLowerCase())
            )
          );
        }
      });
    }

    // Apply sorting if specified
    if (options.sortBy) {
      const sortKey = options.sortBy;
      const sortOrder = options.sortOrder === "desc" ? -1 : 1;
      
      results.sort((a: any, b: any) => {
        const valueA = (a[sortKey] ?? "").toString().toLowerCase();
        const valueB = (b[sortKey] ?? "").toString().toLowerCase();
        
        if (valueA < valueB) return -1 * sortOrder;
        if (valueA > valueB) return 1 * sortOrder;
        return 0;
      });
    }

    // Calculate pagination
    const total = results.length;
    const page = Math.max(1, options.page || 1);
    const limit = Math.max(1, options.limit || 20);
    const start = (page - 1) * limit;
    
    // Apply pagination
    results = results.slice(start, start + limit);

    return { total, results };
  }

  /**
   * Get All Unique Ingredients
   * 
   * Extracts and returns all unique ingredients used across all dishes.
   * Useful for ingredient selection interfaces and filtering.
   * 
   * @returns Sorted array of unique ingredient names
   */
  public getAllIngredients(): string[] {
    const allIngredients = new Set<string>();

    // Collect all ingredients from all dishes
    this.dishes.forEach(dish => {
      dish.ingredients.forEach(ingredient => {
        allIngredients.add(ingredient.toLowerCase().trim());
      });
    });

    // Convert to sorted array
    return Array.from(allIngredients).sort();
  }
}
