'use client';

import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import { supabase } from '@/lib/supabase';

interface SensorLog {
  id: number;
  sensor_type: string;
  sensor_value: number;
  device_id: string;
  created_at: string;
}

interface FatigueSummary {
  nik: string;
  nama: string;
  pt: string;
  session_id: number;
  mode: string;
  total_trial: number;
  avg_reaction_ms: number;
  last_trial_time: string;
  fatigue_level: string;
}

interface SensorDailySummary {
  tanggal: string;
  sensor_type: string;
  total_data: number;
  rata_rata: number;
  minimum: number;
  maksimum: number;
}

// Fungsi untuk color-code fatigue level
const getFatigueColor = (level: string) => {
  switch (level) {
    case 'Normal':
      return 'bg-green-100 text-green-800';
    case 'Low Fatigue':
      return 'bg-yellow-100 text-yellow-800';
    case 'Moderate Fatigue':
      return 'bg-orange-100 text-orange-800';
    case 'High Fatigue':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export default function SensorDashboard() {
  const [sensorLogs, setSensorLogs] = useState<SensorLog[]>([]);
  const [fatigueSummaries, setFatigueSummaries] = useState<FatigueSummary[]>([]);
  const [sensorDailySummary, setSensorDailySummary] = useState<SensorDailySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'sensor' | 'fatigue'>('sensor');

  useEffect(() => {
    fetchAllData();
    
    // Subscribe to real-time updates
    const sensorSubscription = supabase
      .channel('sensor_logs_changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'sensor_logs' },
        (payload: any) => {
          setSensorLogs((prev) => [payload.new as SensorLog, ...prev]);
        }
      )
      .subscribe();

    const fatigueSubscription = supabase
      .channel('fatigue_trials_changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'fatigue_trials' },
        () => {
          // Refresh fatigue summary when new trial added
          fetchFatigueSummary();
        }
      )
      .subscribe();

    return () => {
      sensorSubscription.unsubscribe();
      fatigueSubscription.unsubscribe();
    };
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      
      // Fetch sensor data
      const { data: sensorData, error: sensorError } = await supabase
        .from('sensor_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (sensorError) throw sensorError;

      // Fetch fatigue summary
      await fetchFatigueSummary();

      // Fetch sensor daily summary
      const { data: dailyData, error: dailyError } = await supabase
        .from('sensor_daily_summary')
        .select('*')
        .order('tanggal', { ascending: false })
        .limit(30);

      if (dailyError) throw dailyError;

      setSensorLogs(sensorData || []);
      setSensorDailySummary(dailyData || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const fetchFatigueSummary = async () => {
    try {
      const { data, error } = await supabase
        .from('fatigue_summary')
        .select('*')
        .order('last_trial_time', { ascending: false })
        .limit(50);

      if (error) throw error;
      setFatigueSummaries(data || []);
    } catch (err) {
      console.error('Error fetching fatigue summary:', err);
    }
  };

  // Persiapkan data untuk chart sensor
  const sensorChartData = sensorLogs
    .slice()
    .reverse()
    .slice(-50)
    .map((log) => ({
      time: new Date(log.created_at).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      value: log.sensor_value,
      type: log.sensor_type,
    }));

  // Persiapkan data untuk chart fatigue (avg per mode)
  const fatigueChartData = fatigueSummaries.map((summary) => ({
    name: `${summary.nama} (${summary.mode})`,
    reaction_ms: summary.avg_reaction_ms,
    trials: summary.total_trial,
  }));

  return (
    <div className="w-full">
      <h1 className="text-3xl font-bold mb-2 text-gray-900">Work Fatigue Monitoring System</h1>
      <p className="text-gray-600 mb-6">Real-time Sensor Data & Fatigue Level Tracking</p>

      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          Error: {error}
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex gap-4 mb-6 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('sensor')}
          className={`px-4 py-2 font-semibold transition ${
            activeTab === 'sensor'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          📊 Sensor Data
        </button>
        <button
          onClick={() => setActiveTab('fatigue')}
          className={`px-4 py-2 font-semibold transition ${
            activeTab === 'fatigue'
              ? 'text-red-600 border-b-2 border-red-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          😴 Fatigue Monitoring
        </button>
      </div>

      {/* SENSOR TAB */}
      {activeTab === 'sensor' && (
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Summary Cards */}
            <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold text-gray-700 mb-4">📈 Sensor Summary</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Total Records</p>
                  <p className="text-2xl font-bold text-blue-600">{sensorLogs.length}</p>
                </div>
                {sensorLogs.length > 0 && (
                  <>
                    <div>
                      <p className="text-sm text-gray-500">Latest Value</p>
                      <p className="text-2xl font-bold text-green-600">{sensorLogs[0].sensor_value}</p>
                      <p className="text-xs text-gray-500">{sensorLogs[0].sensor_type}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Average</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {(sensorLogs.reduce((sum, log) => sum + log.sensor_value, 0) / sensorLogs.length).toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Last Update</p>
                      <p className="text-sm font-mono text-gray-700">
                        {new Date(sensorLogs[0].created_at).toLocaleString('id-ID')}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Chart */}
            <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold text-gray-700 mb-4">Sensor Values Over Time</h2>
              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <p className="text-gray-500">Loading chart...</p>
                </div>
              ) : sensorChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={sensorChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="time"
                      angle={-45}
                      textAnchor="end"
                      height={100}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#f9fafb',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#3b82f6"
                      dot={{ fill: '#3b82f6', r: 4 }}
                      activeDot={{ r: 6 }}
                      strokeWidth={2}
                      name="Sensor Value"
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-64">
                  <p className="text-gray-500">No data available yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Sensor Data Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-700">Recent Sensor Logs</h2>
            </div>
            {loading ? (
              <div className="p-6 text-center text-gray-500">Loading...</div>
            ) : sensorLogs.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Value</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Device</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {sensorLogs.slice(0, 20).map((log) => (
                      <tr key={log.id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4 text-sm text-gray-900 font-mono">{log.id}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{log.sensor_type}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-blue-600">{log.sensor_value}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{log.device_id}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(log.created_at).toLocaleString('id-ID')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-6 text-center text-gray-500">No sensor logs available</div>
            )}
          </div>

          {/* Daily Summary */}
          {sensorDailySummary.length > 0 && (
            <div className="mt-8 bg-white rounded-lg shadow overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-700">Daily Sensor Summary</h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Total</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Average</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Min</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Max</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {sensorDailySummary.slice(0, 10).map((summary, idx) => (
                      <tr key={idx} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{summary.tanggal}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{summary.sensor_type}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{summary.total_data}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-blue-600">{summary.rata_rata}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{summary.minimum}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{summary.maksimum}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* FATIGUE TAB */}
      {activeTab === 'fatigue' && (
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Fatigue Summary */}
            <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold text-gray-700 mb-4">😴 Fatigue Stats</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Total Sessions</p>
                  <p className="text-2xl font-bold text-red-600">{fatigueSummaries.length}</p>
                </div>
                {fatigueSummaries.length > 0 && (
                  <>
                    <div>
                      <p className="text-sm text-gray-500">Avg Reaction Time (Best)</p>
                      <p className="text-2xl font-bold text-green-600">
                        {Math.min(...fatigueSummaries.map(f => f.avg_reaction_ms)).toFixed(0)}ms
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Avg Reaction Time (Worst)</p>
                      <p className="text-2xl font-bold text-orange-600">
                        {Math.max(...fatigueSummaries.map(f => f.avg_reaction_ms)).toFixed(0)}ms
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Fatigue Chart */}
            <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow">
              <h2 className="text-lg font-semibold text-gray-700 mb-4">Average Reaction Time per Session</h2>
              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <p className="text-gray-500">Loading chart...</p>
                </div>
              ) : fatigueChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={fatigueChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="name"
                      angle={-45}
                      textAnchor="end"
                      height={100}
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#f9fafb',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                      }}
                      formatter={(value: any) => [`${value}ms`, 'Avg Reaction']}
                    />
                    <Legend />
                    <Bar
                      dataKey="reaction_ms"
                      fill="#ef4444"
                      name="Avg Reaction Time (ms)"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-64">
                  <p className="text-gray-500">No fatigue data available</p>
                </div>
              )}
            </div>
          </div>

          {/* Fatigue Summary Table */}
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-700">Fatigue Monitoring Sessions</h2>
            </div>
            {loading ? (
              <div className="p-6 text-center text-gray-500">Loading...</div>
            ) : fatigueSummaries.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">NIK</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Nama</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Mode</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Trials</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Avg Reaction</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Fatigue Level</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase">Last Trial</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {fatigueSummaries.map((summary) => (
                      <tr key={summary.session_id} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-4 text-sm text-gray-900 font-mono">{summary.nik}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{summary.nama}</td>
                        <td className="px-6 py-4 text-sm font-medium text-blue-600">{summary.mode}</td>
                        <td className="px-6 py-4 text-sm text-center text-gray-600">{summary.total_trial}/8</td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                          {summary.avg_reaction_ms.toFixed(0)}ms
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getFatigueColor(summary.fatigue_level)}`}>
                            {summary.fatigue_level}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(summary.last_trial_time).toLocaleString('id-ID')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-6 text-center text-gray-500">No fatigue data available</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
