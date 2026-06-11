// models/camera.model.js

export const CAMERA_COLLECTION = "Camera";

export const cameraSchema = {
  name: String,
  ipAddress: null,
  type: 'IP',
  ref: "Location",
  required: true,
  createdAt: new Date(),
};
