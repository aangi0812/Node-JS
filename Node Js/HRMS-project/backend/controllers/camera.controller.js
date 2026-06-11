import { getDB } from "../config/db.js";
import { ObjectId } from "mongodb";
import { CAMERA_COLLECTION } from "../models/camera.model.js";

export const insertCamera = async (req, res) => {
    try {
        const db = getDB();
        const locationId = req.body.locationId;

        if (!ObjectId.isValid(locationId)) {
            return res.status(400).json({ message: "Invalid location id in request body." });
        }

        const CameraData = {
            name: req.body.name,
            ipAddress: req.body.ipAddress,
            createdAt: new Date(),
            locationId: new ObjectId(locationId),
            type: 'IP',

        };

        const result = await db.collection(CAMERA_COLLECTION).insertOne(CameraData);
        res.status(201).json({ id: result.insertedId, ...CameraData });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getCameras = async (req, res) => {
    try {
        const db = getDB();
        const cameras = await db.collection(CAMERA_COLLECTION).find({}).toArray();
        res.json(cameras);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateCamera = async (req, res) => {
    try {
        const db = getDB();
        const cameraId = req.params.id;
        const locationId = req.body.locationId;

        if (!ObjectId.isValid(cameraId)) {
            return res.status(400).json({ message: "Invalid camera id parameter." });
        }

        if (!ObjectId.isValid(locationId)) {
            return res.status(400).json({ message: "Invalid location id in request body." });
        }

        const updateData = {
            name: req.body.name,
            ipAddress: req.body.ipAddress,
            createdAt: new Date(),
            locationId: new ObjectId(locationId),
            type: 'IP',
        };

        const result = await db.collection(CAMERA_COLLECTION).findOneAndUpdate(
            { _id: new ObjectId(cameraId) },
            { $set: updateData },
            { returnDocument: "after" }
        );

        if (!result.value) {
            return res.status(404).json({ message: "Camera not found." });
        }

        res.json(result.value);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteCamera = async (req, res) => {
    try {
        const db = getDB();
        const cameraId = req.params.id;

        if (!ObjectId.isValid(cameraId)) {
            return res.status(400).json({ message: "Invalid camera id parameter." });
        }

        const result = await db.collection(CAMERA_COLLECTION).deleteOne({ _id: new ObjectId(cameraId) });

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: "Camera not found." });
        }

        res.json({ message: "Camera deleted successfully." });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
export const getCamerasByLocation = async (req, res) => {
    try {
        const db = getDB();
        const locationId = req.params.locationId;

        if (!ObjectId.isValid(locationId)) {
            return res.status(400).json({ message: "Invalid location id parameter." });
        }

        const cameras = await db.collection(CAMERA_COLLECTION).find({ locationId: new ObjectId(locationId) }).toArray();
        res.json(cameras);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};