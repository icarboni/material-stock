# Material Stock Management System

A comprehensive material and product stock management system built with modern web technologies, featuring Shopify integration and a clean domain-driven architecture.

## 🚀 Project Overview 

Material Stock is a full-stack application designed to manage raw materials, products, and their relationships. It integrates with Shopify to synchronize product data and provides a complete inventory management solution.

## 🛠️ Technologies Used

### Frontend & Framework

- **React Router 7** - Modern React framework with file-based routing
- **React 19** - Latest React version with improved features
- **TypeScript** - Type-safe JavaScript development
- **Vite** - Fast build tool and development server
- **TailwindCSS 4** - Utility-first CSS framework
- **Tailwind Animate CSS** - Animation utilities 

### UI Components & Libraries

- **Radix UI** - Accessible UI primitives
- **Lucide React** - Beautiful icon library
- **TanStack React Table** - Powerful data tables
- **React Toastify** - Toast notifications
- **Sonner** - Modern toast component
- **Class Variance Authority** - Type-safe variant API
- **clsx & tailwind-merge** - Conditional className utilities

### Backend & API

- **@react-router/node** - Server-side rendering capabilities
- **@shopify/shopify-api** - Official Shopify API integration
- **Zod** - TypeScript-first schema validation

### Database & ORM

- **Prisma** - Type-safe database ORM
- **PostgreSQL** - Relational database
- **@prisma/client** - Prisma client for database operations

### Architecture & Patterns

- **InversifyJS** - Dependency injection container
- **Domain-Driven Design (DDD)** - Clean architecture principles
- **Repository Pattern** - Data access abstraction
- **CQRS** - Command Query Responsibility Segregation

### Development & Testing

- **Vitest** - Fast unit testing framework
- **@vitest/coverage-v8** - Code coverage reporting
- **@faker-js/faker** - Generate fake data for testing
- **React Router DevTools** - Development debugging tools

### DevOps & Deployment

- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Node.js 23** - Runtime environment

## 📁 Project Structure

```
material-stock/
├── app/                                    # Main application directory
│   ├── .server/                           # Server-side code
│   │   ├── material-stock/                # Domain-driven architecture
│   │   │   ├── application/               # Application services (Use cases)
│   │   │   │   ├── category/              # Category business logic
│   │   │   │   ├── product/               # Product business logic
│   │   │   │   └── raw-material/          # Raw material business logic
│   │   │   ├── domain/                    # Domain models and interfaces
│   │   │   │   ├── category/              # Category domain
│   │   │   │   │   ├── enum/              # Category enums
│   │   │   │   │   ├── category.ts        # Category entity
│   │   │   │   │   └── category-repository.ts
│   │   │   │   ├── product/               # Product domain
│   │   │   │   │   ├── product.ts         # Product entity
│   │   │   │   │   ├── product-repository.ts
│   │   │   │   │   └── shopify-product-repository.ts
│   │   │   │   └── raw-material/          # Raw material domain
│   │   │   │       ├── raw-material.ts   # Raw material entity
│   │   │   │       └── raw-material-repository.ts
│   │   │   └── infrastructure/            # Infrastructure layer
│   │   │       ├── adapters/              # External service adapters
│   │   │       │   └── products/          # Shopify product adapter
│   │   │       └── database/              # Database infrastructure
│   │   │           ├── prisma/            # Prisma configuration
│   │   │           │   ├── client.ts      # Database client
│   │   │           │   ├── schema.prisma  # Database schema
│   │   │           │   └── scripts/       # Database scripts
│   │   │           └── repositories/      # Repository implementations
│   │   │               ├── category/      # Category repository
│   │   │               └── product/       # Product repository
│   │   ├── inversify.config.ts           # Dependency injection setup
│   │   ├── sessions.config.ts            # Session management
│   │   └── shopify.config.ts             # Shopify configuration
│   ├── _shared/                          # Shared components and utilities
│   │   ├── layout/                       # Layout components
│   │   │   ├── Navbar/                   # Navigation bar
│   │   │   └── Sidebar/                  # Sidebar navigation
│   │   ├── materials/                    # Material-related components
│   │   │   ├── CreateMaterialForm/       # Material creation form
│   │   │   ├── MaterialsTable/           # Materials data table
│   │   │   └── dtos/                     # Data transfer objects
│   │   ├── products/                     # Product-related components
│   │   │   └── components/               # Product components
│   │   │       └── ProductsTable/        # Products data table
│   │   └── utils/                        # Shared utilities
│   │       └── toast.ts                  # Toast notifications
│   ├── components/                       # Reusable UI components
│   │   └── ui/                          # Base UI components
│   │       ├── button.tsx               # Button component
│   │       └── modal.tsx                # Modal component
│   ├── lib/                             # Library utilities
│   │   └── utils.ts                     # General utilities
│   ├── routes/                          # Application routes
│   │   ├── api/                         # API routes
│   │   │   ├── auth/                    # Authentication endpoints
│   │   │   └── webhook/                 # Webhook handlers
│   │   ├── index/                       # Home page
│   │   ├── materials/                   # Material management pages
│   │   │   ├── create/                  # Create material page
│   │   │   └── route.tsx               # Materials listing page
│   │   ├── products/                    # Product management pages
│   │   └── shopify/                     # Shopify integration pages
│   │       └── products/                # Shopify products page
│   ├── styles/                          # Global styles
│   │   ├── button.css                   # Button styles
│   │   ├── input.css                    # Input styles
│   │   ├── modal.css                    # Modal styles
│   │   └── table.css                    # Table styles
│   ├── app.css                          # Main application styles
│   ├── config.ts                        # Application configuration
│   ├── root.tsx                         # Root application component
│   └── routes.ts                        # Route definitions
├── docker/                              # Docker configuration
│   ├── docker-compose.yml              # Docker Compose setup
│   ├── Dockerfile                       # Container definition
│   └── entrypoint.sh                   # Container entry point
├── public/                              # Static assets
│   └── favicon.ico                      # Application favicon
├── components.json                      # UI components configuration
├── package.json                         # Project dependencies and scripts
├── react-router.config.ts              # React Router configuration
├── tsconfig.json                        # TypeScript configuration
└── vite.config.ts                       # Vite build configuration
```

## 🏗️ Architecture

The project follows **Domain-Driven Design (DDD)** principles with a clean architecture:

### Domain Layer

- **Entities**: Core business objects (Product, RawMaterial, Category)
- **Value Objects**: Immutable objects that describe aspects of the domain
- **Repositories**: Interfaces for data access
- **Enums**: Domain-specific enumerations

### Application Layer

- **Use Cases**: Business logic implementation
- **Application Services**: Orchestrate domain operations
- **DTOs**: Data transfer objects for API communication

### Infrastructure Layer

- **Database Repositories**: Prisma-based data access implementations
- **External Adapters**: Shopify API integration
- **Configuration**: Database and external service setup

### Presentation Layer

- **React Components**: UI components and pages
- **Route Handlers**: HTTP request/response handling
- **Forms**: User input handling and validation

## 🗄️ Database Schema

The application uses PostgreSQL with the following main entities:

### Core Entities

- **Product**: Shopify products with variants
- **RawMaterial**: Materials used in product manufacturing
- **Category**: Organization of materials by type (PACKAGING, PRODUCT)
- **SupplierOrder**: Orders for raw materials
- **ProductMaterials**: Many-to-many relationship between products and materials

### Key Relationships

- Categories contain multiple raw materials
- Products can use multiple raw materials
- Raw materials can be used in multiple products
- Supplier orders track material purchases

## 🔧 Configuration

### Environment Variables

The application requires the following environment variables:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/material_stock"

# Shopify Integration
VITE_SHOPIFY_HOST_NAME="your-shop.myshopify.com"
VITE_SHOPIFY_API_URL="https://your-shop.myshopify.com/admin/api/2023-10/graphql.json"
VITE_SHOPIFY_CLIENT_KEY="your-client-key"
VITE_SHOPIFY_API_SECRET_KEY="your-secret-key"
VITE_SHOPIFY_ACCESS_TOKEN="your-access-token"
VITE_SHOPIFY_SHOP="your-shop"
VITE_APP_API_URL="http://localhost:3000"
```

## 🚀 Getting Started

### Prerequisites

- Node.js 23 or higher
- Docker and Docker Compose
- PostgreSQL database

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/icarboni/material-stock.git
   cd material-stock
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Create a `.env` file in the root directory
   - Copy the required environment variables from the configuration section above

4. **Run with Docker**

   ```bash
   cd docker
   docker compose up -d
   ```

   Or run locally:

   ```bash
   npm run dev
   ```

### Database Setup

1. **Generate Prisma client**

   ```bash
   npx prisma generate
   ```

2. **Run database migrations**

   ```bash
   npx prisma migrate dev
   ```

3. **Seed database (optional)**
   ```bash
   npm run db:seed
   ```

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run typecheck` - Run TypeScript type checking
- `npm test` - Run unit tests
- `npm run test:ci` - Run tests with coverage

## 🔗 Shopify Integration

The application integrates with Shopify to:

- Fetch product data via GraphQL API
- Synchronize product variants
- Handle webhooks for product updates
- Manage authentication sessions

## 🧪 Testing

The project uses Vitest for testing with coverage reporting. Tests are structured to cover:

- Domain logic
- Repository implementations
- API endpoints
- Component behavior

## 🐳 Docker Support

The application is fully containerized with:

- Multi-stage Docker build
- Alpine Linux base for smaller image size
- Docker Compose for local development
- Environment variable support

## 🔒 Security Features

- Environment variable protection
- Shopify webhook verification
- Session management
- Type-safe API validation with Zod

## 📈 Future Enhancements

- Real-time inventory tracking
- Advanced reporting and analytics
- Multi-warehouse support
- Automated reorder points
- Integration with additional e-commerce platforms

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

_Built with ❤️ using modern web technologies and clean architecture principles._
