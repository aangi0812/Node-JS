import dotenv from "dotenv";
import mysql from "mysql2/promise";

dotenv.config();

export const sqlPool = mysql.createPool({
  host: process.env.SQL_HOST || "localhost",
  user: process.env.SQL_USER || "admin",
  password: process.env.SQL_PASSWORD || "Admin@123",
  database: process.env.SQL_DATABASE || "HRMS",
  port: Number(process.env.SQL_PORT || 3306),
});