import { ObjectId } from "mongodb";
import { getDB } from "../config/db.js";
import { USER_COLLECTION } from "../models/user.model.js";

export const getProfile = async (req, res) => {
  try {
    const db = getDB();
    const user = await db.collection(USER_COLLECTION).findOne({ _id: new ObjectId(req.user.id) }, { projection: { password: 0 } });
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUsers = async (req, res) => {
  try {
    const db = getDB();
    const users = await db.collection(USER_COLLECTION).find({}, { projection: { password: 0 } }).toArray();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const db = getDB();
    const userId = req.params.id;

    if (!ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user id parameter." });
    }

    if (req.user.role !== "admin" && req.user.id !== userId) {
      return res.status(403).json({ message: "You are not allowed to update this user." });
    }

    const updates = { ...req.body };
    if (updates.password) {
      delete updates.password;
    }

    const result = await db.collection(USER_COLLECTION).findOneAndUpdate(
      { _id: new ObjectId(userId) },
      { $set: updates },
      { returnDocument: "after", projection: { password: 0 } }
    );

    if (!result.value) {
      return res.status(404).json({ message: "User not found." });
    }

    res.json(result.value);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
