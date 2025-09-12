// src/routes/seasonRoutes.js
import express from "express";
import { getSeason } from "../controllers/seasonController.js";

const router = express.Router();

// GET /api/season?lat=...&lon=...
router.get("/", getSeason);

// POST /api/season  { "lat": 26.14, "lon": 91.73 }
router.post("/", getSeason);

export default router;
