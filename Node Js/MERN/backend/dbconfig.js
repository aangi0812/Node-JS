import { MongoClient } from "mongodb";

const url = "mongodb+srv://aangishahsoftvan_db_user:aangitest@cluster0.nhtgpep.mongodb.net/?appName=Cluster0";
const client = new MongoClient(url);
export const dbName = "To-Do-List";
export const collectionName = "tasks";

export const connection= async() =>{
    const result = await client.connect();
    const db = await result.db(dbName);
    console.log("Connected to MongoDB");
    return db;

}