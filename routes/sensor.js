import express from "express";
import { addSensorData, getSensorData } from "../controllers/sensorController.js";

const router = express.Router();

router.post("/insert", addSensorData);  // Pi will call this
router.get("/fetch ", getSensorData);   // For frontend/backend dashboard

export default router;
