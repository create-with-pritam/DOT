import React, { useState, useEffect } from 'react';
import { Thermometer, Droplets, Activity, Plus, RefreshCw, Wifi } from 'lucide-react';
import { sensorAPI } from '../services/api';
import toast from 'react-hot-toast';

const SensorData = () => {
  const [sensorData, setSensorData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    temperature: '',
    humidity: '',
    device_id: ''
  });

  useEffect(() => {
    fetchSensorData();
  }, []);

  const fetchSensorData = async () => {
    try {
      setLoading(true);
      const response = await sensorAPI.getSensorData();
      setSensorData(response);
    } catch (error) {
      console.error('Error fetching sensor data:', error);
      toast.error('Failed to fetch sensor data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSensorData = async (e) => {
    e.preventDefault();
    try {
      const data = {
        temperature: parseFloat(formData.temperature),
        humidity: parseFloat(formData.humidity),
        device_id: formData.device_id
      };

      await sensorAPI.addSensorData(data);
      toast.success('Sensor data added successfully');
      setShowAddForm(false);
      setFormData({ temperature: '', humidity: '', device_id: '' });
      fetchSensorData();
    } catch (error) {
      console.error('Error adding sensor data:', error);
      toast.error(error.response?.data?.message || 'Failed to add sensor data');
    }
  };

  const getTemperatureColor = (temp) => {
    if (temp < 10) return 'text-blue-600';
    if (temp < 20) return 'text-green-600';
    if (temp < 30) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getHumidityColor = (humidity) => {
    if (humidity < 30) return 'text-red-600';
    if (humidity < 60) return 'text-yellow-600';
    return 'text-green-600';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sensor Data</h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor IoT sensor readings and device status
          </p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowAddForm(true)}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md shadow hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Reading
          </button>
          <button
            onClick={fetchSensorData}
            className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-md shadow hover:bg-gray-200"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
        </div>
      </div>

      {/* Add Sensor Data Form */}
      {showAddForm && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Add Sensor Reading</h3>
          <form onSubmit={handleAddSensorData} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-gray-700">Device ID</label>
                <input
                  type="text"
                  required
                  value={formData.device_id}
                  onChange={(e) => setFormData({ ...formData, device_id: e.target.value })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="e.g., SENSOR_001"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Temperature (°C)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={formData.temperature}
                  onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="e.g., 25.5"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Humidity (%)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  required
                  value={formData.humidity}
                  onChange={(e) => setFormData({ ...formData, humidity: e.target.value })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="e.g., 65.2"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setFormData({ temperature: '', humidity: '', device_id: '' });
                }}
                className="px-4 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-md shadow hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md shadow hover:bg-blue-700"
              >
                Add Reading
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sensor Data Grid */}
      {sensorData.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sensorData.map((sensor, index) => (
            <div key={sensor.id || index} className="bg-white shadow rounded-lg p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Wifi className="h-5 w-5 text-green-500" />
                  <h3 className="text-lg font-medium text-gray-900">
                    {sensor.device_id || 'Unknown Device'}
                  </h3>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">
                    {new Date(sensor.timestamp).toLocaleDateString()}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(sensor.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Thermometer className="h-6 w-6 text-red-500" />
                    <div>
                      <p className="text-sm text-gray-500">Temperature</p>
                      <p className={`text-2xl font-bold ${getTemperatureColor(sensor.temperature)}`}>
                        {sensor.temperature ? `${sensor.temperature}°C` : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Droplets className="h-6 w-6 text-blue-500" />
                    <div>
                      <p className="text-sm text-gray-500">Humidity</p>
                      <p className={`text-2xl font-bold ${getHumidityColor(sensor.humidity)}`}>
                        {sensor.humidity ? `${sensor.humidity}%` : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Activity className="h-6 w-6 text-green-500" />
                    <div>
                      <p className="text-sm text-gray-500">Status</p>
                      <p className="text-lg font-semibold text-green-600">Active</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white shadow rounded-lg p-8 text-center">
          <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No sensor data available</p>
          <p className="text-sm text-gray-400 mt-1">
            Add sensor readings using the form above
          </p>
        </div>
      )}

      {/* Summary Stats */}
      {sensorData.length > 0 && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Summary Statistics</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-600 font-medium">Total Readings</p>
              <p className="text-2xl font-bold text-blue-900">{sensorData.length}</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-green-600 font-medium">Avg Temperature</p>
              <p className="text-2xl font-bold text-green-900">
                {(sensorData.reduce((sum, s) => sum + (s.temperature || 0), 0) / sensorData.length).toFixed(1)}°C
              </p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <p className="text-sm text-purple-600 font-medium">Avg Humidity</p>
              <p className="text-2xl font-bold text-purple-900">
                {(sensorData.reduce((sum, s) => sum + (s.humidity || 0), 0) / sensorData.length).toFixed(1)}%
              </p>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <p className="text-sm text-orange-600 font-medium">Active Devices</p>
              <p className="text-2xl font-bold text-orange-900">
                {new Set(sensorData.map(s => s.device_id)).size}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SensorData;
