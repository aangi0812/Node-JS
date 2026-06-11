import dotenv from "dotenv";
import { MongoClient } from "mongodb";

dotenv.config();

const uri = process.env.MONGO_URI;
const dbName = process.env.DB_NAME || "HRMS";

if (!uri) {
  throw new Error("MONGO_URI is not defined in .env");
}

const client = new MongoClient(uri);

let db;

export const connectDB = async () => {
  if (!db) {
    const result = await client.connect();
    db = result.db(dbName);
    console.log(`Connected to MongoDB Atlas database: ${dbName}`);
  }
  return db;
};

export const getDB = () => {
  if (!db) {
    throw new Error("Database has not been initialized. Call connectDB first.");
  }
  return db;
};
