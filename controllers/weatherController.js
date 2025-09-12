import axios from "axios";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const WEATHER_API_KEY = process.env.WEATHER_API_KEY; // stored in .env
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

// Fetch and save weather data
export const fetchWeatherData = async (req, res) => {
  try {
    const { lat, lon } = req.query;

    if (!lat || !lon) {
      return res
        .status(400)
        .json({ message: "Latitude and longitude are required" });
    }

    // Call OpenWeather API
    const response = await axios.get(BASE_URL, {
      params: {
        lat,
        lon,
        appid: WEATHER_API_KEY,
        units: "metric", // Celsius
      },
    });

    const data = response.data;

    // Prepare weather object for DB
    const weatherData = {
      city: data.name || null,
      temperature: data.main?.temp ?? null,
      humidity: data.main?.humidity ?? null,
      pressure: data.main?.pressure ?? null,
      windSpeed: data.wind?.speed ?? null,
      weatherDescription: data.weather?.[0]?.description ?? null,
      rainfall: data.rain?.["1h"] ?? 0, // rainfall in last 1 hour if available
      timestamp: new Date(), // add timestamp if your schema requires it
    };

    // Save in DB
    const savedData = await prisma.weatherData.create({
      data: weatherData,
    });

    res.status(200).json({ message: "Weather data saved", savedData });
  } catch (error) {
    console.error("Weather API Error:", error.response?.data || error.message);
    res.status(500).json({ message: "Failed to fetch weather data" });
  }
};

// Get all stored weather records
export const getAllWeatherData = async (req, res) => {
  try {
    const allData = await prisma.weatherData.findMany({
      orderBy: { timestamp: "desc" },
    });

    res.status(200).json(allData);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
