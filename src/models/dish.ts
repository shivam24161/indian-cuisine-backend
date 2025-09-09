/**
 * Dish Data Model
 * 
 * TypeScript interface defining the structure of Indian dish data.
 * This model serves as the contract for dish objects throughout the application.
 * 
 * Features:
 * - Type safety for dish data
 * - Flexible property structure
 * - Optional fields for incomplete data
 * - Extensible design for additional properties
 * 
 * Data Sources:
 * - CSV file parsing
 * - API responses
 * - Database records (future)
 * 
 * Usage:
 * - Repository layer data contracts
 * - Service layer business logic
 * - API response serialization
 * - Frontend type definitions
 */

/**
 * Dish Interface
 * 
 * Defines the complete structure of an Indian dish object.
 * Includes required fields for core functionality and optional
 * fields for additional metadata and cultural information.
 * 
 * @interface Dish
 */
export interface Dish {
  /** Unique identifier for the dish */
  id: string;
  
  /** Display name of the dish */
  name: string;
  
  /** Array of ingredient names used in the dish */
  ingredients: string[];
  
  /** Geographic origin or region of the dish (optional) */
  origin?: string;
  
  /** Cooking time information (optional) */
  cooking_time?: string;
  
  /** Additional dynamic properties for extensibility */
  [key: string]: any;
}

/**
 * Extended Dish Properties
 * 
 * Common additional properties that may be present on dish objects
 * based on the CSV data structure. These are not part of the core
 * interface but are commonly used throughout the application.
 * 
 * @interface ExtendedDishProperties
 */
export interface ExtendedDishProperties {
  /** Dietary classification (vegetarian, non-vegetarian, etc.) */
  diet?: string;
  
  /** Preparation time in minutes */
  prep_time?: string | number;
  
  /** Cooking time in minutes */
  cook_time?: string | number;
  
  /** Flavor profile description */
  flavor_profile?: string;
  
  /** Course classification (appetizer, main course, dessert, etc.) */
  course?: string;
  
  /** Indian state of origin */
  state?: string;
  
  /** Regional classification (North, South, East, West) */
  region?: string;
}

/**
 * Dish Query Result
 * 
 * Structure for paginated dish query results.
 * Used by repository and service layers for consistent response format.
 * 
 * @interface DishQueryResult
 */
export interface DishQueryResult {
  /** Total number of dishes matching the query */
  total: number;
  
  /** Array of dish objects for current page */
  results: Dish[];
}
