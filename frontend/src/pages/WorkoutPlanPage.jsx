import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  Dumbbell,
  RefreshCw,
  CheckCircle2,
  Clock,
  Play,
  Flame,
  AlertCircle,
  Loader2,
  Sparkles,
} from 'lucide-react';

const WorkoutPlanPage = () => {
  const [plan, setPlan] = useState(null);
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [completedToday, setCompletedToday] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [planType, setPlanType] = useState('PPL');

  useEffect(() => {
    loadPlan();
  }, []);

  const loadPlan = async () => {
    setLoading(true);
    try {
      const [planRes, doneRes] = await Promise.allSettled([
        api.get('/workout/active'),
        api.get('/workout/completed-today'),
      ]);
      if (planRes.status === 'fulfilled') {
        setPlan(planRes.value.data);
      } else {
        setPlan(null);
      }
      if (doneRes.status === 'fulfilled') {
        setCompletedToday(doneRes.value.data.completed_exercises || []);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await api.post('/workout/generate', { plan_type: planType });
      setPlan(res.data);
      setSelectedDayIdx(0);
      toast.success('Personalized workout plan generated from your profile & body scan!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to generate workout plan');
    } finally {
      setGenerating(false);
    }
  };

  const handleCompleteExercise = async (exercise) => {
    try {
      await api.put(`/workout/exercise/${exercise.id}/complete`);
      setCompletedToday((prev) =>
        prev.includes(exercise.exercise_name) ? prev : [...prev, exercise.exercise_name]
      );
      toast.success(`Completed: ${exercise.exercise_name}`);
    } catch {
      toast.error('Failed to mark exercise complete');
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-28 bg-[#171717] rounded-2xl" />
        <div className="h-96 bg-[#171717] rounded-2xl" />
      </div>
    );
  }

  const days = plan?.days || [];
  const activeDay = days[selectedDayIdx] || null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#171717] border border-[#262626] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-red-500 uppercase tracking-wider mb-1">
            <Dumbbell className="w-4 h-4" />
            Adaptive Training Split
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Personalized Workout Plan
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Tailored around your body scan priority areas, experience level, and weekly
            availability.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={planType}
            onChange={(e) => setPlanType(e.target.value)}
            className="bg-[#262626] border border-[#404040] text-white text-sm rounded-lg px-3 py-2.5 focus:outline-none focus:border-red-500"
          >
            <option value="PPL">Push / Pull / Legs</option>
            <option value="Upper-Lower">Upper / Lower</option>
            <option value="Full-Body">Full Body</option>
          </select>

          <button
            onClick={handleGenerate}
            disabled={generating}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-all shadow-lg shadow-red-600/20"
          >
            {generating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                {plan ? 'Regenerate Plan' : 'Generate Plan'}
              </>
            )}
          </button>
        </div>
      </div>

      {!plan ? (
        <div className="bg-[#171717] border border-[#262626] rounded-2xl p-10 text-center max-w-xl mx-auto">
          <Sparkles className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Ready to Build Your Program?</h2>
          <p className="text-sm text-gray-400 mb-6">
            Click Generate Plan above to create a Push/Pull/Legs schedule tailored to your body
            analysis and available days.
          </p>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl"
          >
            {generating ? 'Generating...' : 'Generate My Workout Plan'}
          </button>
        </div>
      ) : (
        <>
          {/* Day Selector Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {days.map((day, idx) => (
              <button
                key={day.id}
                onClick={() => setSelectedDayIdx(idx)}
                className={`px-4 py-3 rounded-xl text-left border flex-shrink-0 transition-all min-w-[140px] ${
                  selectedDayIdx === idx
                    ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-600/20'
                    : 'bg-[#171717] border-[#262626] text-gray-400 hover:text-white hover:border-[#404040]'
                }`}
              >
                <p className="text-[11px] uppercase tracking-wider opacity-80">
                  Day {day.day_number} • {day.day_type}
                </p>
                <p className="text-sm font-semibold truncate mt-0.5">{day.day_name}</p>
              </button>
            ))}
          </div>

          {/* Active Day Exercises */}
          {activeDay && (
            <div className="bg-[#171717] border border-[#262626] rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#262626]">
                <div>
                  <h2 className="text-xl font-bold text-white">{activeDay.day_name}</h2>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Split Focus: <span className="text-red-400 font-medium">{activeDay.day_type}</span> •{' '}
                    {activeDay.exercises?.length || 0} exercises
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-600/15 text-red-400 border border-red-500/30">
                  {plan.plan_type} Program
                </span>
              </div>

              {activeDay.exercises?.length === 0 ? (
                <div className="py-10 text-center text-gray-400 text-sm">
                  Rest &amp; Active Recovery Day — focus on hydration, protein, light walking, and
                  7–9 hours of sleep.
                </div>
              ) : (
                <div className="space-y-4">
                  {activeDay.exercises.map((ex, index) => {
                    const isDone = completedToday.includes(ex.exercise_name);
                    return (
                      <div
                        key={ex.id}
                        className={`rounded-xl border p-5 transition-all ${
                          isDone
                            ? 'bg-green-500/5 border-green-500/30'
                            : 'bg-[#0A0A0A] border-[#262626] hover:border-red-500/30'
                        }`}
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="flex items-start gap-3.5">
                            <button
                              type="button"
                              onClick={() => handleCompleteExercise(ex)}
                              className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center flex-shrink-0 transition-colors ${
                                isDone
                                  ? 'bg-green-600 border-green-500 text-white'
                                  : 'border-[#404040] hover:border-red-500'
                              }`}
                              title="Mark as completed"
                            >
                              {isDone && <CheckCircle2 className="w-4 h-4" />}
                            </button>

                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold text-gray-500">
                                  #{index + 1}
                                </span>
                                <h3
                                  className={`text-base font-bold ${
                                    isDone ? 'line-through text-gray-400' : 'text-white'
                                  }`}
                                >
                                  {ex.exercise_name}
                                </h3>
                                {ex.priority_muscle && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold bg-red-600/20 text-red-400 border border-red-500/30 rounded-full">
                                    <Flame className="w-3 h-3" />
                                    Priority Target
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-red-400 font-medium mt-1">
                                Target Muscle: {ex.target_muscle}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-3">
                            <div className="bg-[#171717] border border-[#262626] rounded-lg px-3 py-1.5 text-xs">
                              <span className="text-gray-400">Volume: </span>
                              <span className="text-white font-semibold">
                                {ex.sets} × {ex.reps}
                              </span>
                            </div>
                            <div className="bg-[#171717] border border-[#262626] rounded-lg px-3 py-1.5 text-xs flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-red-500" />
                              <span className="text-white font-semibold">{ex.rest_seconds}s</span>
                            </div>
                            <Link
                              to={`/exercises?q=${encodeURIComponent(ex.exercise_name)}`}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition-colors"
                            >
                              <Play className="w-3.5 h-3.5" />
                              3D Demo
                            </Link>
                          </div>
                        </div>

                        {(ex.technique_notes || ex.common_mistakes) && (
                          <div className="grid sm:grid-cols-2 gap-3 mt-4 pt-3 border-t border-[#1f1f1f] text-xs">
                            {ex.technique_notes && (
                              <div className="text-gray-300">
                                <span className="text-green-400 font-semibold">Proper Form: </span>
                                {ex.technique_notes}
                              </div>
                            )}
                            {ex.common_mistakes && (
                              <div className="text-gray-400 flex items-start gap-1.5">
                                <AlertCircle className="w-3.5 h-3.5 text-red-500 flex-shrink-0 mt-0.5" />
                                <span>
                                  <span className="text-red-400 font-semibold">Avoid: </span>
                                  {ex.common_mistakes}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default WorkoutPlanPage;
