import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { weatherRoutes } from "./routes/weather.js"; // Import weather routes
// import { PrismaClient } from "./generated/prisma/index.js";   // ✅ correct
// adjust relative path
import { PrismaClient } from "@prisma/client";

// import seasons from "./routes/seasonRoutes.js";
import seasonRoutes from "./routes/seasonRoutes.js";

import sensorRoutes from "./routes/sensor.js";
import { userRouter } from "./routes/user.js";
import predictRoutes from "./routes/predict.js";
import analyticsRoutes from "./routes/Analytics.js";
import seasonByIpRoutes from "./routes/seasonByIpRoutes.js";
import authRoutes from "./routes/auth.js";


dotenv.config();

const PORT = process.env.PORT || 5000;
const app = express();
const prisma = new PrismaClient(); // ✅ instantiate client

app.use(express.json());
app.use(cors());

app.use("/api/users", userRouter);
app.use("/api/weather", weatherRoutes); // Add weather routes
app.use("/api/sensors", sensorRoutes);
app.use("/api", predictRoutes);
app.use("/analytics", analyticsRoutes);
// app.use("/api/sensors", sensorRoutes);
app.use("/api/season", seasonRoutes);
app.use("/api/season", seasonByIpRoutes);
app.get("/", (req, res) => {
  res.send("🚀 Express API is running...");
});
app.use("/api/auth", authRoutes);

app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
