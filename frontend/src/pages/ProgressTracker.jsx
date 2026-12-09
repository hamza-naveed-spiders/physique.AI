import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts';
import {
  TrendingUp,
  Scale,
  Ruler,
  Camera,
  CheckCircle2,
  Plus,
  ScanLine,
  Loader2,
} from 'lucide-react';

const ProgressTracker = () => {
  const todayStr = new Date().toISOString().split('T')[0];

  const [daysRange, setDaysRange] = useState(30);
  const [entries, setEntries] = useState([]);
  const [chartData, setChartData] = useState({
    weight: [],
    measurements: [],
    nutrition: [],
    workout_frequency: [],
  });
  const [loading, setLoading] = useState(true);

  const [entryForm, setEntryForm] = useState({
    date: todayStr,
    weight_kg: '',
    chest_cm: '',
    waist_cm: '',
    arms_cm: '',
    thighs_cm: '',
    notes: '',
  });

  const [dailyForm, setDailyForm] = useState({
    date: todayStr,
    calories_consumed: '',
    protein_consumed: '',
    water_consumed: '',
    workout_completed: false,
  });

  const [photoFile, setPhotoFile] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [compareLeft, setCompareLeft] = useState(0);
  const [compareRight, setCompareRight] = useState(1);

  useEffect(() => {
    loadData();
  }, [daysRange]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [entriesRes, chartsRes, dailyRes] = await Promise.allSettled([
        api.get(`/progress/entries?days=${daysRange}`),
        api.get(`/progress/chart-data?days=${daysRange}`),
        api.get(`/progress/daily-log/${todayStr}`),
      ]);
      if (entriesRes.status === 'fulfilled') setEntries(entriesRes.value.data || []);
      if (chartsRes.status === 'fulfilled') setChartData(chartsRes.value.data);
      if (dailyRes.status === 'fulfilled') {
        const d = dailyRes.value.data;
        setDailyForm({
          date: todayStr,
          calories_consumed: d.calories_consumed || '',
          protein_consumed: d.protein_consumed || '',
          water_consumed: d.water_consumed || '',
          workout_completed: !!d.workout_completed,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEntry = async (e) => {
    e.preventDefault();
    const payload = { date: entryForm.date };
    if (entryForm.weight_kg) payload.weight_kg = Number(entryForm.weight_kg);
    if (entryForm.chest_cm) payload.chest_cm = Number(entryForm.chest_cm);
    if (entryForm.waist_cm) payload.waist_cm = Number(entryForm.waist_cm);
    if (entryForm.arms_cm) payload.arms_cm = Number(entryForm.arms_cm);
    if (entryForm.thighs_cm) payload.thighs_cm = Number(entryForm.thighs_cm);
    if (entryForm.notes) payload.notes = entryForm.notes;

    try {
      await api.post('/progress/entry', payload);
      toast.success('Measurements & weight logged!');
      loadData();
    } catch {
      toast.error('Failed to save progress entry');
    }
  };

  const handleSaveDailyLog = async (e) => {
    e.preventDefault();
    try {
      await api.post('/progress/daily-log', {
        date: dailyForm.date,
        calories_consumed: Number(dailyForm.calories_consumed || 0),
        protein_consumed: Number(dailyForm.protein_consumed || 0),
        water_consumed: Number(dailyForm.water_consumed || 0),
        workout_completed: dailyForm.workout_completed,
      });
      toast.success('Daily intake & workout log saved!');
      loadData();
    } catch {
      toast.error('Failed to save daily log');
    }
  };

  const handleUploadPhoto = async (e) => {
    e.preventDefault();
    if (!photoFile) {
      toast.error('Please select a photo first');
      return;
    }
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append('entry_date', entryForm.date || todayStr);
      if (entryForm.weight_kg) fd.append('weight_kg', entryForm.weight_kg);
      if (entryForm.notes) fd.append('notes', entryForm.notes);
      fd.append('file', photoFile);

      await api.post('/progress/photo', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Progress photo saved!');
      setPhotoFile(null);
      loadData();
    } catch {
      toast.error('Photo upload failed');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const photoEntries = entries.filter((e) => e.photo_path);
  const latestWeight = entries.find((e) => e.weight_kg)?.weight_kg;
  const oldestWeight = [...entries].reverse().find((e) => e.weight_kg)?.weight_kg;
  const weightDelta =
    latestWeight && oldestWeight ? Number((latestWeight - oldestWeight).toFixed(1)) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#171717] border border-[#262626] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-red-500 uppercase tracking-wider mb-1">
            <TrendingUp className="w-4 h-4" />
            Transformation &amp; Re-Scan Analytics
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Progress Tracker</h1>
          <p className="text-sm text-gray-400 mt-1">
            Monitor weight trends, measurements, daily nutrition, and compare physique photos.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-[#0A0A0A] border border-[#262626] rounded-lg p-1 flex">
            {[
              { label: 'Weekly (7d)', val: 7 },
              { label: 'Monthly (30d)', val: 30 },
              { label: '90 Days', val: 90 },
            ].map((opt) => (
              <button
                key={opt.val}
                onClick={() => setDaysRange(opt.val)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  daysRange === opt.val ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <Link
            to="/body-scan"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg"
          >
            <ScanLine className="w-3.5 h-3.5" />
            Re-Scan
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5">
          <p className="text-xs text-gray-400">Latest Weight</p>
          <p className="text-2xl font-bold text-white mt-1">
            {latestWeight ? `${latestWeight} kg` : '--'}
          </p>
        </div>
        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5">
          <p className="text-xs text-gray-400">Weight Change ({daysRange}d)</p>
          <p
            className={`text-2xl font-bold mt-1 ${
              weightDelta > 0 ? 'text-green-400' : weightDelta < 0 ? 'text-red-400' : 'text-white'
            }`}
          >
            {weightDelta > 0 ? `+${weightDelta}` : weightDelta} kg
          </p>
        </div>
        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5">
          <p className="text-xs text-gray-400">Logged Check-Ins</p>
          <p className="text-2xl font-bold text-white mt-1">{entries.length} entries</p>
        </div>
      </div>

      {/* Forms Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Weight & Measurements Form */}
        <form
          onSubmit={handleSaveEntry}
          className="bg-[#171717] border border-[#262626] rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Scale className="w-5 h-5 text-red-500" />
            Log Weight &amp; Body Measurements
          </h2>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Date</label>
              <input
                type="date"
                value={entryForm.date}
                onChange={(e) => setEntryForm({ ...entryForm, date: e.target.value })}
                className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                placeholder="e.g. 74.5"
                value={entryForm.weight_kg}
                onChange={(e) => setEntryForm({ ...entryForm, weight_kg: e.target.value })}
                className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Chest (cm)</label>
              <input
                type="number"
                step="0.5"
                placeholder="e.g. 102"
                value={entryForm.chest_cm}
                onChange={(e) => setEntryForm({ ...entryForm, chest_cm: e.target.value })}
                className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Waist (cm)</label>
              <input
                type="number"
                step="0.5"
                placeholder="e.g. 81"
                value={entryForm.waist_cm}
                onChange={(e) => setEntryForm({ ...entryForm, waist_cm: e.target.value })}
                className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Arms (cm)</label>
              <input
                type="number"
                step="0.5"
                placeholder="e.g. 37"
                value={entryForm.arms_cm}
                onChange={(e) => setEntryForm({ ...entryForm, arms_cm: e.target.value })}
                className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Thighs (cm)</label>
              <input
                type="number"
                step="0.5"
                placeholder="e.g. 58"
                value={entryForm.thighs_cm}
                onChange={(e) => setEntryForm({ ...entryForm, thighs_cm: e.target.value })}
                className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <input
            type="text"
            placeholder="Muscle observations / notes..."
            value={entryForm.notes}
            onChange={(e) => setEntryForm({ ...entryForm, notes: e.target.value })}
            className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2 text-sm text-white"
          />

          <button
            type="submit"
            className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Save Measurements
          </button>
        </form>

        {/* Daily Intake & Adherence Log */}
        <form
          onSubmit={handleSaveDailyLog}
          className="bg-[#171717] border border-[#262626] rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-red-500" />
            Daily Nutrition &amp; Workout Check-In
          </h2>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Calories Consumed (kcal)</label>
              <input
                type="number"
                placeholder="e.g. 2400"
                value={dailyForm.calories_consumed}
                onChange={(e) =>
                  setDailyForm({ ...dailyForm, calories_consumed: e.target.value })
                }
                className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Protein Consumed (g)</label>
              <input
                type="number"
                placeholder="e.g. 150"
                value={dailyForm.protein_consumed}
                onChange={(e) =>
                  setDailyForm({ ...dailyForm, protein_consumed: e.target.value })
                }
                className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Water Intake (Liters)</label>
              <input
                type="number"
                step="0.2"
                placeholder="e.g. 3.5"
                value={dailyForm.water_consumed}
                onChange={(e) => setDailyForm({ ...dailyForm, water_consumed: e.target.value })}
                className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2.5 bg-[#0A0A0A] border border-[#262626] rounded-lg px-3 py-2.5 w-full cursor-pointer">
                <input
                  type="checkbox"
                  checked={dailyForm.workout_completed}
                  onChange={(e) =>
                    setDailyForm({ ...dailyForm, workout_completed: e.target.checked })
                  }
                  className="accent-red-600 w-4 h-4"
                />
                <span className="text-sm text-white">Completed Today&apos;s Workout</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-[#262626] hover:bg-red-600 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            Save Today&apos;s Log
          </button>

          {/* Progress Photo Upload */}
          <div className="pt-4 border-t border-[#262626]">
            <p className="text-xs font-semibold text-gray-300 mb-2 flex items-center gap-1.5">
              <Camera className="w-4 h-4 text-red-500" />
              Upload Progress Photo (Use same lighting &amp; angle)
            </p>
            <div className="flex gap-2">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                className="flex-1 text-xs text-gray-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[#262626] file:text-white hover:file:bg-[#333333]"
              />
              <button
                type="button"
                onClick={handleUploadPhoto}
                disabled={uploadingPhoto || !photoFile}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg"
              >
                {uploadingPhoto ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Upload'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Charts */}
      {!loading && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-[#171717] border border-[#262626] rounded-2xl p-6">
            <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <Scale className="w-4 h-4 text-red-500" />
              Weight Trend (kg)
            </h3>
            {chartData.weight?.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData.weight}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                    <XAxis dataKey="date" tick={{ fill: '#A3A3A3', fontSize: 11 }} />
                    <YAxis domain={['auto', 'auto']} tick={{ fill: '#A3A3A3', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0A0A0A',
                        borderColor: '#262626',
                        color: '#fff',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="weight_kg"
                      stroke="#DC2626"
                      strokeWidth={3}
                      dot={{ fill: '#DC2626' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-sm text-gray-500 py-16 text-center">
                Log weight entries to visualize your trend.
              </p>
            )}
          </div>

          <div className="bg-[#171717] border border-[#262626] rounded-2xl p-6">
            <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
              <Ruler className="w-4 h-4 text-red-500" />
              Daily Protein &amp; Calorie Adherence
            </h3>
            {chartData.nutrition?.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData.nutrition}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                    <XAxis dataKey="date" tick={{ fill: '#A3A3A3', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#A3A3A3', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0A0A0A',
                        borderColor: '#262626',
                        color: '#fff',
                      }}
                    />
                    <Bar dataKey="protein_consumed" name="Protein (g)" fill="#DC2626" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-sm text-gray-500 py-16 text-center">
                Save daily check-ins to chart your nutrition consistency.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Side-by-Side Photo Comparison */}
      {photoEntries.length > 0 && (
        <div className="bg-[#171717] border border-[#262626] rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Camera className="w-5 h-5 text-red-500" />
            Side-by-Side Photo Comparison
          </h3>

          {photoEntries.length === 1 ? (
            <div className="max-w-xs bg-[#0A0A0A] border border-[#262626] rounded-xl p-3">
              <img
                src={`/${photoEntries[0].photo_path.replace(/^\/+/, '')}`}
                alt="Progress"
                className="w-full h-64 object-contain rounded-lg"
              />
              <p className="text-xs text-gray-400 mt-2">
                {photoEntries[0].date} • {photoEntries[0].weight_kg || '--'} kg
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {[
                { idx: compareLeft, setIdx: setCompareLeft, label: 'Before / Earlier' },
                { idx: compareRight, setIdx: setCompareRight, label: 'Current / Latest' },
              ].map((slot, sIdx) => {
                const entry = photoEntries[slot.idx] || photoEntries[0];
                return (
                  <div key={sIdx} className="bg-[#0A0A0A] border border-[#262626] rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-red-400">{slot.label}</span>
                      <select
                        value={slot.idx}
                        onChange={(e) => slot.setIdx(Number(e.target.value))}
                        className="bg-[#262626] text-white text-xs rounded px-2 py-1"
                      >
                        {photoEntries.map((pe, i) => (
                          <option key={pe.id} value={i}>
                            {pe.date} ({pe.weight_kg || '--'} kg)
                          </option>
                        ))}
                      </select>
                    </div>
                    <img
                      src={`/${entry.photo_path.replace(/^\/+/, '')}`}
                      alt={slot.label}
                      className="w-full h-72 object-contain rounded-lg bg-black"
                    />
                    {entry.notes && <p className="text-xs text-gray-400">{entry.notes}</p>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProgressTracker;
