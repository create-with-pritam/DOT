import express from 'express';
import { fetchWeatherData, getAllWeatherData } from '../controllers/weatherController.js';

const router = express.Router();

router.get('/fetch', fetchWeatherData);
router.get('/all', getAllWeatherData);

export const weatherRoutes = router; // <-- Named export
