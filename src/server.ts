/**
 * Server Entry Point
 * 
 * Main server file that bootstraps the Indian Food API application.
 * Handles server startup, error handling, and graceful shutdown.
 * 
 * Features:
 * - Environment-based port configuration
 * - Async application initialization
 * - Error handling and process management
 * - Development and production compatibility
 * 
 * Environment Variables:
 * - PORT: Server port (default: 3000)
 * - CSV_PATH: Path to CSV data file (optional)
 * 
 * Error Handling:
 * - Catches initialization errors
 * - Logs errors to console
 * - Exits process on critical failures
 */

import { createApp } from "./app";

// Server configuration
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

/**
 * Server Bootstrap Function
 * 
 * Asynchronous function that initializes the application and starts the server.
 * Uses IIFE (Immediately Invoked Function Expression) pattern for async/await.
 * 
 * Process Flow:
 * 1. Create and configure Express app
 * 2. Start HTTP server on specified port
 * 3. Log server startup information
 * 4. Handle initialization errors
 */
(async (): Promise<void> => {
  try {
    // Initialize the Express application with all middleware and routes
    const app = await createApp();
    
    // Start the HTTP server
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
      console.log(`API endpoints available at http://localhost:${PORT}/api/dishes`);
      console.log(`Health check available at http://localhost:${PORT}/`);
    });
    
  } catch (err) {
    // Handle critical startup errors
    console.error("Failed to start app:", err);
    process.exit(1);
  }
})();
