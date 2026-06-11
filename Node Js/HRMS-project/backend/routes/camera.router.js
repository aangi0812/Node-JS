import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import { deleteCamera, getCamerasByLocation, getCameras, insertCamera, updateCamera } from "../controllers/camera.controller.js";
const router = express.Router();

router.post("/add-camera", protect, insertCamera);
router.get("/", protect, getCameras);
router.put("/update/:id", protect, updateCamera);
router.delete("/delete/:id", protect, deleteCamera);
router.get("/get-cameras-by-location/:locationId", protect, getCamerasByLocation);

export default router;
