import React, { useState, useEffect } from "react";
import {
  Users,
  Cloud,
  Thermometer,
  BarChart3,
} from "lucide-react";
import { userAPI, weatherAPI, sensorAPI, analyticsAPI } from "../services/api";
import toast from "react-hot-toast";

// -----------------------------------------------------------------------------
// Loading skeleton for cards
// -----------------------------------------------------------------------------
const SkeletonCard = () => (
  <div className="animate-pulse backdrop-blur-md bg-white/10 border border-white/20 rounded-xl p-6 shadow-lg">
    <div className="h-4 bg-white/20 rounded w-1/3 mb-4" />
    <div className="h-6 bg-white/20 rounded w-1/2" />
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    weatherRecords: 0,
    sensorRecords: 0,
    analyticsRecords: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [usersData, weatherData, sensorData, analyticsData] = await Promise.all([
        userAPI.getAllUsers().catch(() => ({ users: [] })),
        weatherAPI.getAllWeather().catch(() => []),
        sensorAPI.getSensorData().catch(() => []),
        analyticsAPI.getAnalytics().catch(() => []),
      ]);

      setStats({
        users: usersData.users?.length || 0,
        weatherRecords: weatherData.length || 0,
        sensorRecords: sensorData.length || 0,
        analyticsRecords: analyticsData.length || 0,
      });
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { name: "Total Users", value: stats.users, icon: Users, color: "bg-blue-500/30 border-blue-400/30 text-blue-100" },
    { name: "Weather Records", value: stats.weatherRecords, icon: Cloud, color: "bg-green-500/30 border-green-400/30 text-green-100" },
    { name: "Sensor Readings", value: stats.sensorRecords, icon: Thermometer, color: "bg-orange-500/30 border-orange-400/30 text-orange-100" },
    { name: "Analytics Data", value: stats.analyticsRecords, icon: BarChart3, color: "bg-purple-500/30 border-purple-400/30 text-purple-100" },
  ];

  return (
    <div className="space-y-8 text-white">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <BarChart3 className="h-7 w-7 text-white" />
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-white/60">
          Overview of your IoT Weather Monitoring System
        </p>
      </div>

      {/* Stats Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <SkeletonCard /><SkeletonCard /><SkeletonCard /><SkeletonCard />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {statCards.map((stat) => (
            <div
              key={stat.name}
              className={`backdrop-blur-md bg-white/10 border border-white/20 rounded-xl shadow-lg p-6 flex items-center gap-4`}
            >
              <div className={`p-3 rounded-xl border ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <div className="text-sm text-white/60">{stat.name}</div>
                <div className="text-2xl font-bold">{stat.value}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Welcome Section */}
      <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold mb-3">Welcome to IoT Weather Dashboard</h3>
        <p className="text-white/70 mb-6">
          This dashboard provides comprehensive monitoring and management for your IoT Weather Monitoring System.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="text-center">
            <Users className="h-8 w-8 text-blue-400 mx-auto mb-2" />
            <p className="text-sm text-white/70">Manage Users</p>
          </div>
          <div className="text-center">
            <Cloud className="h-8 w-8 text-green-400 mx-auto mb-2" />
            <p className="text-sm text-white/70">Weather Data</p>
          </div>
          <div className="text-center">
            <Thermometer className="h-8 w-8 text-orange-400 mx-auto mb-2" />
            <p className="text-sm text-white/70">Sensor Readings</p>
          </div>
          <div className="text-center">
            <BarChart3 className="h-8 w-8 text-purple-400 mx-auto mb-2" />
            <p className="text-sm text-white/70">Analytics</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
