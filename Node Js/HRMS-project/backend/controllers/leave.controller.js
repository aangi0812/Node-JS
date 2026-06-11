import { ObjectId } from "mongodb";
import { getDB } from "../config/db.js";
import { LEAVE_COLLECTION } from "../models/leave.model.js";

export const applyLeave = async (req, res) => {
  try {
    const db = getDB();
    const leaveData = {
      userId: new ObjectId(req.user.id),
      userName: req.user.name || "",
      startDate: req.body.startDate,
      endDate: req.body.endDate,
      type: req.body.type,
      reason: req.body.reason,
      status: "pending",
      createdAt: new Date(),
    };

    const result = await db.collection(LEAVE_COLLECTION).insertOne(leaveData);
    res.status(201).json({ id: result.insertedId, ...leaveData });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getLeaves = async (req, res) => {
  try {
    const db = getDB();
    const query = req.user.role === "admin" ? {} : { userId: new ObjectId(req.user.id) };
    const leaves = await db.collection(LEAVE_COLLECTION).find(query).toArray();
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateLeaveStatus = async (req, res) => {
  try {
    const db = getDB();
    const leaveId = req.params.id;
    const status = req.body.status;

    if (!ObjectId.isValid(leaveId)) {
      return res.status(400).json({ message: "Invalid leave id parameter." });
    }

    if (!["approved", "rejected", "pending"].includes(status)) {
      return res.status(400).json({ message: "Invalid leave status." });
    }

    const result = await db.collection(LEAVE_COLLECTION).findOneAndUpdate(
      { _id: new ObjectId(leaveId) },
      { $set: { status } },
      { returnDocument: "after" }
    );

    if (!result.value) {
      return res.status(404).json({ message: "Leave request not found." });
    }

    res.json(result.value);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
