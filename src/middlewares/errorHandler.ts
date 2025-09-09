/**
 * Error Handler Middleware
 * 
 * Global error handling middleware for Express.js application.
 * Provides centralized error processing and consistent error responses.
 * 
 * Features:
 * - Centralized error handling
 * - Consistent error response format
 * - Error logging and monitoring
 * - HTTP status code mapping
 * - Development and production error handling
 * 
 * Error Types:
 * - Validation errors (400)
 * - Not found errors (404)
 * - Authentication errors (401)
 * - Authorization errors (403)
 * - Server errors (500)
 * 
 * Response Format:
 * - success: false
 * - error: { message: string }
 * - status: HTTP status code
 */

import { Request, Response, NextFunction } from "express";

/**
 * Global Error Handler Middleware
 * 
 * Catches and processes all unhandled errors in the application.
 * Provides consistent error response format and proper HTTP status codes.
 * 
 * @param err - Error object from previous middleware or route handler
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function (unused in error handlers)
 * 
 * Error Processing Flow:
 * 1. Log error details for debugging
 * 2. Determine appropriate HTTP status code
 * 3. Extract error message
 * 4. Send formatted error response
 * 5. Prevent further middleware execution
 */
export function errorHandler(err: any, req: Request, res: Response, next: NextFunction): void {
  // Log error details for debugging and monitoring
  console.error("Error occurred:", {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  // Determine HTTP status code
  // Default to 500 (Internal Server Error) if no status is set
  const status = err.status || err.statusCode || 500;

  // Extract error message
  // Use error message if available, otherwise use generic message
  const message = err.message || "Internal Server Error";

  // Send error response
  res.status(status).json({
    success: false,
    error: {
      message,
      // Include additional error details in development
      ...(process.env.NODE_ENV === 'development' && {
        stack: err.stack,
        status
      })
    }
  });
}
