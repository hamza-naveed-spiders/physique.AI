import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Flame, Activity, Info, Plus, Trash2, Calculator } from 'lucide-react';

const ACTIVITIES = [
  { value: 'Weightlifting', label: 'Weightlifting / Strength Training' },
  { value: 'Running', label: 'Running / Treadmill Jog' },
  { value: 'Walking', label: 'Walking / Incline Treadmill' },
  { value: 'Cycling', label: 'Cycling / Stationary Bike' },
  { value: 'Swimming', label: 'Swimming' },
  { value: 'HIIT', label: 'HIIT / Conditioning' },
  { value: 'Sports', label: 'Sports (Cricket, Football, Badminton)' },
];

const CalorieCalculator = () => {
  const { user } = useAuth();
  const [activityType, setActivityType] = useState('Weightlifting');
  const [duration, setDuration] = useState(60);
  const [intensity, setIntensity] = useState('moderate');
  const [weightKg, setWeightKg] = useState(user?.weight_kg || 75);
  const [result, setResult] = useState(null);
  const [logs, setLogs] = useState([]);
  const [calculating, setCalculating] = useState(false);

  const handleCalculate = async (e) => {
    e.preventDefault();
    if (duration <= 0 || weightKg <= 0) {
      toast.error('Duration and body weight must be positive');
      return;
    }

    setCalculating(true);
    try {
      const res = await api.post('/calories/calculate', {
        activity_type: activityType,
        duration_minutes: Number(duration),
        intensity,
        body_weight_kg: Number(weightKg),
      });
      setResult(res.data);
      setLogs((prev) => [{ ...res.data, id: Date.now() }, ...prev]);
      toast.success(`Estimated ${res.data.calories_burned} kcal burned`);
    } catch {
      toast.error('Calculation failed');
    } finally {
      setCalculating(false);
    }
  };

  const totalSessionBurn = logs.reduce((s, l) => s + l.calories_burned, 0);
  const baseTdee = Math.round(user?.tdee || 2300);
  const totalDailyExpenditure = Math.round(baseTdee + totalSessionBurn);

  return (
    <div className="space-y-6">
      <div className="bg-[#171717] border border-[#262626] rounded-2xl p-6">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-red-500 uppercase tracking-wider mb-1">
          <Flame className="w-4 h-4" />
          MET Activity Expenditure
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Calories Burn Calculator</h1>
        <p className="text-sm text-gray-400 mt-1">
          Estimate exercise calorie expenditure separately from your baseline daily metabolism.
        </p>
      </div>

      {/* Accuracy Disclaimer */}
      <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 flex items-start gap-3 text-xs sm:text-sm text-yellow-200">
        <Info className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
        <p>
          <span className="font-semibold">Approximate Estimates Only:</span> Calorie-burn numbers
          use Metabolic Equivalent of Task (MET) formulas and body weight. Actual energy burn varies
          with heart rate, muscle mass, and rest intervals. Do not perform excessive cardio just to
          chase a calorie-burn number.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Form */}
        <form
          onSubmit={handleCalculate}
          className="lg:col-span-5 bg-[#171717] border border-[#262626] rounded-2xl p-6 space-y-5"
        >
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <Calculator className="w-5 h-5 text-red-500" />
            Activity Details
          </h2>

          <div>
            <label className="block text-sm text-gray-300 mb-1.5">Activity Type</label>
            <select
              value={activityType}
              onChange={(e) => setActivityType(e.target.value)}
              className="w-full bg-[#262626] border border-[#404040] rounded-lg px-4 py-3 text-white text-sm focus:border-red-500 focus:outline-none"
            >
              {ACTIVITIES.map((act) => (
                <option key={act.value} value={act.value}>
                  {act.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1.5">
              Duration: <span className="text-red-500 font-bold">{duration} minutes</span>
            </label>
            <input
              type="range"
              min={5}
              max={180}
              step={5}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full accent-red-600"
            />
            <div className="flex justify-between text-[11px] text-gray-500 mt-1">
              <span>5 min</span>
              <span>60 min</span>
              <span>120 min</span>
              <span>180 min</span>
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">Intensity</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: 'low', label: 'Light' },
                { val: 'moderate', label: 'Moderate' },
                { val: 'high', label: 'Vigorous' },
              ].map((intOpt) => (
                <button
                  type="button"
                  key={intOpt.val}
                  onClick={() => setIntensity(intOpt.val)}
                  className={`py-2.5 rounded-lg text-xs font-semibold border transition-all ${
                    intensity === intOpt.val
                      ? 'bg-red-600 border-red-500 text-white'
                      : 'bg-[#262626] border-[#404040] text-gray-400 hover:text-white'
                  }`}
                >
                  {intOpt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-1.5">Body Weight (kg)</label>
            <input
              type="number"
              min={30}
              max={250}
              step="0.5"
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full bg-[#262626] border border-[#404040] rounded-lg px-4 py-3 text-white text-sm focus:border-red-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={calculating}
            className="w-full flex items-center justify-center gap-2 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold text-sm rounded-xl transition-all"
          >
            <Plus className="w-4 h-4" />
            {calculating ? 'Calculating...' : 'Calculate & Add Activity'}
          </button>
        </form>

        {/* Results & Activity Log */}
        <div className="lg:col-span-7 space-y-6">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="bg-[#171717] border border-red-500/30 rounded-xl p-5">
              <p className="text-xs text-gray-400">Last Activity Burn</p>
              <p className="text-3xl font-extrabold text-red-500 mt-1">
                {result ? `${result.calories_burned}` : '0'}{' '}
                <span className="text-sm font-normal text-gray-400">kcal</span>
              </p>
              <p className="text-[11px] text-gray-500 mt-1">
                MET factor: {result ? result.met_value : '--'}
              </p>
            </div>

            <div className="bg-[#171717] border border-[#262626] rounded-xl p-5">
              <p className="text-xs text-gray-400">Exercise Burn Today</p>
              <p className="text-3xl font-extrabold text-white mt-1">
                {Math.round(totalSessionBurn)}{' '}
                <span className="text-sm font-normal text-gray-400">kcal</span>
              </p>
              <p className="text-[11px] text-gray-500 mt-1">{logs.length} session(s) logged</p>
            </div>

            <div className="bg-[#171717] border border-[#262626] rounded-xl p-5">
              <p className="text-xs text-gray-400">Total Daily Expenditure</p>
              <p className="text-3xl font-extrabold text-green-400 mt-1">
                {totalDailyExpenditure}{' '}
                <span className="text-sm font-normal text-gray-400">kcal</span>
              </p>
              <p className="text-[11px] text-gray-500 mt-1">Base TDEE ({baseTdee}) + Exercise</p>
            </div>
          </div>

          <div className="bg-[#171717] border border-[#262626] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-red-500" />
                Session Activity Breakdown
              </h3>
              {logs.length > 0 && (
                <button
                  onClick={() => setLogs([])}
                  className="text-xs text-gray-400 hover:text-red-400"
                >
                  Clear Log
                </button>
              )}
            </div>

            {logs.length === 0 ? (
              <p className="text-sm text-gray-500 py-8 text-center">
                Calculate an activity on the left to see your session calorie breakdown.
              </p>
            ) : (
              <div className="space-y-2.5">
                {logs.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between bg-[#0A0A0A] border border-[#262626] rounded-xl px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="text-white font-semibold">{item.activity_type}</p>
                      <p className="text-xs text-gray-400">
                        {item.duration_minutes} min • {item.intensity} intensity • MET{' '}
                        {item.met_value}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-red-400 font-bold">{item.calories_burned} kcal</span>
                      <button
                        onClick={() => setLogs((prev) => prev.filter((l) => l.id !== item.id))}
                        className="text-gray-500 hover:text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalorieCalculator;
