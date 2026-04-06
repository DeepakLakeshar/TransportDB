# Transport Management System
## UCS677 — Data Engineering Project Report

**Student Name:** ___________________  
**Roll Number:** ___________________  
**Course:** UCS677 — Data Engineering  
**Instructor:** Dr. Mandeep Kaur  
**Submission Date:** April 2026  

---

## 1. Project Title

**Transport Management System using MongoDB**  
A NoSQL database application demonstrating real-world data engineering concepts using MongoDB, Node.js, and a live web dashboard.

---

## 2. Abstract

This project implements a **Transport Management System** inspired by ride-hailing platforms like Ola and Uber. It uses **MongoDB** (a document-oriented NoSQL database) as the primary database and demonstrates core data engineering concepts including CRUD operations, complex query operators, indexing strategies, aggregation pipelines, and embedded document modeling. The system manages five interconnected collections: Drivers, Vehicles, Passengers, Trips, and Routes — all with realistic Indian transport data.

---

## 3. Introduction

### 3.1 Why MongoDB?

Traditional relational databases use rigid table schemas. MongoDB's flexible document model is ideal for transport data because:
- A driver document may have a variable number of ratings, trips, and languages
- Trip documents contain embedded sub-documents (pickup, dropoff, payment, rating)
- Arrays of waypoints are naturally stored without join tables

### 3.2 System Architecture

```
Frontend (HTML/CSS/JS Dashboard)
         ↕ REST API
Backend (Node.js + Express.js)
         ↕ MongoDB Driver
Database (MongoDB – TransportDB)
    ├── drivers      (10 documents)
    ├── vehicles     (10 documents)  
    ├── passengers   (12 documents)
    ├── trips        (25 documents)
    └── routes       (8 documents)
```

---

## 4. Database Design

### 4.1 Collections Overview

| Collection  | Documents | Key Features |
|-------------|-----------|--------------|
| drivers     | 10        | Embedded contact/address, ratings array, languages array |
| vehicles    | 10        | Embedded maintenance & insurance docs, features array |
| passengers  | 12        | Embedded location, payment_methods array, ratings_given array |
| trips       | 25        | Embedded pickup/dropoff/payment/rating, waypoints array |
| routes      | 8         | stops array (embedded docs), peak_hours array |

### 4.2 Sample Document Structures

**Driver Document:**
```json
{
  "driver_id": "DRV001",
  "name": "Rajesh Kumar",
  "age": 35,
  "license_number": "PB-0120-987654",
  "contact": {
    "phone": "9876543210",
    "email": "rajesh.kumar@transport.com",
    "address": {
      "street": "House 45, Sector 22",
      "city": "Chandigarh",
      "state": "Punjab",
      "pincode": "160022"
    }
  },
  "vehicle_id": "VH001",
  "ratings": [4.5, 4.8, 4.2, 5.0, 4.7, 4.9, 4.6],
  "status": "active",
  "joining_date": "2020-01-15T00:00:00Z",
  "total_trips": 1250,
  "earnings": 185000,
  "languages": ["Hindi", "Punjabi", "English"],
  "experience_years": 6,
  "verified": true
}
```

**Trip Document (with Embedded Docs + Arrays):**
```json
{
  "trip_id": "TRP001",
  "driver_id": "DRV001",
  "passenger_id": "PSG001",
  "vehicle_id": "VH001",
  "pickup": {
    "location": "Sector 17, Chandigarh",
    "coordinates": { "lat": 30.7333, "lng": 76.7794 },
    "timestamp": "2024-01-15T08:30:00Z"
  },
  "dropoff": {
    "location": "Sector 43, Chandigarh",
    "coordinates": { "lat": 30.7046, "lng": 76.8018 },
    "timestamp": "2024-01-15T09:05:00Z"
  },
  "distance_km": 14,
  "fare": 180,
  "status": "completed",
  "payment": { "method": "UPI", "amount": 180, "status": "success" },
  "rating": { "driver_rating": 5, "passenger_rating": 4 },
  "waypoints": [
    { "location": "Sector 22", "coordinates": { "lat": 30.7250, "lng": 76.7800 } },
    { "location": "Sector 34", "coordinates": { "lat": 30.7150, "lng": 76.7900 } }
  ]
}
```

---

## 5. MongoDB Queries — Detailed Reference

### 5.1 Database Setup Commands

```javascript
// Create and use database
use TransportDB

// Show all databases
show dbs

// Show all collections
show collections

// Drop a collection
db.drivers.drop()
```

### 5.2 CREATE Operations (insertOne / insertMany)

```javascript
// insertOne — Add a single driver
db.drivers.insertOne({
  driver_id: "DRV011",
  name: "Test Driver",
  age: 30,
  status: "active",
  languages: ["Hindi", "English"]
})

// insertMany — Add multiple passengers
db.passengers.insertMany([
  { passenger_id: "PSG013", name: "Alice", age: 25, membership: "silver" },
  { passenger_id: "PSG014", name: "Bob",   age: 32, membership: "gold" }
])
```

### 5.3 READ Operations (find / findOne)

```javascript
// Find all documents
db.drivers.find({})

// Find with filter
db.drivers.find({ status: "active" })

// Find one document
db.drivers.findOne({ driver_id: "DRV001" })

// Projection (select specific fields)
db.drivers.find({}, { name: 1, earnings: 1, _id: 0 })
```

### 5.4 Comparison Query Operators

```javascript
// $eq — Equality
db.drivers.find({ status: { $eq: "active" } })

// $gt — Greater than (trips > 1000)
db.drivers.find({ total_trips: { $gt: 1000 } })

// $gte — Greater than or equal
db.drivers.find({ experience_years: { $gte: 5 } })

// $lt — Less than (fare < 200)
db.trips.find({ fare: { $lt: 200 } })

// $lte — Less than or equal
db.vehicles.find({ kilometers_driven: { $lte: 45000 } })

// $ne — Not equal
db.trips.find({ status: { $ne: "cancelled" } })

// $in — Match any value in array
db.drivers.find({ "contact.address.city": { $in: ["Chandigarh", "Delhi", "Mumbai"] } })

// $nin — Match none of the values
db.vehicles.find({ fuel_type: { $nin: ["CNG", "Electric"] } })

// Range query — fare between 150 and 400
db.trips.find({ fare: { $gte: 150, $lte: 400 } })
```

### 5.5 Logical Query Operators

```javascript
// $and — Both conditions must be true
db.drivers.find({
  $and: [
    { status: "active" },
    { experience_years: { $gt: 5 } }
  ]
})

// $or — Either condition must be true
db.trips.find({
  $or: [
    { status: "completed" },
    { status: "ongoing" }
  ]
})

// $not — Negate a condition
db.drivers.find({ verified: { $not: { $eq: false } } })

// $nor — Neither condition
db.vehicles.find({
  $nor: [
    { status: "active" },
    { status: "maintenance" }
  ]
})
```

### 5.6 Element Query Operators

```javascript
// $exists — Field must exist
db.trips.find({ waypoints: { $exists: true } })

// $exists: false — Field must NOT exist
db.trips.find({ notes: { $exists: false } })

// $type — Field must match BSON type
db.drivers.find({ earnings: { $type: "number" } })
db.drivers.find({ name: { $type: "string" } })
db.drivers.find({ joining_date: { $type: "date" } })
```

### 5.7 Array Query Operators

```javascript
// $all — Array must contain all specified values
db.drivers.find({ languages: { $all: ["Hindi", "English"] } })

// $elemMatch — At least one array element meets all criteria
db.drivers.find({ ratings: { $elemMatch: { $gte: 4.8 } } })

// Find trips where waypoints have coordinates with lat > 28
db.trips.find({
  waypoints: { $elemMatch: { "coordinates.lat": { $gt: 28 } } }
})

// $size — Array has exactly this many elements
db.drivers.find({ languages: { $size: 2 } })

// Query array element by index (zero-based)
db.trips.find({ "waypoints.0.location": { $exists: true } })

// Direct array match (exact order)
db.drivers.find({ languages: ["Hindi", "Punjabi", "English"] })
```

### 5.8 Nested/Embedded Document Queries

```javascript
// Dot notation to query nested field
db.drivers.find({ "contact.address.city": "Chandigarh" })
db.drivers.find({ "contact.address.state": "Punjab" })

// Query field in nested trip objects
db.trips.find({ "payment.method": "UPI" })
db.trips.find({ "payment.status": "success" })
db.trips.find({ "rating.driver_rating": { $gte: 4 } })

// Query using coordinates in embedded doc
db.trips.find({ "pickup.coordinates.lat": { $gt: 28 } })

// Query embedded doc in array (dot notation)
db.vehicles.find({ "maintenance.service_center": "Maruti Authorized" })

// Multiple conditions on same embedded document
db.trips.find({
  "payment.method": "UPI",
  "payment.status": "success",
  fare: { $lt: 300 }
})
```

### 5.9 UPDATE Operators

```javascript
// $set — Set or update field value
db.drivers.updateOne(
  { driver_id: "DRV001" },
  { $set: { status: "inactive" } }
)

// $inc — Increment field
db.drivers.updateOne(
  { driver_id: "DRV001" },
  { $inc: { total_trips: 1, earnings: 250 } }
)

// Decrease by using negative value
db.drivers.updateOne(
  { driver_id: "DRV001" },
  { $inc: { earnings: -5000 } }
)

// $mul — Multiply field
db.drivers.updateOne(
  { driver_id: "DRV002" },
  { $mul: { earnings: 1.1 } }  // 10% bonus
)

// $min — Update only if new value is less than current
db.drivers.updateOne(
  { driver_id: "DRV005" },
  { $min: { earnings: 100000 } }
)

// $max — Update only if new value is greater than current
db.drivers.updateOne(
  { driver_id: "DRV010" },
  { $max: { earnings: 500000 } }
)

// $rename — Rename a field
db.drivers.updateOne(
  { driver_id: "DRV008" },
  { $rename: { "old_earnings": "total_earnings_history" } }
)

// $unset — Remove a field entirely
db.drivers.updateOne(
  { driver_id: "DRV008" },
  { $unset: { total_earnings_history: "" } }
)

// $currentDate — Set field to current date
db.vehicles.updateOne(
  { vehicle_id: "VH001" },
  { $currentDate: { lastUpdated: true } }
)

// updateMany — Update all matching docs
db.drivers.updateMany(
  { status: "active" },
  { $mul: { earnings: 1.05 } }  // 5% hike for all active
)

// replaceOne — Replace entire document
db.drivers.replaceOne(
  { driver_id: "DRV011" },
  { driver_id: "DRV011", name: "New Driver", status: "active" }
)
```

### 5.10 Array UPDATE Operators

```javascript
// $push — Append single value to array
db.drivers.updateOne(
  { driver_id: "DRV001" },
  { $push: { ratings: 4.9 } }
)

// $push with $each — Append multiple values
db.drivers.updateOne(
  { driver_id: "DRV003" },
  { $push: { ratings: { $each: [4.5, 4.7, 4.8] } } }
)

// $push with $each, $sort, $slice — Add, sort, keep last 5
db.drivers.updateOne(
  { driver_id: "DRV007" },
  { $push: { ratings: { $each: [4.6, 4.4], $sort: 1, $slice: -5 } } }
)

// $push with $position — Insert at specific index
db.drivers.updateOne(
  { driver_id: "DRV009" },
  { $push: { ratings: { $each: [5.0], $position: 0 } } }
)

// $addToSet — Add only if not already present (no duplicates)
db.drivers.updateOne(
  { driver_id: "DRV001" },
  { $addToSet: { languages: "Urdu" } }
)

// $addToSet with $each — Add multiple unique values
db.drivers.updateOne(
  { driver_id: "DRV001" },
  { $addToSet: { languages: { $each: ["French", "German"] } } }
)

// $pull — Remove specific value from array
db.drivers.updateOne(
  { driver_id: "DRV006" },
  { $pull: { ratings: 3.5 } }
)

// $pull with condition
db.passengers.updateMany(
  {},
  { $pull: { ratings_given: { $lt: 3 } } }
)

// $pullAll — Remove all listed values
db.drivers.updateOne(
  { driver_id: "DRV004" },
  { $pullAll: { languages: ["French", "German"] } }
)

// $pop: 1 — Remove last element
db.drivers.updateOne(
  { driver_id: "DRV004" },
  { $pop: { ratings: 1 } }
)

// $pop: -1 — Remove first element
db.drivers.updateOne(
  { driver_id: "DRV004" },
  { $pop: { ratings: -1 } }
)
```

### 5.11 DELETE Operations

```javascript
// deleteOne — Delete single document
db.drivers.deleteOne({ driver_id: "DRV011" })

// deleteMany — Delete multiple documents
db.trips.deleteMany({ status: "cancelled" })

// deleteMany with condition
db.vehicles.deleteMany({ kilometers_driven: { $gt: 100000 } })

// Delete all documents in a collection
db.trips.deleteMany({})
```

### 5.12 Aggregation Pipeline

```javascript
// Total revenue per driver
db.trips.aggregate([
  { $match: { status: "completed" } },
  { $group: {
      _id: "$driver_id",
      totalRevenue: { $sum: "$fare" },
      tripCount: { $sum: 1 },
      avgFare: { $avg: "$fare" }
  }},
  { $sort: { totalRevenue: -1 } }
])

// Driver count by city
db.drivers.aggregate([
  { $group: { _id: "$contact.address.city", count: { $sum: 1 } } },
  { $sort: { count: -1 } }
])

// $lookup — Join trips with drivers
db.trips.aggregate([
  { $match: { status: "completed" } },
  { $lookup: {
      from: "drivers",
      localField: "driver_id",
      foreignField: "driver_id",
      as: "driverInfo"
  }},
  { $unwind: "$driverInfo" },
  { $project: {
      trip_id: 1, fare: 1, status: 1,
      "driverInfo.name": 1,
      _id: 0
  }},
  { $limit: 5 }
])

// Revenue by payment method
db.trips.aggregate([
  { $match: { status: "completed" } },
  { $group: {
      _id: "$payment.method",
      total: { $sum: "$fare" },
      count: { $sum: 1 }
  }},
  { $sort: { total: -1 } }
])
```

---

## 6. Indexing

### 6.1 Types of Indexes Created

```javascript
// ── Single Field Indexes ────────────────────────────────────────
db.drivers.createIndex({ driver_id: 1 }, { name: "idx_driver_id_asc", unique: true })
db.drivers.createIndex({ status: 1 },    { name: "idx_driver_status" })
db.drivers.createIndex({ earnings: -1 }, { name: "idx_driver_earnings_desc" })

// On embedded field (dot notation)
db.drivers.createIndex({ "contact.address.city": 1 }, { name: "idx_driver_city" })

// ── Compound Indexes ────────────────────────────────────────────
db.drivers.createIndex({ status: 1, experience_years: -1 }, { name: "idx_status_experience" })
db.trips.createIndex({ driver_id: 1, status: 1 },          { name: "idx_trip_driver_status" })
db.trips.createIndex({ fare: -1, distance_km: -1 },        { name: "idx_fare_distance" })

// ── Multikey Indexes (on array fields) ─────────────────────────
db.drivers.createIndex({ ratings: 1 },          { name: "idx_driver_ratings_multikey" })
db.drivers.createIndex({ languages: 1 },        { name: "idx_driver_languages_multikey" })
db.passengers.createIndex({ payment_methods: 1 },{ name: "idx_passenger_payment_multikey" })
db.vehicles.createIndex({ features: 1 },        { name: "idx_vehicle_features_multikey" })

// ── Utility Commands ────────────────────────────────────────────
// View all indexes on a collection
db.drivers.getIndexes()

// Drop a specific index
db.drivers.dropIndex("idx_driver_status")

// Drop multiple indexes
db.drivers.dropIndexes(["idx_driver_status", "idx_driver_earnings_desc"])

// Drop all indexes (except _id)
db.drivers.dropIndexes()

// Hide an index (without dropping)
db.drivers.hideIndex({ earnings: -1 })

// Unhide an index
db.drivers.unhideIndex({ earnings: -1 })

// Explain query (check if index is used)
db.drivers.find({ status: "active" }).explain("executionStats")
```

### 6.2 Why Indexes Matter — Explanation

| Without Index | With Index |
|--------------|-----------|
| MongoDB scans ALL documents (Collection Scan) | MongoDB uses B-tree to jump directly to results |
| O(n) time complexity | O(log n) time complexity |
| Slow for large datasets | Fast even with millions of documents |
| COLLSCAN in explain output | IXSCAN in explain output |

---

## 7. API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stats` | Dashboard statistics |
| GET | `/api/drivers` | All drivers |
| POST | `/api/drivers` | Add new driver |
| PUT | `/api/drivers/:id` | Update driver |
| DELETE | `/api/drivers/:id` | Delete driver |
| GET | `/api/vehicles` | All vehicles |
| GET | `/api/passengers` | All passengers |
| GET | `/api/trips` | All trips |
| GET | `/api/routes` | All routes |
| GET | `/api/analytics/revenue` | Revenue by route |
| GET | `/api/analytics/trips` | Trip status distribution |
| GET | `/api/analytics/drivers` | Top drivers |
| GET | `/api/analytics/payment` | Payment method stats |
| GET | `/api/analytics/vehicles` | Vehicle type analytics |
| GET | `/api/queries/demo` | Run all 36 query demos |
| GET | `/api/queries/indexes` | View all indexes |
| POST | `/api/seed` | Seed the database |

---

## 8. Syllabus Coverage

| Topic | Covered | Details |
|-------|---------|---------|
| Getting Started with MongoDB | ✅ | Database creation, collections, shell commands |
| CRUD Operations | ✅ | insertOne/Many, find/findOne, updateOne/Many, deleteOne/Many, replaceOne |
| Query Operators | ✅ | $eq, $gt, $lt, $gte, $lte, $ne, $in, $nin, $and, $or, $not, $nor, $exists, $type |
| Array Operators | ✅ | $all, $elemMatch, $size, $push, $pull, $pop, $addToSet, $pullAll, $each, $sort, $slice, $position |
| Update Operators | ✅ | $set, $inc, $mul, $rename, $unset, $min, $max, $currentDate |
| Nested Documents | ✅ | Embedded docs in drivers, trips, vehicles; dot notation queries |
| Collections | ✅ | 5 collections with varying schemas |
| Indexes | ✅ | Single field, Compound, Multikey, Unique; create/drop/hide |
| Aggregation Pipeline | ✅ | $match, $group, $sort, $project, $lookup, $unwind |

---

## 9. How to Run the Project

### Prerequisites
- MongoDB installed and running on `localhost:27017`
- Node.js v18+  
- npm

### Steps
```bash
# 1. Navigate to project directory
cd TransportDB

# 2. Install dependencies
npm install

# 3. Seed the database with sample data
node data/seed.js

# 4. Start the server
node server.js

# 5. Open dashboard in browser
# Visit: http://localhost:3000
```

### Using the Dashboard
1. Click **"⚡ Seed DB"** button (first time only)
2. View live statistics on the **Dashboard** tab
3. Browse data in the **Data** tab (Drivers, Vehicles, Trips, etc.)
4. Click **"▶ Run All Queries"** in the **Queries** tab to see all 36 MongoDB queries live
5. View all database indexes in the **Indexes** tab
6. Explore charts and aggregation results in **Analytics**

---

## 10. Conclusion

This project demonstrates a comprehensive implementation of MongoDB data engineering concepts. The Transport Management System models real-world data with:
- **5 collections** with rich, nested document structures
- **25+ trips**, **10 drivers**, **10 vehicles**, **12 passengers**, **8 routes**  
- **36 MongoDB query demonstrations** covering the full UCS677 syllabus
- **16+ indexes** including single-field, compound, and multikey types
- **Live web dashboard** with interactive CRUD, charts, and query explorer

The system shows how MongoDB's flexible schema solves problems that would require complex JOIN operations and rigid schema changes in relational databases.

---

*Project built for UCS677 — Data Engineering Lab | Dr. Mandeep Kaur*
