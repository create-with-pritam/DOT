import express from "express";
import { getAnalytics, uploadAnalytics } from "../controllers/analyticsController.js";

const router = express.Router();

router.get("/analytics/fetch", getAnalytics);
router.post("/analytics/upload", uploadAnalytics);

export default router;