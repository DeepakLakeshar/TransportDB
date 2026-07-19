# 🚗 Onboarding & Architecture Guide: Transport Management System (TransportMS)

Welcome to the **Transport Management System (TransportMS)** project! This guide serves as a comprehensive onboarding mentor to help you understand the architecture, database design, directory structure, and application flows from scratch.

---

## 1. Project Overview

### What it Does
TransportMS is a web-based, multi-tier transport management dashboard inspired by ride-hailing services like Ola and Uber. It functions as a hands-on lab demonstration for **NoSQL Data Engineering** concepts, specifically highlighting the strengths of **MongoDB**'s document model over traditional relational databases.

### Main Purpose
The application showcases how complex domain entities (Drivers, Vehicles, Passengers, Trips, Routes) can be modeled using embedded documents and array fields. It provides a real-time admin control panel, a passenger booking portal, and an interactive MongoDB playground to run raw queries directly against the database from the web interface.

### Target Users
- **Data Engineering Students**: Learning NoSQL schemas, indexes, and aggregation pipelines.
- **Onboarding Developers**: Needing a reference implementation of Node.js + Express with dual-mode MongoDB access (Mongoose ODM + Native MongoClient driver).
- **Administrators**: Simulating driver-passenger allocation, ride booking approvals, and transport logistics.

### Core Features
- 🗺️ **Ride Booking**: Passengers can request rides between Indian cities, selecting specific vehicle types (economy, sedan, van, bus) with automatically calculated distance-based fares.
- 📋 **Admin Dispatch Control**: Admins receive ride requests in real-time, view driver availability, and dispatch rides by assigning drivers and vehicles.
- ⚡ **SSE Live Synchronization**: Powered by **Server-Sent Events (SSE)** and MongoDB Change Streams, the admin dashboard updates instantaneously when a ride request is placed.
- 🖥️ **MongoDB Query Playground**: A custom query engine that parses raw Mongo-shell syntax (e.g., `db.drivers.find({ total_trips: { $gt: 1000 } })`) and executes it directly on the database.
- 📊 **Analytical Pipelines**: Aggregates trip metrics to show revenue breakdown by route, payment method popularity, vehicle type profitability, and top driver earnings.
- 🔄 **Seeder System**: A complete database seeder containing pre-configured Indian transportation data (10 drivers, 10 vehicles, 12 passengers, 25 trips, 8 routes) with 16 performance-tuned indexes.

### Overall Architecture
The application uses a monolithic MVC-like architecture split into a static frontend client and a stateless RESTful backend:

```
                  ┌────────────────────────────────────────────────────────┐
                  │              Frontend (HTML5 / CSS3 / JS)              │
                  │   - app.js (Dashboard Client)                          │
                  │   - playground.html (Raw Mongo Terminal Interface)     │
                  │   - tms.html (Offline LocalStorage Mock Client)        │
                  └──────────────────────────┬─────────────────────────────┘
                                             │ HTTP REST Requests &
                                             │ SSE Event Stream
                                             ▼
                  ┌────────────────────────────────────────────────────────┐
                  │                 Backend (Node.js / Express)            │
                  │   - server.js (Server Bootstrapper & SSE Dispatcher)   │
                  │   - routes/ (Modular Router Handlers)                  │
                  │   - middleware/auth.js (JWT Token Filter)              │
                  └──────────────────────────┬─────────────────────────────┘
                                             │
                       ┌─────────────────────┴─────────────────────┐
                       │ Mongoose ODM Schema      Native Driver    │
                       ▼ (Users, Bookings)        ▼ (Trips, Routes)│
                  ┌────────────────────────────────────────────────────────┐
                  │                  Database (MongoDB)                    │
                  │   - users (collection for login & auth)                │
                  │   - bookings (collection for pending/active requests)  │
                  │   - drivers, vehicles, passengers, trips, routes       │
                  └────────────────────────────────────────────────────────┘
```

---

## 2. Tech Stack

- **Frontend Core**: HTML5 and Vanilla Javascript (ES6). No complex single-page-app frameworks are used, making the UI load instantly.
- **Styling**: Custom CSS3 variables (`:root` tokens) supporting color palettes, responsive grid layouts, card hover micro-animations, and a sleek dark mode for the playground.
- **Backend Core**: [Node.js](https://nodejs.org/) with [Express.js](https://expressjs.com/) framework.
- **Database**: [MongoDB](https://www.mongodb.com/) (supports local Community Server or cloud-hosted MongoDB Atlas).
- **Authentication**: Stateful JSON Web Token (JWT) authorization using `jsonwebtoken`. Password safety is maintained by hashing credentials with `bcryptjs`.
- **Database Drivers**:
  - **Mongoose ODM**: Handles database schemas and validation constraints for standard transactional entities like `User` and `Booking`.
  - **MongoDB Native Driver (`mongodb`)**: Leveraged for writing high-performance aggregation pipelines and executing query playground requests directly without Schema serialization overhead.
- **Development Tooling**: `nodemon` for hot-reloads during feature development.

---

## 3. Folder Structure

The repository is structured logically to separate database concerns, routing handlers, middleware logic, and client-side files:

- [config/](file:///c:/Users/deepa/Desktop/anticp/config): Configuration modules.
  - [db.js](file:///c:/Users/deepa/Desktop/anticp/config/db.js): Database connector; exposes Mongoose and native `getDB()` helper.
- [data/](file:///c:/Users/deepa/Desktop/anticp/data): Database seed scripts.
  - [seed.js](file:///c:/Users/deepa/Desktop/anticp/data/seed.js): Database seeder script; populates collections and builds 16+ indexes.
- [middleware/](file:///c:/Users/deepa/Desktop/anticp/middleware): Express middleware components.
  - [auth.js](file:///c:/Users/deepa/Desktop/anticp/middleware/auth.js): JWT protector and admin validation filter.
- [models/](file:///c:/Users/deepa/Desktop/anticp/models): Mongoose schemas defining data models.
  - [Booking.js](file:///c:/Users/deepa/Desktop/anticp/models/Booking.js): Customer ride requests (auto-calculates fare pre-validation).
  - [Driver.js](file:///c:/Users/deepa/Desktop/anticp/models/Driver.js): Mongoose driver schema mirroring Compass structures.
  - [User.js](file:///c:/Users/deepa/Desktop/anticp/models/User.js): Login system credentials with bcrypt hashing hooks.
  - [Vehicle.js](file:///c:/Users/deepa/Desktop/anticp/models/Vehicle.js): Fleet vehicle details.
- [public/](file:///c:/Users/deepa/Desktop/anticp/public): Client-side static assets served by Express.
  - [index.html](file:///c:/Users/deepa/Desktop/anticp/public/index.html): Main web UI containing Admin & Passenger dashboards.
  - [app.js](file:///c:/Users/deepa/Desktop/anticp/public/app.js): Frontend client state manager, AJAX wrapper, and SSE connector.
  - [playground.html](file:///c:/Users/deepa/Desktop/anticp/public/playground.html): Terminal screen for MongoDB Query Playground.
  - [register.html](file:///c:/Users/deepa/Desktop/anticp/public/register.html): Signup page for new passengers.
  - [tms.html](file:///c:/Users/deepa/Desktop/anticp/public/tms.html): Standalone mock implementation utilizing browser localStorage.
- [routes/](file:///c:/Users/deepa/Desktop/anticp/routes): Express REST controllers.
  - [admin.js](file:///c:/Users/deepa/Desktop/anticp/routes/admin.js): Booking approvals, dispatch, and driver/vehicle administration.
  - [analytics.js](file:///c:/Users/deepa/Desktop/anticp/routes/analytics.js): Aggregation endpoints for dashboard charts.
  - [auth.js](file:///c:/Users/deepa/Desktop/anticp/routes/auth.js): User registration & login handlers.
  - [booking.js](file:///c:/Users/deepa/Desktop/anticp/routes/booking.js): Passenger booking actions (JWT-protected).
  - [bookings.js](file:///c:/Users/deepa/Desktop/anticp/routes/bookings.js): Bookings controller with legacy support.
  - [drivers.js](file:///c:/Users/deepa/Desktop/anticp/routes/drivers.js): Driver CRUD routing.
  - [execute.js](file:///c:/Users/deepa/Desktop/anticp/routes/execute.js): Backend parser for the query playground.
  - [passenger.js](file:///c:/Users/deepa/Desktop/anticp/routes/passenger.js): Passenger dashboard services.
  - [passengers.js](file:///c:/Users/deepa/Desktop/anticp/routes/passengers.js): Passenger accounts admin router.
  - [queries.js](file:///c:/Users/deepa/Desktop/anticp/routes/queries.js): Compilation of 36 required MongoDB query handlers.
  - [routesList.js](file:///c:/Users/deepa/Desktop/anticp/routes/routesList.js): Physical transit routes collection routing.
  - [seed.js](file:///c:/Users/deepa/Desktop/anticp/routes/seed.js): Trigger seeder endpoint.
  - [stats.js](file:///c:/Users/deepa/Desktop/anticp/routes/stats.js): High-level statistics calculations.
  - [trips.js](file:///c:/Users/deepa/Desktop/anticp/routes/trips.js): Raw trips collection router.
  - [users.js](file:///c:/Users/deepa/Desktop/anticp/routes/users.js): Users collection query handler.
- Root files:
  - [server.js](file:///c:/Users/deepa/Desktop/anticp/server.js): Entrypoint bootstrapping HTTP and Server-Sent Events.
  - [package.json](file:///c:/Users/deepa/Desktop/anticp/package.json): Package manifest and build scripts.
  - [.env](file:///c:/Users/deepa/Desktop/anticp/.env): Secret keys & ports.

---

## 4. Application Flow

Understanding how data travels through the system is key to debugging and development. Below is a breakdown of the key operational paths.

### 4.1 Ride Request & Dispatch Flow (SSE Live-Sync)

1. **Ride Submission**: A logged-in Passenger inputs pickup, dropoff, distance, and vehicle type in the UI. The client issues a `POST` request to `/api/passenger/request` with the JWT in the header.
2. **Database Insert**: The server validates the payload, calculates `estimatedFare` (`distance * 10`), creates a `Booking` document with a `pending` status, and saves it in MongoDB.
3. **Change Stream Trigger**: Because the server opened a change stream watch (`connection.collection('bookings').watch()`), MongoDB immediately broadcasts the insert event.
4. **Live Feed Dispatch**: The server captures this change stream event and pipes it through the HTTP Event stream (`/api/live`) using Server-Sent Events (SSE). The Admin dashboard receives this notification and instantly updates the tables without requiring a manual page refresh.
5. **Admin Approval**: The Administrator selects an active driver from a dropdown menu and clicks "Approve". This submits a `PATCH` request to `/api/admin/bookings/:id/approve` containing the assigned driver's unique ID.
6. **Notification Log**: The backend updates the booking status to `approved`, assigns the driver's phone/name, updates the database, and prints a success notification in the server console:
   `📱 Driver notified: Rajesh Kumar 9876543210 → Passenger: Priya Sharma`.

---

### 4.2 Authentication Flow (JWT)

1. **Static Admin Lookup**: If the submitted mobile matches `ADMIN_MOBILE` and the password matches `ADMIN_PASSWORD` in the env, the backend bypasses the database and returns a signed token with the administrative payload: `{ id: 'admin', role: 'admin' }`.
2. **Passenger Lookup**: If they don't match, the backend queries the `users` collection. It verifies the hashed password using Mongoose Schema methods (`user.matchPassword(password)` via `bcryptjs`).
3. **Token Generation**: Upon verification, a JWT is signed with `JWT_SECRET` and set to expire in 30 days.
4. **Client Session Persistence**: The frontend extracts this token and stores it in `localStorage` under `tms_token`. It is appended in the `Authorization: Bearer <token>` header of every subsequent API request. If any API returns an HTTP `401 Unauthorized` code, the client-side app immediately calls `logout()`, flushing the session store.

---

## 5. Environment Setup

To run this project locally, ensure your machine has the following tools installed:

- **Node.js**: `v18.x` or higher (tested on `v20.x`). Verify with `node -v`.
- **Package Manager**: `npm` (usually bundled with Node.js). Verify with `npm -v`.
- **Database**:
  - *Local Option*: MongoDB Community Server (v6.0 or higher) running on default port `27017`.
  - *Cloud Option*: A MongoDB Atlas cluster (a free tier M0 instance is sufficient). Ensure your client IP is allowed in the Network Access dashboard.

---

## 6. Installation Steps

Open your terminal (PowerShell, CMD, or Bash) and execute the commands in the following order:

```powershell
# 1. Clone the project and navigate to its root directory
cd c:\Users\deepa\Desktop\anticp

# 2. Install all Node.js runtime and development dependencies
npm install

# 3. Create your local environment configuration file
copy .env.example .env     # On Windows Command Prompt
# OR
cp .env.example .env       # On Linux/MacOS or Git Bash

# 4. Open the .env file in an editor and modify the MONGO_URI string if necessary

# 5. Populate the database with default drivers, routes, and trips
npm run seed
```

---

## 7. Environment Variables

The application relies on a `.env` file at the root level. Below are the key configuration variables:

| Variable Name | Purpose | Sample Value | Mandatory? |
| :--- | :--- | :--- | :--- |
| `MONGO_URI` | Address of the MongoDB database instance. | `mongodb://localhost:27017/TransportDB` | **Yes** |
| `JWT_SECRET` | Secret key used to encrypt and sign JWT cookies. | `super_secret_transport_hash_key` | **Yes** |
| `PORT` | The port the Node.js server listens on. | `5000` | No (defaults to 5000) |
| `ADMIN_MOBILE` | Administrative login mobile number. | `9999999999` | **Yes** (stateless login) |
| `ADMIN_PASSWORD`| Administrative login password. | `admin123` | **Yes** |
| `NODE_ENV` | Running mode environment toggle. | `development` | No |

### Sample `.env` Configuration File:
```env
MONGO_URI=mongodb://localhost:27017/TransportDB
JWT_SECRET=transport_secret_key_2026
PORT=5000
ADMIN_MOBILE=9999999999
ADMIN_PASSWORD=admin123
NODE_ENV=development
```

---

## 8. Database Setup

### 8.1 Setup and Seeding
This project does not use structured SQL-like relational migrations. Schemas are defined in Express JS using Mongoose. To create the tables (collections) and populate them, run:
```bash
npm run seed
```

This runs the script [data/seed.js](file:///c:/Users/deepa/Desktop/anticp/data/seed.js), which connects using `MongoClient`, drops old collections (`drivers`, `vehicles`, `passengers`, `routes`, `trips`), inserts sample records, and constructs the optimized indexes.

### 8.2 Understanding the MongoDB Indexes Created
To optimize read queries (avoiding expensive full collection scans), the seeder automatically builds 16 indexes:

- **Single Field Indexes**:
  - `driver_id` (Unique index on drivers for fast lookup).
  - `status` (Speeds up finding active/inactive drivers).
  - `earnings` (Descending index to fetch top earners efficiently).
- **Embedded Document Indexes**:
  - `"contact.address.city"` (Speeds up geographical queries on driver addresses).
- **Compound Indexes**:
  - `{ status: 1, experience_years: -1 }` (Speeds up finding active drivers ordered by experience).
  - `{ fare: -1, distance_km: -1 }` (Speeds up trip ranking queries).
- **Multikey Indexes (Array fields)**:
  - `ratings` (Index on ratings array values).
  - `languages` (Index on drivers' spoken languages array).
  - `payment_methods` (Index on passenger wallet methods).

---

## 9. How To Run The Project

### Development Mode
Runs the application using `nodemon`, which listens for backend file edits and restarts the server automatically:
```bash
npm run dev
```

### Production Mode
Launches the server directly using standard Node.js:
```bash
npm start
```

---

## 10. Verification

After launching the server, verify the deployment is working correctly:

1. **Dashboard Home**: Open `http://localhost:5000` in your web browser.
2. **Access Admin Panel**: Log in using the default credentials:
   - **Mobile**: `9999999999`
   - **Password**: `admin123`
3. **Verify API Integrity**: Check the system health endpoint:
   - URL: `http://localhost:5000/api/health`
   - Expected Output:
     ```json
     {
       "status": "ok",
       "database": "connected",
       "dbName": "TransportDB",
       "timestamp": "2026-07-05T08:30:00.000Z"
     }
     ```
4. **Run MongoDB Playground**: Visit `http://localhost:5000/playground.html` to run queries directly from your browser.
5. **Offline Mock Mode**: Visit `http://localhost:5000/tms.html` to test the frontend offline with mock data.

---

## 11. Common Errors & Troubleshooting

### 11.1 "❌ MongoDB Connection Error: connect ECONNREFUSED"
- **Cause**: The server is trying to connect to a local MongoDB instance, but the service is stopped or not installed.
- **Fix**: Open Windows Services (run `services.msc`), locate `MongoDB Server`, and click **Start**. Alternatively, if you're using MongoDB Atlas, verify your connection string in `.env` is correct.

### 11.2 "❌ Not authorized, token failed" or instant logouts
- **Cause**: The JWT secret key inside `.env` was changed while client cookies remained active, or the token expired.
- **Fix**: Log out manually to clear local storage, or clear your browser cache/storage and log in again.

### 11.3 "Port 5000 is already in use"
- **Cause**: Another process is running on port 5000.
- **Fix**: Change the `PORT` variable inside `.env` (e.g., `PORT=5001`) and restart the server.

### 11.4 Seed script throws "Dropped collection error: NamespaceNotFound"
- **Cause**: The seeder is trying to drop collections that don't exist yet (first-time setup).
- **Fix**: Safe to ignore. The seeder catches this error and proceeds to create the collections.

---

## 12. API Documentation

Here is a list of the core backend endpoints:

### Authentication
- `POST /api/auth/register`: Register passenger account.
- `POST /api/auth/login`: Authenticate admin or passenger. Returns signed JWT.

### Passenger Operations (JWT Token Required)
- `POST /api/passenger/request`: Submit ride request. Calculates fare.
- `GET /api/passenger/bookings`: Fetch all bookings for logged-in user.
- `GET /api/passenger/profile`: Retrieve passenger profile details.

### Administrative Operations (Admin JWT Token Required)
- `GET /api/admin/stats`: Get dashboard card stats counts.
- `GET /api/admin/requests`: List all passenger ride requests.
- `PATCH /api/admin/bookings/:id/approve`: Assign driver/vehicle and approve ride.
- `PATCH /api/admin/bookings/:id/reject`: Mark booking as rejected.
- `POST /api/admin/drivers`: Register driver in `drivers` and `users` collections.
- `DELETE /api/admin/drivers/:id`: Delete driver.
- `GET /api/admin/passengers`: List all passengers.
- `DELETE /api/admin/passengers/:id`: Delete passenger.
- `POST /api/admin/vehicles`: Add vehicle.
- `DELETE /api/admin/vehicles/:id`: Delete vehicle.

### Query & Seeding Endpoints
- `GET /api/queries/demo`: Runs all 36 demo queries and returns output.
- `GET /api/queries/indexes`: Retrieves a list of active database indexes.
- `POST /api/seed`: Re-seeds the database from the web panel.
- `POST /api/execute`: Parses and runs raw query strings from the Playground console.

---

## 13. Developer Guide

Follow these steps to customize the codebase:

### How to Add a Database Collection
1. Create a model file under `models/` (e.g., `models/Payment.js`).
2. Define the schema using `mongoose.Schema`.
3. Export the model:
   ```javascript
   module.exports = mongoose.model('Payment', paymentSchema, 'payments');
   ```

### How to Implement a New API Route
1. Create a route file under `routes/` (e.g., `routes/payments.js`).
2. Initialize Express router:
   ```javascript
   const router = require('express').Router();
   const Payment = require('../models/Payment');

   router.get('/', async (req, res) => {
     const data = await Payment.find();
     res.json(data);
   });

   module.exports = router;
   ```
3. Register the new router in `server.js`:
   ```javascript
   app.use('/api/payments', require('./routes/payments'));
   ```

### How to Add a New Page to the Web Interface
1. Add a menu button to `index.html` within `<div class="nlinks">`:
   ```html
   <button class="nl" id="nav-payments" onclick="adminNav('payments')">💳 Payments</button>
   ```
2. Create a content view container in the app screen:
   ```html
   <div id="pg-payments" class="pw hidden">
       <!-- Page layout here -->
   </div>
   ```
3. Update `adminNav()` and register a data loader inside the `loaders` map in `public/app.js`:
   ```javascript
   const loaders = {
       dashboard: loadDashboard,
       passengers: loadPassengers,
       drivers: loadDrivers,
       vehicles: loadVehicles,
       payments: loadPayments // New loader function
   };
   ```

### Coding Conventions
- **Asynchronous Code**: Always use `async/await` syntax instead of callbacks or raw promise chaining for better readability.
- **REST Status Codes**:
  - `200 OK` for successful read requests.
  - `201 Created` for successful creations.
  - `400 Bad Request` for validation failures.
  - `401 Unauthorized` for missing/invalid JWT tokens.
  - `403 Forbidden` for role mismatch.
  - `404 Not Found` for missing resources.
  - `500 Server Error` for database or connection failures.

---

## 14. Project Complexity Assessment

- **Level**: Intermediate
- **Prerequisites**:
  - Basic Javascript DOM manipulation and Event Loops.
  - Understanding of HTTP REST API structures and JWT authentication.
  - Basic MongoDB query shell operators.
- **Concepts to Learn First**:
  1. **MongoDB Aggregation Pipelines**: Learn how `$match`, `$group`, and `$lookup` stages form query pipelines.
  2. **Server-Sent Events (SSE)**: Understand standard uni-directional streaming protocols from servers to clients.
  3. **MongoDB Change Streams**: Learn how real-time databases push event notices when database records undergo modifications.

Happy coding! Let your onboarding mentor know if you need help with any particular part of the system.
