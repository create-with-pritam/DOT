import React, { useEffect, useMemo, useState } from "react";
import { BarChart3, Upload, RefreshCw, Plus, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { analyticsAPI } from "../services/api";
import toast from "react-hot-toast";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// -----------------------------------------------------------------------------
// Simple inline bar chart for 4 seasons
// -----------------------------------------------------------------------------
const SeasonBars = ({ seasons = {} }) => {
  const keys = ["season_monsoon", "season_Post_Monsoon", "season_Pre_Monsoon", "season_Winter"];
  const values = keys.map((k) => Number(seasons[k] ?? 0));
  const max = Math.max(...values, 1);
  const labels = ["Monsoon", "Post", "Pre", "Winter"];
  const colors = ["#60a5fa", "#fb923c", "#facc15", "#94a3b8"];

  return (
    <div className="w-full">
      <svg viewBox="0 0 200 60" className="w-full h-14" aria-hidden>
        {values.map((v, i) => {
          const barW = (v / max) * 40;
          const x = 10 + i * 47;
          return (
            <g key={i}>
              <rect x={x} y={15} width={barW} height={20} rx={6} fill={colors[i]} opacity={0.2} />
              <rect x={x} y={15} width={barW} height={20} rx={6} fill={colors[i]} />
              <text x={x + 2} y={12} fontSize={8} fill="#334155">{labels[i]}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// -----------------------------------------------------------------------------
// Skeleton Loader
// -----------------------------------------------------------------------------
const SkeletonCard = () => (
  <div className="animate-pulse backdrop-blur-md bg-white/10 border border-white/20 rounded-xl p-6 shadow-lg">
    <div className="h-4 bg-white/20 rounded w-1/3 mb-4" />
    <div className="grid grid-cols-3 gap-4">
      <div className="h-12 bg-white/20 rounded" />
      <div className="h-12 bg-white/20 rounded" />
      <div className="h-12 bg-white/20 rounded" />
    </div>
  </div>
);

// -----------------------------------------------------------------------------
// Upload Modal
// -----------------------------------------------------------------------------
const Modal = ({ open, onClose, children }) => (
  <AnimatePresence>
    {open && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
        aria-modal="true"
        role="dialog"
      >
        <motion.div
          initial={{ y: 20, scale: 0.98 }}
          animate={{ y: 0, scale: 1 }}
          exit={{ y: 20, scale: 0.98 }}
          className="max-w-3xl w-full backdrop-blur-md bg-white/10 border border-white/20 rounded-2xl shadow-2xl overflow-auto"
        >
          <div className="p-4 border-b border-white/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Upload className="h-5 w-5 text-white" />
                <h3 className="text-lg font-semibold text-white">Upload Analytics Data</h3>
              </div>
              <button onClick={onClose} aria-label="Close" className="p-2 rounded-md hover:bg-white/10">
                <X className="h-5 w-5 text-white" />
              </button>
            </div>
          </div>
          <div className="p-6 text-white">{children}</div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

// -----------------------------------------------------------------------------
// Main Analytics Component
// -----------------------------------------------------------------------------
const Analytics = () => {
  const [analyticsData, setAnalyticsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const emptyForm = {
    season_monsoon: "",
    season_Post_Monsoon: "",
    season_Pre_Monsoon: "",
    season_Winter: "",
    soil_moisture: "",
    temperature: "",
    humidity: "",
    rain_probability: "",
    time_of_day: "",
    soil_ec: "",
  };
  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const response = await analyticsAPI.getAnalytics();
      setAnalyticsData(Array.isArray(response) ? response : []);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch analytics data");
    } finally {
      setLoading(false);
    }
  };

  const handleUploadAnalytics = async (e) => {
    e.preventDefault();
    const toNumber = (v) => (v === "" || v === null ? 0 : Number(v));
    const payload = {
      season_monsoon: toNumber(formData.season_monsoon),
      season_Post_Monsoon: toNumber(formData.season_Post_Monsoon),
      season_Pre_Monsoon: toNumber(formData.season_Pre_Monsoon),
      season_Winter: toNumber(formData.season_Winter),
      soil_moisture: toNumber(formData.soil_moisture),
      temperature: toNumber(formData.temperature),
      humidity: toNumber(formData.humidity),
      rain_probability: clamp(Number(formData.rain_probability), 0, 1),
      time_of_day: toNumber(formData.time_of_day),
      soil_ec: toNumber(formData.soil_ec),
    };

    if (
      payload.season_monsoon +
        payload.season_Post_Monsoon +
        payload.season_Pre_Monsoon +
        payload.season_Winter ===
      0
    ) {
      toast.error("Please provide at least one seasonal metric.");
      return;
    }

    try {
      setSubmitting(true);
      await analyticsAPI.uploadAnalytics(payload);
      toast.success("Analytics data uploaded successfully");
      setShowUploadForm(false);
      setFormData(emptyForm);
      fetchAnalyticsData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to upload analytics data");
    } finally {
      setSubmitting(false);
    }
  };

  const getSeasonName = (s) => {
    const seasons = [
      { name: "Monsoon", value: Number(s.season_monsoon ?? 0) },
      { name: "Post Monsoon", value: Number(s.season_Post_Monsoon ?? 0) },
      { name: "Pre Monsoon", value: Number(s.season_Pre_Monsoon ?? 0) },
      { name: "Winter", value: Number(s.season_Winter ?? 0) },
    ];
    return seasons.reduce((max, x) => (x.value > max.value ? x : max), seasons[0]).name;
  };

  const getSeasonColor = (n) => {
    switch (n) {
      case "Monsoon": return "bg-blue-500/20 text-blue-100 border border-blue-500/40";
      case "Post Monsoon": return "bg-orange-500/20 text-orange-100 border border-orange-500/40";
      case "Pre Monsoon": return "bg-yellow-500/20 text-yellow-100 border border-yellow-500/40";
      default: return "bg-slate-500/20 text-slate-100 border border-slate-500/40";
    }
  };

  const summary = useMemo(() => {
    if (!analyticsData.length) return null;
    const total = analyticsData.length;
    const avg = (k) => analyticsData.reduce((s, a) => s + Number(a[k] ?? 0), 0) / total || 0;
    return {
      total,
      avgTemperature: avg("temperature"),
      avgHumidity: avg("humidity"),
      avgRainProb: avg("rain_probability"),
    };
  }, [analyticsData]);

  return (
    <div className="space-y-6 text-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-3">
            <BarChart3 className="h-6 w-6 text-white" /> Analytics
          </h1>
          <p className="mt-1 text-sm text-white/60 max-w-xl">
            National-level agricultural and seasonal analytics — clear visuals, fast insights, and a reliable upload flow.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowUploadForm(true)}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md backdrop-blur-md bg-indigo-500/30 border border-indigo-300/30 text-white shadow hover:bg-indigo-500/50"
          >
            <Plus className="h-4 w-4" /> Add Data
          </button>
          <button
            onClick={fetchAnalyticsData}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md backdrop-blur-md bg-white/10 border border-white/20 text-white shadow hover:bg-white/20"
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        </div>
      </div>

      {/* Upload Modal */}
      <Modal open={showUploadForm} onClose={() => setShowUploadForm(false)}>
        <form onSubmit={handleUploadAnalytics} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Object.keys(formData).map((key) => (
            <div key={key} className="flex flex-col">
              <label className="text-sm capitalize mb-1">{key.replace(/_/g, " ")}</label>
              <input
                type="number"
                step="any"
                value={formData[key]}
                onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                className="px-3 py-2 rounded-md bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none"
                placeholder="Enter value"
              />
            </div>
          ))}
          <button
            type="submit"
            disabled={submitting}
            className="col-span-1 sm:col-span-2 mt-4 px-4 py-2 bg-indigo-500/30 border border-indigo-500/30 rounded-md hover:bg-indigo-500/50 disabled:opacity-50"
          >
            {submitting ? "Uploading..." : "Upload Data"}
          </button>
        </form>
      </Modal>

      {/* Cards */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <SkeletonCard /><SkeletonCard /><SkeletonCard />
        </div>
      ) : analyticsData.length === 0 ? (
        <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-xl p-8 text-center shadow-lg">
          <BarChart3 className="mx-auto h-10 w-10 text-white/60 mb-4" />
          <h3 className="text-lg font-medium">No analytics data</h3>
          <p className="mt-2 text-sm text-white/60">Upload analytics data using the button above to get started.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Data cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analyticsData.map((a, idx) => {
              const season = getSeasonName(a);
              return (
                <motion.div
                  key={a.id ?? idx}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  className="backdrop-blur-md bg-white/10 border border-white/20 rounded-xl p-5 shadow-lg"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <BarChart3 className="h-6 w-6 text-white/80" />
                      <div>
                        <h4 className="font-semibold">Record #{a.id ?? idx + 1}</h4>
                        <p className="text-xs text-white/60">Uploaded report</p>
                      </div>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-sm font-medium ${getSeasonColor(season)}`}>{season}</div>
                  </div>
                  <div className="mt-4">
                    <SeasonBars seasons={a} />
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div><div className="text-xs text-white/60">Temp</div><div>{Number(a.temperature ?? 0).toFixed(1)}°C</div></div>
                    <div><div className="text-xs text-white/60">Humidity</div><div>{Number(a.humidity ?? 0).toFixed(1)}%</div></div>
                    <div><div className="text-xs text-white/60">Soil Moisture</div><div>{Number(a.soil_moisture ?? 0).toFixed(1)}</div></div>
                    <div><div className="text-xs text-white/60">Soil EC</div><div>{Number(a.soil_ec ?? 0).toFixed(2)}</div></div>
                    <div className="col-span-2"><div className="text-xs text-white/60">Rain Probability</div><div>{(Number(a.rain_probability ?? 0) * 100).toFixed(1)}%</div></div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Summary */}
          {summary && (
            <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-xl p-6 shadow-lg">
              <h3 className="text-lg font-medium">Summary Statistics</h3>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-4 rounded-lg bg-blue-500/20 text-center border border-blue-500/40">
                  <div className="text-sm text-blue-100 font-medium">Total Records</div>
                  <div className="text-2xl font-bold">{summary.total}</div>
                </div>
                <div className="p-4 rounded-lg bg-green-500/20 text-center border border-green-500/40">
                  <div className="text-sm text-green-100 font-medium">Avg Temp</div>
                  <div className="text-2xl font-bold">{summary.avgTemperature.toFixed(1)}°C</div>
                </div>
                <div className="p-4 rounded-lg bg-purple-500/20 text-center border border-purple-500/40">
                  <div className="text-sm text-purple-100 font-medium">Avg Humidity</div>
                  <div className="text-2xl font-bold">{summary.avgHumidity.toFixed(1)}%</div>
                </div>
                <div className="p-4 rounded-lg bg-orange-500/20 text-center border border-orange-500/40">
                  <div className="text-sm text-orange-100 font-medium">Avg Rain Prob</div>
                  <div className="text-2xl font-bold">{(summary.avgRainProb * 100).toFixed(1)}%</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Analytics;
