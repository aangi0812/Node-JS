import express from "express";
import { applyLeave, getLeaves, updateLeaveStatus } from "../controllers/leave.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";

const router = express.Router();

router.post("/", protect, applyLeave);
router.get("/", protect, getLeaves);
router.patch("/:id/status", protect, requireRole(["admin"]), updateLeaveStatus);

export default router;
