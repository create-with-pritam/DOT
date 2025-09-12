// src/controllers/seasonController.js
import { getSeasonForLocation } from "../Utils/getSeasonForLocation.js"; // update path if needed

/**
 * GET /api/season?lat=...&lon=...
 * or
 * POST /api/season   { "lat": ..., "lon": ... }
 */
export async function getSeason(req, res) {
  try {
    // Accept lat/lon from:
    // 1) query params (GET) ?lat=..&lon=..
    // 2) request body (POST) { lat, lon }
    // 3) fallback to env variables if provided
    const lat = req.query.lat ?? req.body?.lat ?? process.env.SYSTEM_LAT;
    const lon = req.query.lon ?? req.body?.lon ?? process.env.SYSTEM_LON;

    // simple validation
    if (!lat || !lon) {
      return res.status(400).json({
        success: false,
        message: "lat and lon are required. Provide as query params or JSON body",
      });
    }

    // optionally parse to numbers
    const latNum = Number(lat);
    const lonNum = Number(lon);
    if (Number.isNaN(latNum) || Number.isNaN(lonNum)) {
      return res.status(400).json({ success: false, message: "lat and lon must be numeric" });
    }

    // call your utility
    const season = await getSeasonForLocation(latNum, lonNum);

    return res.json({
      success: true,
      lat: latNum,
      lon: lonNum,
      season,
    });
  } catch (err) {
    console.error("getSeason error:", err);
    return res.status(500).json({
      success: false,
      message: err?.message ?? "internal server error",
    });
  }
}
