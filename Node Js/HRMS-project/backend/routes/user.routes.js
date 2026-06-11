import express from "express";
import { getProfile, getUsers, updateUser } from "../controllers/user.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { requireRole } from "../middleware/role.middleware.js";

const router = express.Router();

router.get("/profile", protect, getProfile);
router.get("/", protect, requireRole(["admin"]), getUsers);
router.put("/:id", protect, updateUser);

export default router;
