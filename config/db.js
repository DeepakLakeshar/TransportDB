const { MongoClient } = require('mongodb');

const MONGODB_URI = 'mongodb://localhost:27017';
const DB_NAME = 'TransportDB';

let client;
let db;

async function connectDB() {
  try {
    client = new MongoClient(MONGODB_URI);
    await client.connect();
    db = client.db(DB_NAME);
    console.log(`✅ Connected to MongoDB — Database: ${DB_NAME}`);
    return db;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    throw error;
  }
}

function getDB() {
  if (!db) throw new Error('Database not initialized. Call connectDB() first.');
  return db;
}

async function closeDB() {
  if (client) {
    await client.close();
    console.log('🔌 MongoDB connection closed.');
  }
}

module.exports = { connectDB, getDB, closeDB };
