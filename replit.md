# Digital Pharmacy Platform

## Overview

This is a full-stack digital pharmacy platform built for connecting customers with licensed pharmacies for online medicine ordering and delivery. The platform serves as a marketplace where customers can search for medicines across multiple pharmacies, place orders, make payments, and track deliveries. It includes role-based access for clients, pharmacy administrators, and super administrators.

The application follows a modern full-stack architecture with a React frontend using shadcn/ui components, an Express backend with TypeScript, and PostgreSQL database with Drizzle ORM. The platform is designed to handle the complete e-commerce flow from product discovery to order fulfillment.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

**August 09, 2025 - Migration Complete**
- Successfully migrated project from Replit Agent to Replit environment
- Fixed tsx package dependency issue that was preventing startup
- Verified Express server running on port 5000
- Confirmed API endpoints responding correctly
- Frontend and backend integration working properly

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom medical-themed color variables
- **State Management**: React Query for server state and React Context for client state (auth, cart)
- **Routing**: Wouter for lightweight client-side routing
- **Animations**: Framer Motion for smooth UI transitions and interactions
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express framework in TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Authentication**: JWT-based authentication with bcrypt password hashing
- **API Design**: RESTful API endpoints with role-based authorization middleware
- **File Structure**: Modular separation of routes, storage layer, and utilities

### Database Design
The PostgreSQL schema includes:
- **Users**: Authentication and profile management with role-based access (client, pharmacy_admin, super_admin)
- **Pharmacies**: Pharmacy registration and approval system
- **Medicines**: Product catalog with categories, pricing, and stock management
- **Orders & Order Items**: Order processing with detailed item tracking
- **Reviews**: Customer feedback system for pharmacies
- **Payments & Deliveries**: Transaction and logistics tracking

### Authentication & Authorization
- JWT token-based authentication stored in localStorage
- Role-based access control with three user types
- Protected routes and API endpoints based on user permissions
- Automatic token validation and user session management

### State Management
- **Server State**: React Query for caching and synchronizing API data
- **Client State**: React Context providers for authentication and shopping cart
- **Form State**: React Hook Form for complex form handling with validation
- **Local Storage**: Cart persistence and authentication token storage

### Component Architecture
- **Design System**: Consistent shadcn/ui components with custom theming
- **Layout Components**: Reusable Header, Footer, and navigation components
- **Feature Components**: Specialized components for pharmacy cards, medicine cards, order tracking
- **Page Components**: Route-specific pages with data fetching and business logic

## External Dependencies

### Core Framework Dependencies
- **React Query**: Server state management and caching
- **Drizzle ORM**: Type-safe database operations with PostgreSQL
- **Radix UI**: Accessible component primitives for the design system
- **Framer Motion**: Animation library for enhanced user experience

### Database & Storage
- **PostgreSQL**: Primary database using Neon Database serverless
- **Drizzle Kit**: Database migrations and schema management
- **connect-pg-simple**: PostgreSQL session store for Express

### Authentication & Security
- **JWT**: JSON Web Tokens for stateless authentication
- **bcrypt**: Password hashing for secure credential storage

### Development & Build Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Type safety across the entire application
- **Tailwind CSS**: Utility-first CSS framework
- **ESBuild**: Fast JavaScript bundler for production builds

### UI & Styling
- **shadcn/ui**: Pre-built accessible components
- **Tailwind CSS**: Responsive design and custom theming
- **Lucide React**: Consistent icon library
- **Inter Font**: Typography system

### Payment Integration (Planned)
- **Click API**: Payment processing integration
- **Payme API**: Alternative payment method
- **Yandex Delivery API**: Logistics and delivery tracking

The application is structured as a monorepo with shared TypeScript schemas between frontend and backend, ensuring type safety across the entire stack. The build process generates a production-ready Express server and static frontend assets for deployment.