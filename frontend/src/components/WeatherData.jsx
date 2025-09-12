import React, { useState, useEffect } from 'react';
import { Cloud, MapPin, Thermometer, Droplets, Wind, Eye, RefreshCw } from 'lucide-react';
import { weatherAPI } from '../services/api';
import toast from 'react-hot-toast';

const WeatherData = () => {
  const [weatherData, setWeatherData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);
  const [coordinates, setCoordinates] = useState({ lat: '', lon: '' });

  useEffect(() => {
    fetchWeatherData();
  }, []);

  const fetchWeatherData = async () => {
    try {
      setLoading(true);
      const response = await weatherAPI.getAllWeather();
      setWeatherData(response);
    } catch (error) {
      console.error('Error fetching weather data:', error);
      toast.error('Failed to fetch weather data');
    } finally {
      setLoading(false);
    }
  };

  const fetchNewWeatherData = async () => {
    if (!coordinates.lat || !coordinates.lon) {
      toast.error('Please enter latitude and longitude');
      return;
    }

    try {
      setFetching(true);
      await weatherAPI.fetchWeather(parseFloat(coordinates.lat), parseFloat(coordinates.lon));
      toast.success('Weather data fetched successfully');
      fetchWeatherData();
    } catch (error) {
      console.error('Error fetching new weather data:', error);
      toast.error(error.response?.data?.message || 'Failed to fetch weather data');
    } finally {
      setFetching(false);
    }
  };

  const getWeatherIcon = (description) => {
    if (!description) return <Cloud className="h-6 w-6" />;
    const desc = description.toLowerCase();
    if (desc.includes('rain')) return <Droplets className="h-6 w-6 text-blue-500" />;
    if (desc.includes('cloud')) return <Cloud className="h-6 w-6 text-gray-500" />;
    if (desc.includes('sun') || desc.includes('clear')) return <Eye className="h-6 w-6 text-yellow-500" />;
    return <Cloud className="h-6 w-6" />;
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-4xl font-bold gradient-text mb-4">Weather Data</h1>
        <p className="text-lg text-white/80 max-w-2xl mx-auto">
          Monitor live weather conditions from multiple locations
        </p>
      </div>

      {/* Fetch New Weather Data */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Fetch New Weather Data</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="form-group">
            <label className="form-label">Latitude</label>
            <input
              type="number"
              step="any"
              value={coordinates.lat}
              onChange={(e) => setCoordinates({ ...coordinates, lat: e.target.value })}
              className="form-input"
              placeholder="e.g., 40.7128"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Longitude</label>
            <input
              type="number"
              step="any"
              value={coordinates.lon}
              onChange={(e) => setCoordinates({ ...coordinates, lon: e.target.value })}
              className="form-input"
              placeholder="e.g., -74.0060"
            />
          </div>
          <div className="form-group">
            <label className="form-label">&nbsp;</label>
            <button
              onClick={fetchNewWeatherData}
              disabled={fetching}
              className="btn btn-primary w-full flex items-center justify-center"
            >
              {fetching ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Fetching...
                </>
              ) : (
                <>
                  <Cloud className="h-4 w-4 mr-2" />
                  Fetch Weather
                </>
              )}
            </button>
          </div>
        </div>
        <p className="text-sm text-gray-500 mt-2">
          Enter coordinates to fetch current weather data from OpenWeather API
        </p>
      </div>

      {/* Weather Data List */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Weather Records</h3>
          <button
            onClick={fetchWeatherData}
            className="btn btn-secondary flex items-center"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
        </div>

        {weatherData.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {weatherData.map((weather, index) => (
              <div 
                key={weather.id || index}
                className="bg-gradient-to-br from-white to-gray-50 p-6 rounded-2xl border border-gray-200 hover:shadow-lg transition-all duration-300 animate-fadeInUp"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                      {getWeatherIcon(weather.weatherDescription)}
                    </div>
                    <div className="ml-4">
                      <h4 className="text-lg font-semibold text-gray-900">
                        {weather.city || 'Unknown Location'}
                      </h4>
                      <p className="text-sm text-gray-500">
                        {new Date(weather.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <Thermometer className="h-4 w-4 text-red-500" />
                    <div>
                      <p className="text-sm text-gray-500">Temp</p>
                      <p className="text-lg font-semibold text-gray-900">{weather.temperature}°C</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Droplets className="h-4 w-4 text-blue-500" />
                    <div>
                      <p className="text-sm text-gray-500">Humidity</p>
                      <p className="text-lg font-semibold text-gray-900">{weather.humidity}%</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Wind className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Wind</p>
                      <p className="text-lg font-semibold text-gray-900">{weather.windSpeed} m/s</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Eye className="h-4 w-4 text-purple-500" />
                    <div>
                      <p className="text-sm text-gray-500">Pressure</p>
                      <p className="text-lg font-semibold text-gray-900">{weather.pressure} hPa</p>
                    </div>
                  </div>
                </div>

                {weather.rainfall && weather.rainfall > 0 && (
                  <div className="mt-4 p-2 bg-blue-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Droplets className="h-4 w-4 text-blue-600" />
                      <span className="text-sm text-blue-800">
                        Rainfall: {weather.rainfall}mm (last hour)
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Cloud className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No weather data available
            </h3>
            <p className="text-gray-500">
              Fetch weather data using the form above
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default WeatherData;
