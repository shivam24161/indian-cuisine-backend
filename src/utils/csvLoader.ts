/**
 * CSV Loader Utility Module
 * 
 * Utility functions for loading and parsing CSV data into Dish objects.
 * Handles CSV parsing, data transformation, and error handling.
 * 
 * Features:
 * - CSV file reading and parsing
 * - Flexible column mapping
 * - Data validation and cleaning
 * - Ingredient parsing and normalization
 * - Error handling and recovery
 * - Type-safe data transformation
 * 
 * Data Processing:
 * - CSV parsing with csv-parse library
 * - Column name normalization
 * - Ingredient string splitting and cleaning
 * - Data type conversion and validation
 * - ID generation and uniqueness
 * 
 * Supported CSV Formats:
 * - Standard comma-separated values
 * - Multiple ingredient separators (comma, semicolon, pipe)
 * - Flexible column naming conventions
 * - Optional fields and missing data handling
 */

import fs from "fs";
import { parse } from "csv-parse";
import { Dish } from "../models/dish";

/**
 * Load CSV File and Convert to Dishes
 * 
 * Reads a CSV file and converts it into an array of Dish objects.
 * Handles various CSV formats and data inconsistencies.
 * 
 * @param csvPath - Path to the CSV file
 * @returns Promise<Dish[]> - Array of parsed dish objects
 * 
 * CSV Processing Steps:
 * 1. Read CSV file content
 * 2. Parse CSV with flexible options
 * 3. Transform each record to Dish object
 * 4. Normalize and clean data
 * 5. Generate unique IDs
 * 6. Return array of dishes
 * 
 * Error Handling:
 * - File reading errors
 * - CSV parsing errors
 * - Data validation errors
 * - Memory and performance issues
 */
export async function loadCsvToDishes(csvPath: string): Promise<Dish[]> {
  try {
    // Read CSV file content as UTF-8 string
    const content = await fs.promises.readFile(csvPath, "utf8");
    
    // Parse CSV with flexible options
    return new Promise<Dish[]>((resolve, reject) => {
      parse(content, {
        columns: true,        // Use first row as column headers
        skip_empty_lines: true, // Skip empty lines
        trim: true           // Trim whitespace from values
      }, (err, records: any[]) => {
        if (err) {
          console.error("CSV parsing error:", err);
          return reject(err);
        }

        try {
          // Transform each CSV record to Dish object
          const dishes: Dish[] = records.map((record, index) => {
            return transformRecordToDish(record, index);
          });

          console.log(`Successfully loaded ${dishes.length} dishes from CSV`);
          resolve(dishes);
        } catch (transformError) {
          console.error("Data transformation error:", transformError);
          reject(transformError);
        }
      });
    });
  } catch (fileError) {
    console.error("File reading error:", fileError);
    throw new Error(`Failed to load CSV file: ${csvPath}`);
  }
}

/**
 * Transform CSV Record to Dish Object
 * 
 * Converts a single CSV record into a properly formatted Dish object.
 * Handles data cleaning, validation, and type conversion.
 * 
 * @param record - Raw CSV record object
 * @param index - Record index for ID generation
 * @returns Dish object
 * 
 * Transformation Steps:
 * 1. Extract and normalize ingredients
 * 2. Clean and validate dish name
 * 3. Generate unique ID
 * 4. Map optional fields
 * 5. Preserve additional properties
 */
function transformRecordToDish(record: any, index: number): Dish {
  // Extract ingredients with flexible column names
  const ingredientsRaw = record.ingredients || record.Ingredients || record.ingredient || "";
  
  // Parse ingredients string with multiple separators
  const ingredients = ingredientsRaw
    .split(/[,;|]+/)                    // Split by comma, semicolon, or pipe
    .map((ingredient: string) => ingredient.trim()) // Trim whitespace
    .filter(Boolean)                    // Remove empty strings
    .map((ingredient: string) => ingredient.toLowerCase()); // Normalize case

  // Generate unique ID with fallback options
  const id = record.id || record.ID || record.Name || `dish-${index}`;
  const uniqueId = `${id}-${index}`;

  // Create base dish object
  const dish: Dish = {
    id: uniqueId,
    name: (record.name || record.Name || record.dish || "").trim(),
    ingredients: ingredients,
    origin: record.origin || record.Origin || record.region || "",
    cooking_time: record.cooking_time || record["cooking time"] || record.Time || ""
  };

  // Preserve additional properties from CSV
  // Exclude already mapped fields to avoid duplication
  const excludedFields = [
    "name", "ingredients", "origin", "cooking_time", 
    "cooking time", "id", "Name", "Ingredients", 
    "Origin", "dish"
  ];

  Object.keys(record).forEach(key => {
    const lowerKey = key.toLowerCase();
    if (!excludedFields.includes(lowerKey) && !excludedFields.includes(key)) {
      dish[key] = record[key];
    }
  });

  return dish;
}

/**
 * Validate Dish Object
 * 
 * Validates a dish object to ensure it meets minimum requirements.
 * 
 * @param dish - Dish object to validate
 * @returns boolean - True if valid, false otherwise
 */
function validateDish(dish: Dish): boolean {
  return !!(
    dish.id &&
    dish.name &&
    Array.isArray(dish.ingredients) &&
    dish.ingredients.length > 0
  );
}

/**
 * Get CSV Column Statistics
 * 
 * Analyzes CSV data to provide statistics about columns and data quality.
 * Useful for debugging and data validation.
 * 
 * @param dishes - Array of dish objects
 * @returns Object with column statistics
 */
export function getCsvStatistics(dishes: Dish[]): any {
  const stats = {
    totalDishes: dishes.length,
    validDishes: dishes.filter(validateDish).length,
    invalidDishes: dishes.filter(d => !validateDish(d)).length,
    uniqueIngredients: new Set(dishes.flatMap(d => d.ingredients)).size,
    averageIngredientsPerDish: dishes.reduce((sum, d) => sum + d.ingredients.length, 0) / dishes.length,
    columnStats: {} as any
  };

  // Analyze column usage
  dishes.forEach(dish => {
    Object.keys(dish).forEach(key => {
      if (!stats.columnStats[key]) {
        stats.columnStats[key] = { count: 0, nonEmpty: 0 };
      }
      stats.columnStats[key].count++;
      if (dish[key] && dish[key] !== "") {
        stats.columnStats[key].nonEmpty++;
      }
    });
  });

  return stats;
}
