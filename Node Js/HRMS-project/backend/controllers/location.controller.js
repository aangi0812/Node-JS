import { getDB } from "../config/db.js";
import { LOCATION_COLLECTION } from "../models/location.model.js";
import { ObjectId } from "mongodb";

export const insertLocation = async (req, res) => {
  try {
    const db = getDB();
    const locationData = {
      name: req.body.name,
      address: req.body.address,
      createdAt: new Date(),
    };

    const result = await db.collection(LOCATION_COLLECTION).insertOne(locationData);
    res.status(201).json({ id: result.insertedId, ...locationData });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getLocations = async (req, res) => {
    try {   
        const db = getDB();
        const locations = await db.collection(LOCATION_COLLECTION).find({}).toArray();
        res.json(locations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateLocation = async (req, res) => {
    try {
        const db = getDB();
        const locationId = req.params.id;

        if (!ObjectId.isValid(locationId)) {
            return res.status(400).json({ message: "Invalid location id parameter." });
        }

        const updateData = {
            name: req.body.name,
            address: req.body.address,
            updatedAt: new Date(),
        };

        const result = await db.collection(LOCATION_COLLECTION).findOneAndUpdate(
            { _id: new ObjectId(locationId) },
            { $set: updateData },
            { returnDocument: "after" }
        );

        if (!result.value) {
            return res.status(404).json({ message: "Location not found." });
        }

        res.json(result.value);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteLocation = async (req, res) => {
    try {
        const db = getDB();
        const locationId = req.params.id;

        if (!ObjectId.isValid(locationId)) {
            return res.status(400).json({ message: "Invalid location id parameter." });
        }

        const result = await db.collection(LOCATION_COLLECTION).deleteOne({ _id: new ObjectId(locationId) });

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: "Location not found." });
        }

        res.json({ message: "Location deleted successfully." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
