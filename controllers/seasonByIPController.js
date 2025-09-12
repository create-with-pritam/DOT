// src/controllers/seasonByIPController.js
import fetch from "node-fetch"; // Node 18+ has global fetch; if you use older node remove this import
// If you removed the import earlier, simply rely on global fetch (delete the line above)

import { getSeasonForLocation } from "../Utils/getSeasonForLocation.js";

/**
 * Helper: get client's public IP from request.
 * Checks X-Forwarded-For (comma separated), req.ip, req.connection.remoteAddress
 */
function getClientIp(req) {
  // Prefer X-Forwarded-For (when behind reverse proxy / load balancer)
  const xff = req.headers["x-forwarded-for"];
  if (xff) {
    // xff may be comma separated list of IPs, first is original client
    const parts = String(xff).split(",").map(s => s.trim()).filter(Boolean);
    if (parts.length) return parts[0];
  }

  // req.ip is provided by Express and handles different formats
  if (req.ip) {
    // Express may give values like ::ffff:1.2.3.4 — normalize IPv4
    const ip = req.ip.replace("::ffff:", "");
    return ip;
  }

  // fallback to socket remoteAddress
  const remote = req.socket?.remoteAddress ?? req.connection?.remoteAddress;
  if (remote) return String(remote).replace("::ffff:", "");

  return null;
}

/**
 * Query ip-api.com for geolocation.
 * ip-api free endpoint: http://ip-api.com/json/{ip}
 * returns { lat, lon } or throws
 */
async function geoFromIp(ip) {
  // If ip is private/local (127.0.0.1 or local network), ip-api will either return local info or fail.
  // Optionally you can treat private addresses specially (e.g., fallback to SERVER coords).
  const url = `http://ip-api.com/json/${encodeURIComponent(ip)}?fields=status,message,lat,lon,country,regionName,city,query`;
  const res = await fetch(url, { timeout: 5000 });
  if (!res.ok) throw new Error(`ip-api failed: ${res.status}`);
  const data = await res.json();
  if (data.status !== "success") throw new Error(`ip-api error: ${data.message ?? "unknown"}`);
  return { lat: data.lat, lon: data.lon, meta: { ip: data.query, city: data.city, region: data.regionName, country: data.country } };
}

/**
 * Controller: GET /api/season/from-ip
 * Returns the detected season based on the client's public IP.
 */
export async function getSeasonFromIp(req, res) {
  try {
    // 1) get IP
    const ip = getClientIp(req);

    // 2) handle local-dev / missing ip -> fallback to env coords or error
    if (!ip || ip === "127.0.0.1" || ip === "::1") {
      // fallback behavior: use server-configured coords
      const fallbackLat = process.env.SYSTEM_LAT;
      const fallbackLon = process.env.SYSTEM_LON;
      if (fallbackLat && fallbackLon) {
        const season = await getSeasonForLocation(Number(fallbackLat), Number(fallbackLon));
        return res.json({ success: true, ip: ip ?? null, lat: Number(fallbackLat), lon: Number(fallbackLon), season, note: "used server SYSTEM_LAT/SYSTEM_LON fallback" });
      }
      return res.status(400).json({ success: false, message: "Cannot determine client IP (local dev). Provide lat/lon or set SYSTEM_LAT/SYSTEM_LON." });
    }

    // 3) call geolocation service
    let geo;
    try {
      geo = await geoFromIp(ip);
    } catch (err) {
      console.warn("geoFromIp failed:", err.message);
      // fallback to month mapping via getSeasonForLocation with no lat/lon (function expects lat/lon) -> use SYSTEM_*
      const fallbackLat = process.env.SYSTEM_LAT;
      const fallbackLon = process.env.SYSTEM_LON;
      if (fallbackLat && fallbackLon) {
        const season = await getSeasonForLocation(Number(fallbackLat), Number(fallbackLon));
        return res.json({ success: true, ip, lat: Number(fallbackLat), lon: Number(fallbackLon), season, note: "geo lookup failed, used SYSTEM_* fallback" });
      }
      // last resort: return month fallback directly
      const season = await getSeasonForLocation(null, null); // your util will fallback to month mapping
      return res.json({ success: true, ip, lat: null, lon: null, season, note: "geo lookup failed, used month fallback" });
    }

    // 4) compute season from lat/lon
    const season = await getSeasonForLocation(geo.lat, geo.lon);

    // 5) return enriched info
    return res.json({
      success: true,
      ip: geo.meta.ip,
      lat: geo.lat,
      lon: geo.lon,
      location: { city: geo.meta.city, region: geo.meta.region, country: geo.meta.country },
      season,
    });
  } catch (err) {
    console.error("getSeasonFromIp error:", err);
    return res.status(500).json({ success: false, message: err.message ?? "internal error" });
  }
}
