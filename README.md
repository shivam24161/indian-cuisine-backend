# 🍛 Indian Food Explorer - Backend API

A robust Node.js/Express.js REST API for exploring Indian cuisine with advanced search, filtering, and recommendation features.

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Running the API](#-running-the-api)
- [API Documentation](#-api-documentation)
- [Project Structure](#-project-structure)
- [Data Model](#-data-model)
- [Architecture](#-architecture)
- [Development](#-development)
- [Building for Production](#-building-for-production)
- [Troubleshooting](#-troubleshooting)

## ✨ Features

### 🔍 **Advanced Search & Discovery**
- **Full-Text Search**: Search across dish names, ingredients, and origins
- **Autocomplete Suggestions**: Real-time suggestions for search inputs
- **Flexible Filtering**: Filter by origin, ingredients, and other attributes
- **Smart Sorting**: Sort by any field with ascending/descending options
- **Pagination**: Efficient handling of large datasets

### 🍽️ **Dish Management**
- **Comprehensive Dish Data**: 255+ Indian dishes with detailed information
- **Ingredient-Based Recommendations**: Find dishes based on available ingredients
- **Flexible Matching**: "All ingredients" vs "Some ingredients" matching modes
- **Data Validation**: Robust data processing and error handling

### 🏗️ **Robust Architecture**
- **Repository Pattern**: Clean data access layer
- **Service Layer**: Business logic separation
- **Controller Pattern**: HTTP request handling
- **Middleware Support**: Error handling, logging, CORS
- **Type Safety**: Full TypeScript implementation

### 📊 **Data Processing**
- **CSV Data Loading**: Flexible CSV parsing and transformation
- **Data Normalization**: Consistent ingredient and field formatting
- **Memory Optimization**: Efficient in-memory data storage
- **Error Recovery**: Graceful handling of data inconsistencies

## 🛠️ Tech Stack

### **Backend Technologies**
- **Node.js** - JavaScript runtime environment
- **Express.js** - Web application framework
- **TypeScript** - Type-safe development
- **csv-parse** - CSV file parsing library

### **Development Tools**
- **ts-node-dev** - Development server with hot reload
- **Morgan** - HTTP request logging
- **CORS** - Cross-origin resource sharing
- **body-parser** - Request body parsing

### **Data Management**
- **In-Memory Storage** - Fast data access
- **CSV Data Source** - 255 Indian dishes
- **Repository Pattern** - Clean data access
- **Service Layer** - Business logic separation

## 📋 Prerequisites

Before running this API, ensure you have the following installed:

### **Required Software**
- **Node.js** (v16.0.0 or higher)
- **npm** (v7.0.0 or higher) or **yarn** (v1.22.0 or higher)
- **Git** (for version control)

### **System Requirements**
- **RAM**: Minimum 2GB (4GB recommended)
- **Storage**: At least 100MB free space
- **OS**: Windows, macOS, or Linux

## 🚀 Installation

### **1. Clone the Repository**
```bash
git clone <repository-url>
cd indian-cuisine-backend
```

### **2. Install Dependencies**
```bash
# Using npm
npm install

# Or using yarn
yarn install
```

### **3. Verify Installation**
```bash
# Check if all dependencies are installed
npm list

# Verify Node.js and npm versions
node --version
npm --version
```

## ⚙️ Configuration

### **Environment Variables**
Create a `.env` file in the root directory (optional):

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Data Configuration
CSV_PATH=indian_food.csv

# CORS Configuration
CORS_ORIGIN=http://localhost:5173
```

### **CSV Data Configuration**
The API loads data from `indian_food.csv` by default. You can:
- Use the provided CSV file (recommended)
- Specify a custom CSV path via environment variable
- Modify the CSV file structure (see Data Model section)

### **CORS Configuration**
The API is configured to allow requests from:
- `http://localhost:5173` (default frontend port)
- All origins in development mode
- Configure specific origins in production

## 🏃‍♂️ Running the API

### **Development Mode**
```bash
# Start the development server with hot reload
npm run dev

# Or using yarn
yarn dev
```

The API will be available at:
- **Base URL**: http://localhost:3000
- **API Endpoints**: http://localhost:3000/api/dishes
- **Health Check**: http://localhost:3000/

### **Production Mode**
```bash
# Build the TypeScript code
npm run build

# Start the production server
npm start
```

### **Available Scripts**
```bash
# Development server with hot reload
npm run dev

# Build TypeScript to JavaScript
npm run build

# Start production server
npm start

# Type checking
npx tsc --noEmit
```

## 📚 API Documentation

### **Base URL**
```
http://localhost:3000
```

### **API Endpoints**

#### **1. Health Check**
```http
GET /
```
**Response:**
```json
{
  "success": true,
  "message": "Indian Food API",
  "totalDishes": 255
}
```

#### **2. List Dishes**
```http
GET /api/dishes
```

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 20)
- `sortBy` (string): Field to sort by
- `sortOrder` (string): Sort direction (asc/desc, default: asc)
- `origin` (string): Filter by dish origin
- `ingredient` (string): Filter by ingredient (comma-separated)

**Example:**
```http
GET /api/dishes?page=1&limit=10&sortBy=name&origin=North&ingredient=rice,chicken
```

**Response:**
```json
{
  "success": true,
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 25
  },
  "data": [
    {
      "id": "dish-1",
      "name": "Biryani",
      "ingredients": ["rice", "chicken", "spices"],
      "origin": "North",
      "cooking_time": "60"
    }
  ]
}
```

#### **3. Get Dish by ID**
```http
GET /api/dishes/:id
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "dish-1",
    "name": "Biryani",
    "ingredients": ["rice", "chicken", "spices"],
    "origin": "North",
    "cooking_time": "60"
  }
}
```

#### **4. Search Dishes**
```http
GET /api/dishes/search
```

**Query Parameters:**
- `q` (string): Search query
- `fields` (string): Fields to search (comma-separated, default: name,ingredient,origin)
- `limit` (number): Maximum results (default: 50)

**Example:**
```http
GET /api/dishes/search?q=spicy&fields=name,ingredient&limit=20
```

#### **5. Get Search Suggestions**
```http
GET /api/dishes/autosuggest
```

**Query Parameters:**
- `q` (string): Search query
- `by` (string): Search type (name/ingredient/origin, default: name)
- `limit` (number): Maximum suggestions (default: 10)

**Example:**
```http
GET /api/dishes/autosuggest?q=bir&by=name&limit=5
```

#### **6. Find Dishes by Ingredients**
```http
GET /api/dishes/from-ingredients
POST /api/dishes/from-ingredients
```

**Query Parameters (GET):**
- `ingredients` (string): Comma-separated ingredient list
- `match` (string): Matching mode (all/some, default: all)

**Request Body (POST):**
```json
{
  "ingredients": ["rice", "chicken", "spices"],
  "match": "all"
}
```

**Example:**
```http
GET /api/dishes/from-ingredients?ingredients=rice,chicken&match=some
```

#### **7. Get All Ingredients**
```http
GET /api/dishes/ingredients
```

**Response:**
```json
{
  "success": true,
  "data": ["rice", "chicken", "spices", "onion", "garlic"]
}
```

### **Error Responses**
```json
{
  "success": false,
  "error": {
    "message": "Error description"
  }
}
```

## 📁 Project Structure

```
src/
├── controllers/           # HTTP request handlers
│   └── dish.controller.ts # Dish-related endpoints
├── services/             # Business logic layer
│   └── dish.service.ts   # Dish business logic
├── repositories/         # Data access layer
│   └── fileDishRepository.ts # In-memory data storage
├── models/               # Data models and interfaces
│   └── dish.ts          # Dish data structure
├── routes/               # Express router configuration
│   └── dishes.ts        # Dish API routes
├── middlewares/          # Express middleware
│   └── errorHandler.ts  # Global error handling
├── utils/                # Utility functions
│   └── csvLoader.ts     # CSV data loading
├── app.ts               # Application factory
└── server.ts            # Server entry point
```

## 🗃️ Data Model

### **Dish Object Structure**
```typescript
interface Dish {
  id: string;                    // Unique identifier
  name: string;                  // Dish name
  ingredients: string[];         // Array of ingredients
  origin?: string;               // Geographic origin
  cooking_time?: string;         // Cooking time
  [key: string]: any;           // Additional properties
}
```

### **Extended Properties**
```typescript
interface ExtendedDishProperties {
  diet?: string;                 // Dietary classification
  prep_time?: string | number;   // Preparation time
  cook_time?: string | number;   // Cooking time
  flavor_profile?: string;       // Flavor characteristics
  course?: string;               // Meal course
  state?: string;                // Indian state
  region?: string;               // Regional classification
}
```

### **CSV Data Format**
The API loads data from `indian_food.csv` with the following structure:
- **name**: Dish name
- **ingredients**: Comma/semicolon/pipe-separated ingredients
- **diet**: Dietary classification
- **prep_time**: Preparation time
- **cook_time**: Cooking time
- **flavor_profile**: Flavor characteristics
- **course**: Meal course
- **state**: Indian state
- **region**: Regional classification

## 🏗️ Architecture

### **Design Patterns**
- **Repository Pattern**: Clean data access abstraction
- **Service Pattern**: Business logic encapsulation
- **Controller Pattern**: HTTP request handling
- **Factory Pattern**: Application and router creation

### **Layer Responsibilities**
- **Controllers**: HTTP request/response handling
- **Services**: Business logic and data processing
- **Repositories**: Data access and storage
- **Models**: Data structure definitions
- **Utils**: Helper functions and utilities

### **Data Flow**
1. **Request** → Controller
2. **Controller** → Service
3. **Service** → Repository
4. **Repository** → Data Storage
5. **Response** ← Controller

## 🛠️ Development

### **Code Structure**
- **TypeScript**: Full type safety
- **ESLint**: Code quality and consistency
- **Modular Design**: Clean separation of concerns
- **Error Handling**: Comprehensive error management

### **Best Practices**
- **JSDoc Comments**: Comprehensive documentation
- **Type Safety**: Strict TypeScript configuration
- **Error Handling**: Centralized error management
- **Performance**: Optimized data operations
- **Maintainability**: Clean, readable code

### **Development Workflow**
1. **Feature Development**: Create feature branches
2. **Code Review**: Ensure code quality
3. **Testing**: Manual API testing
4. **Build Verification**: Ensure production build works
5. **Deployment**: Deploy to production

## 🏗️ Building for Production

### **Build Process**
```bash
# Create production build
npm run build

# Build output will be in 'dist/' directory
ls -la dist/
```

### **Production Deployment**
```bash
# Install production dependencies
npm install --production

# Start production server
npm start
```

### **Environment Configuration**
```bash
# Set production environment
export NODE_ENV=production

# Set production port
export PORT=3000

# Set CSV path
export CSV_PATH=./data/indian_food.csv
```

## 🔧 Troubleshooting

### **Common Issues**

#### **Build Errors**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Check TypeScript configuration
npx tsc --noEmit
```

#### **CSV Loading Issues**
- Verify CSV file exists and is readable
- Check CSV file format and encoding
- Ensure proper column headers
- Validate data consistency

#### **Memory Issues**
- Monitor memory usage with large datasets
- Consider implementing data pagination
- Optimize data structures if needed

#### **CORS Issues**
- Verify CORS configuration
- Check frontend URL in CORS settings
- Ensure proper headers in requests

### **Debug Mode**
Enable debug logging by setting:
```bash
export DEBUG=indian-food-api:*
```

### **Performance Monitoring**
```bash
# Monitor memory usage
node --inspect src/server.ts

# Profile CPU usage
node --prof src/server.ts
```

## 📞 Support

### **Getting Help**
- Check the troubleshooting section above
- Review server logs for error details
- Ensure all prerequisites are met
- Verify CSV data format and accessibility

### **Development Resources**
- [Node.js Documentation](https://nodejs.org/docs/)
- [Express.js Guide](https://expressjs.com/guide/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [CSV-Parse Documentation](https://csv.js.org/parse/)

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add comprehensive tests
5. Submit a pull request

---

**Happy Cooking! 🍛✨**
