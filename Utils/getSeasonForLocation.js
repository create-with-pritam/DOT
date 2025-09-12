// getSeasonForLocation.js
import fetch from "node-fetch";

const OWM_KEY = "d793d1951ed8e406e7d133b28a287a6d"; // put this in your .env file

// ------------------------
// Month-based fallback
// ------------------------
function monthFallbackSeason() {
  const month = new Date().getMonth() + 1; // JS months are 0–11
  if ([3, 4, 5].includes(month)) return "season_pre_monsoon";
  if ([6, 7, 8, 9].includes(month)) return "season_monsoon";
  if ([10, 11].includes(month)) return "season_post_monsoon";
  return "season_winter"; // Dec, Jan, Feb
}

// ------------------------
// Decide season from weather snapshot
// ------------------------
function seasonFromWeather(w) {
  const tempC = w?.main?.temp ?? null; // °C
  const humidity = w?.main?.humidity ?? null; // %
  const weatherMain = (w?.weather?.[0]?.main ?? "").toLowerCase();
  const rain1h = (w?.rain && (w.rain["1h"] ?? w.rain["3h"] ?? 0)) || 0;
  const clouds = w?.clouds?.all ?? null; // %

  if (rain1h > 1.0 || weatherMain.includes("rain") || weatherMain.includes("drizzle") || weatherMain.includes("thunderstorm")) {
    return "season_monsoon";
  }
  if (humidity !== null && humidity >= 75 && tempC !== null && tempC >= 20 && tempC <= 32) {
    if (clouds !== null && clouds >= 50) return "season_monsoon";
    return "season_post_monsoon";
  }
  if (tempC !== null && tempC <= 18) return "season_winter";
  if (tempC !== null && tempC >= 30 && (humidity === null || humidity <= 50)) return "season_pre_monsoon";
  if (clouds !== null && clouds > 30 && humidity !== null && humidity >= 60) {
    return "season_post_monsoon";
  }

  return monthFallbackSeason();
}

// ------------------------
// Fetch weather from OWM
// ------------------------
async function fetchCurrentWeather(lat, lon) {
  if (!OWM_KEY) throw new Error("OWM_API_KEY not configured (set process.env.OWM_API_KEY)");
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OWM_KEY}&units=metric`;
  const res = await fetch(url, { timeout: 6000 });
  if (!res.ok) throw new Error(`OWM fetch failed: ${res.status} ${res.statusText}`);
  return await res.json();
}

// ------------------------
// Public function
// ------------------------
export async function getSeasonForLocation(lat, lon) {
  try {
    if (!lat || !lon) throw new Error("lat and lon required");
    const weather = await fetchCurrentWeather(lat, lon);
    return seasonFromWeather(weather);
  } catch (err) {
    console.warn("getSeasonForLocation: error, using month fallback:", err.message);
    return monthFallbackSeason();
  }
}

// ------------------------
// CLI usage
// ------------------------
if (import.meta.url === `file://${process.argv[1]}`) {
  const lat = process.argv[2];
  const lon = process.argv[3];
  (async () => {
    try {
      const season = await getSeasonForLocation(lat, lon);
      console.log({ lat, lon, season });
    } catch (e) {
      console.error("Error:", e.message);
      process.exit(1);
    }
  })();
}
