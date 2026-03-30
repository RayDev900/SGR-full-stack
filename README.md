🍽️ Reservation Management System
📖 Description

This project is a restaurant reservation management system developed as a personal portfolio project. It simulates a real-world environment where reservations, users, areas, and tables must be managed efficiently, avoiding conflicts and improving operational organization.

The system addresses common issues such as double bookings, poor table allocation, lack of user role control, and the absence of analytical data for decision-making.

❗ Problem Statement

The restaurant faces several operational challenges:

Duplicate reservations and scheduling conflicts
Poor table availability management
Lack of area-based organization
No role-based access control
No analytics to understand demand patterns

💡 Solution

A reservation management system was implemented with business logic that:

Prevents reservation overlaps automatically
Assigns tables based on availability within a selected area
Manages different user roles
Provides key business metrics
Improves both customer and staff experience

⚙️ Key Features

🧾 Reservation Management
  Create reservations
  Cancel reservations
  Automatic validation to prevent duplicates
  Minimum reservation duration: 1 hour
  Automatic table assignment based on availability and area
  
👥 User Management
  Create and manage users
  View reservation history per user
  
🏢 Restaurant Management
  Manage areas
  Manage tables

📊 Analytics
  Weekly reservations
  Monthly reservations
  Cancellation rate
  Most demanded areas


🔐 Authentication & Authorization

The system uses JWT-based authentication with passwords hashed using bcrypt.

User Roles:

Admin
  Access to analytics dashboard
  Full management of:
  Users
  Reservations
  Areas
  Tables
  View users' reservation history

Employee
  Create reservations
  Manage existing reservations

User
  Create reservations
  Cancel reservations
  View personal reservation history

🧠 Business Logic

This system goes beyond a basic CRUD by implementing real-world logic:
Prevention of duplicate reservations within the same time slot
Automatic availability management
Dynamic table assignment within areas
Minimum reservation duration enforcement
Role-Based Access Control (RBAC)

🏗️ Architecture
Pattern: MVC (Model - View - Controller)
Frontend: React + React Router + CSS
Backend: Node.js + Express
Database: PostgreSQL (raw queries, no ORM)
Authentication: JWT + bcrypt
