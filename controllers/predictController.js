import axios from "axios";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const getPrediction = async (req, res) => {
  try {
    // 1. Get sensor data from request body
    let sensorData = [];
    if (req.body && Object.keys(req.body).length > 0) {
      sensorData = Array.isArray(req.body) ? req.body : [req.body];
    }

    // 2. Send data to ML model
    const mlResponse = await axios.post("https://my-model-server-39362131124.asia-south1.run.app", {
      sensor_data: sensorData,
    });

    // 3. Return ML predictions
    res.json({ prediction: mlResponse.data });
  } catch (err) {
    console.error("Prediction Error:", err);
    res.status(500).json({ error: "Prediction failed" });
  }
};