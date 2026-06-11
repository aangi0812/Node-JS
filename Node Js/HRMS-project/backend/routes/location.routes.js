import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { deleteLocation, getLocations, insertLocation, updateLocation } from "../controllers/location.controller.js";

const router = express.Router();

router.post("/add-location", protect,insertLocation);
router.get("/", protect, getLocations);
router.put("/update/:id", protect, updateLocation);
router.delete("/delete/:id", protect, deleteLocation);

export default router;
