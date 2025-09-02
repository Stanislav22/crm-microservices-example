# CRM - Microservices Example

A comprehensive CRM (Customer Relationship Management) system built with NestJS microservices architecture. This system was originally designed for a medical organization and includes advanced task management, user hierarchy, and real-time collaboration features.

## 🏗️ Architecture Overview

This project demonstrates a microservices architecture with three main services:

### 🔧 Services

1. **`api`** - Main API Service
   - Core business logic and data management
   - User management, task management, file handling
   - Authentication and authorization
   - Database migrations and seeding

2. **`notifications`** - Notification Service
   - Handles all system notifications
   - Email, push, and in-app notifications
   - User notification preferences
   - Event-driven notification system

3. **`gateway`** - WebSocket Gateway
   - Real-time communication
   - Task collaboration and comments
   - User online status tracking
   - Redis-based connection management

## 🛠️ Technology Stack

### Backend Framework
- **NestJS** - Progressive Node.js framework
- **TypeScript** - Type-safe JavaScript
- **Express** - Web framework (underlying NestJS platform)

### Database & ORM
- **PostgreSQL** - Primary database
- **TypeORM** - Object-Relational Mapping
- **Prisma** - Database toolkit (for notifications service)
- **Redis** - Caching and real-time features

### Microservices Communication
- **RabbitMQ** (AMQP) - Message broker
- **WebSockets** (Socket.io) - Real-time communication
- **JWT** - Authentication tokens

### DevOps & Deployment
- **Docker** - Containerization
- **AWS S3** - File storage
- **Sentry** - Error monitoring and performance tracking
- **OpenTelemetry** - Observability and metrics

### Additional Features
- **Winston** - Logging
- **Sharp** - Image processing
- **ExcelJS** - Excel file generation
- **i18n** - Internationalization (English/Ukrainian)
- **Class Validator** - Request validation
- **Passport** - Authentication strategies

## 🏢 Business Domain

Originally designed for a medical organization, this CRM system provides:

### 👥 User Management
- **Hierarchical user structure** with parent-child relationships
- **Role-based access control** (Superadmin, Admin, User, External Employee)
- **Department and position management** for medical staff
- **Employee acknowledgments and recognition system**
- **Comprehensive user attributes** (personal info, employment history, etc.)

### 📋 Task Management
- **Advanced task system** with hierarchical structure
- **Task roles**: Responsible, Co-performers, Observers
- **Task statuses**: New, In Progress, Completed, Cancelled, etc.
- **Deadline management** with notifications
- **Recurring tasks** support
- **Task checklists** and file attachments
- **Comments system** with real-time updates

### 🏗️ Organizational Structure
- **Companies** - Multi-tenant support
- **Departments** - Medical departments (Treatment, Nursing, Lab, etc.)
- **Groups** - Project or functional groups
- **Permissions system** - Granular access control

### 📁 File Management
- **Document handling** with thumbnails
- **Avatar management** for users
- **File categorization** (avatars, documents, etc.)
- **Cloud storage integration** (AWS S3)

### 🔔 Notification System
- **Real-time notifications** for tasks, comments, mentions
- **Multiple notification categories**: Tasks, Comments, Thanks, News, Events
- **User notification preferences**
- **WebSocket-based real-time updates**



## 🚀 Getting Started

### Prerequisites
- Node.js 22+
- PostgreSQL
- Redis
- RabbitMQ
- Docker (optional)

## 📊 Key Features

### Authentication & Authorization
- JWT-based authentication
- Role-based permissions system
- Email and phone login support
- Session management

### Real-time Collaboration
- WebSocket connections for live updates
- Task comment notifications
- User online status tracking
- Redis-based scaling support

### Advanced Task Management
- Hierarchical task structure
- Multiple assignment types (responsible, co-performers, observers)
- Deadline notifications
- Recurring task templates
- File attachments and comments

### Data Migration & Integration
- Excel export functionality
- Comprehensive seeding system
- Change history tracking

### Monitoring & Observability
- Sentry integration for error tracking
- OpenTelemetry metrics
- Structured logging with Winston
- Health check endpoints

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login-email` - Email login
- `POST /api/auth/login-phone` - Phone login
- `POST /api/auth/refresh-token` - Token refresh

### Users
- `GET /api/users` - List users with filtering
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Tasks
- `GET /api/tasks` - List tasks with advanced filtering
- `POST /api/tasks` - Create task
- `PUT /api/tasks/:id` - Update task
- `POST /api/tasks/:id/comments` - Add comment

### Files
- `POST /api/files/upload` - Upload file
- `GET /api/files/storage/*` - Serve files

## 🔗 Related Technologies

- [NestJS](https://nestjs.com/) - Progressive Node.js framework
- [TypeORM](https://typeorm.io/) - ORM for TypeScript and JavaScript
- [Prisma](https://www.prisma.io/) - Database toolkit
- [Socket.io](https://socket.io/) - Real-time communication
- [RabbitMQ](https://www.rabbitmq.com/) - Message broker
- [Redis](https://redis.io/) - In-memory data structure store
- [Sentry](https://sentry.io/) - Error monitoring platform
