import express from "express";
import cors from "cors";
import swaggerUI from "swagger-ui-express";
import authRoutes from "./routes/auth.routes.js";
import userRoutes from "./routes/user.routes.js";
import leaveRoutes from "./routes/leave.routes.js";
import locationRoutes from "./routes/location.routes.js";
import cameraRoutes from "./routes/camera.router.js";
import swaggerSpec from "./config/swagger.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5174" }));
app.use(express.json());

app.use("/api-docs", swaggerUI.serve, swaggerUI.setup(swaggerSpec));
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/locations", locationRoutes);
app.use("/api/cameras", cameraRoutes);

app.get("/", (req, res) => {
  res.json({ status: "OK", message: "HRMS backend is running." });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "An unexpected error occurred." });
});

export default app;
