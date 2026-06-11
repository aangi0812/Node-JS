import { MongoClient } from "mongodb";

const url = "mongodb+srv://aangishahsoftvan_db_user:aangitest@cluster0.nhtgpep.mongodb.net/?appName=Cluster0";
const databaseName = "school";
const collectionName = "student";
const client = new MongoClient(url);
client.connect().then(() => {   
    console.log("Connected to MongoDB Atlas");  
    // const db = client.db(databaseName);
    // const collection = db.collection(collectionName);
}).catch((error) => {
    console.error("Error connecting to MongoDB Atlas:", error);
});

async function getCollection() {
    const db = client.db(databaseName);
    const  collection = db.collection(collectionName);
    const cursor = await collection.find({}).toArray();
    console.log("data:::",cursor);
    
}
getCollection();

export default client;