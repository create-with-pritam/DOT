// src/routes/seasonByIpRoutes.js
import express from "express";
import { getSeasonFromIp } from "../controllers/seasonByIPController.js";

const router = express.Router();

// GET /api/season/from-ip
router.get("/from-ip", getSeasonFromIp);

// you can also add POST that accepts X-Forwarded-For override (for testing)
router.post("/from-ip", getSeasonFromIp);

export default router;
