import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import StatsCard from '../components/StatsCard';
import toast from 'react-hot-toast';
import {
  Flame,
  Beef,
  Droplets,
  CheckCircle2,
  ScanLine,
  Dumbbell,
  TrendingUp,
  Activity,
  ArrowRight,
  AlertTriangle,
  Calendar,
} from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [completedToday, setCompletedToday] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [statsRes, workoutRes, completedRes] = await Promise.allSettled([
        api.get('/users/dashboard-stats'),
        api.get('/workout/active'),
        api.get('/workout/completed-today'),
      ]);

      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);
      if (workoutRes.status === 'fulfilled') setActiveWorkout(workoutRes.value.data);
      if (completedRes.status === 'fulfilled') {
        setCompletedToday(completedRes.value.data.completed_exercises || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleToggleComplete = async (exercise) => {
    try {
      await api.put(`/workout/exercise/${exercise.id}/complete`);
      setCompletedToday((prev) =>
        prev.includes(exercise.exercise_name) ? prev : [...prev, exercise.exercise_name]
      );
      toast.success(`Logged ${exercise.exercise_name}`);
    } catch {
      toast.error('Could not log exercise');
    }
  };

  const todayDayIndex = new Date().getDay(); // 0=Sun..6=Sat -> map to 1..7
  const mappedDayNumber = todayDayIndex === 0 ? 7 : todayDayIndex;
  const todaysWorkoutDay =
    activeWorkout?.days?.find((d) => d.day_number === mappedDayNumber) ||
    activeWorkout?.days?.[0] ||
    null;

  const totalExercisesToday = todaysWorkoutDay?.exercises?.length || 0;
  const doneExercisesToday = todaysWorkoutDay
    ? todaysWorkoutDay.exercises.filter((e) => completedToday.includes(e.exercise_name)).length
    : 0;
  const completionPct =
    totalExercisesToday > 0 ? Math.round((doneExercisesToday / totalExercisesToday) * 100) : 0;

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-24 bg-[#171717] rounded-xl" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-[#171717] rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#171717] via-[#1c1010] to-[#171717] border border-[#262626] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-red-500 mb-1">
            PhysiqueAI Command Center
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Welcome back, {user?.full_name || 'Athlete'}
          </h1>
          <p className="text-sm text-gray-400 mt-1">
            Goal: <span className="text-white font-medium">{user?.primary_goal || 'Muscle Gain'}</span>{' '}
            • Experience:{' '}
            <span className="text-white font-medium">{user?.fitness_experience || 'Intermediate'}</span>{' '}
            • BMI: <span className="text-white font-medium">{user?.bmi || '--'}</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/body-scan"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg transition-all shadow-lg shadow-red-600/20"
          >
            <ScanLine className="w-4 h-4" />
            New Body Scan
          </Link>
          <Link
            to="/chatbot"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#262626] hover:bg-[#333333] text-white text-sm font-semibold rounded-lg transition-all"
          >
            Ask AI Coach
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          icon={Flame}
          title="Daily Calorie Target"
          value={`${Math.round(stats?.daily_calorie_target || user?.tdee || 0)} kcal`}
          subtitle={`Consumed today: ${Math.round(stats?.today?.calories_consumed || 0)} kcal`}
          color="red"
        />
        <StatsCard
          icon={Beef}
          title="Daily Protein Target"
          value={`${Math.round(stats?.daily_protein_target || (user?.weight_kg ? user.weight_kg * 2 : 140))} g`}
          subtitle={`Logged today: ${Math.round(stats?.today?.protein_consumed || 0)} g`}
          color="orange"
        />
        <StatsCard
          icon={Droplets}
          title="Water Intake"
          value={`${stats?.today?.water_consumed || 0} / 3.5 L`}
          subtitle="Stay hydrated for recovery"
          color="blue"
        />
        <StatsCard
          icon={CheckCircle2}
          title="Today's Completion"
          value={`${completionPct}%`}
          subtitle={`${doneExercisesToday} of ${totalExercisesToday} exercises done`}
          color="green"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Today's Workout */}
        <div className="lg:col-span-2 bg-[#171717] border border-[#262626] rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <Dumbbell className="w-5 h-5 text-red-500" />
              <h2 className="text-lg font-semibold text-white">
                {todaysWorkoutDay ? todaysWorkoutDay.day_name : "Today's Workout"}
              </h2>
            </div>
            <Link
              to="/workout"
              className="text-xs font-medium text-red-500 hover:text-red-400 flex items-center gap-1"
            >
              Full Schedule <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!activeWorkout ? (
            <div className="bg-[#0A0A0A] border border-[#262626] rounded-xl p-8 text-center">
              <Dumbbell className="w-10 h-10 text-red-500/60 mx-auto mb-3" />
              <p className="text-white font-medium mb-1">No Active Workout Plan Yet</p>
              <p className="text-sm text-gray-400 mb-4">
                Complete your AI Body Scan or generate a personalized Push/Pull/Legs plan now.
              </p>
              <div className="flex justify-center gap-3">
                <Link
                  to="/body-scan"
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg"
                >
                  Start Body Scan
                </Link>
                <Link
                  to="/workout"
                  className="px-4 py-2 bg-[#262626] hover:bg-[#333333] text-white text-sm font-semibold rounded-lg"
                >
                  Go to Workout Plan
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {todaysWorkoutDay?.exercises?.map((ex) => {
                const isDone = completedToday.includes(ex.exercise_name);
                return (
                  <div
                    key={ex.id}
                    className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                      isDone
                        ? 'bg-green-500/5 border-green-500/30'
                        : 'bg-[#0A0A0A] border-[#262626] hover:border-red-500/30'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleToggleComplete(ex)}
                        className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${
                          isDone
                            ? 'bg-green-600 border-green-500 text-white'
                            : 'border-[#404040] hover:border-red-500'
                        }`}
                      >
                        {isDone && <CheckCircle2 className="w-4 h-4" />}
                      </button>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className={`text-sm font-semibold ${isDone ? 'line-through text-gray-400' : 'text-white'}`}>
                            {ex.exercise_name}
                          </p>
                          {ex.priority_muscle && (
                            <span className="px-2 py-0.5 text-[10px] font-semibold bg-red-600/20 text-red-400 border border-red-500/30 rounded-full">
                              Priority
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400">
                          {ex.target_muscle} • {ex.sets} sets × {ex.reps} reps • {ex.rest_seconds}s rest
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`/exercises?q=${encodeURIComponent(ex.exercise_name)}`}
                      className="text-xs px-3 py-1.5 bg-[#262626] hover:bg-red-600 text-gray-300 hover:text-white rounded-lg transition-colors"
                    >
                      3D Demo
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Priority Weak Points + Quick Actions */}
        <div className="space-y-6">
          {/* Weak Points */}
          <div className="bg-[#171717] border border-[#262626] rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <h2 className="text-lg font-semibold text-white">Focus Muscle Groups</h2>
              </div>
              <Link to="/analysis" className="text-xs text-red-500 hover:text-red-400">
                Full Report
              </Link>
            </div>

            {stats?.weak_points?.length > 0 ? (
              <div className="space-y-2.5">
                {stats.weak_points.slice(0, 4).map((wp, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between bg-[#0A0A0A] border border-[#262626] rounded-lg px-3.5 py-2.5"
                  >
                    <div>
                      <p className="text-sm font-medium text-white">
                        {wp.sub_group || wp.muscle_group}
                      </p>
                      <p className="text-xs text-gray-500">{wp.muscle_group}</p>
                    </div>
                    <span className="px-2 py-0.5 text-xs font-semibold rounded bg-red-600/20 text-red-400">
                      Priority {wp.priority}/5
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-gray-400 bg-[#0A0A0A] border border-[#262626] rounded-lg p-4">
                No completed body scan yet. Upload your 7 poses to identify high-priority muscle
                groups.
              </div>
            )}
          </div>

          {/* Weekly Schedule Mini Overview */}
          <div className="bg-[#171717] border border-[#262626] rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-red-500" />
              <h2 className="text-lg font-semibold text-white">Quick Actions</h2>
            </div>
            <div className="space-y-2.5">
              <Link
                to="/nutrition"
                className="flex items-center justify-between p-3 bg-[#0A0A0A] hover:bg-[#262626] border border-[#262626] rounded-lg transition-colors"
              >
                <span className="text-sm font-medium text-white">Pakistani Diet &amp; Macros</span>
                <ArrowRight className="w-4 h-4 text-red-500" />
              </Link>
              <Link
                to="/progress"
                className="flex items-center justify-between p-3 bg-[#0A0A0A] hover:bg-[#262626] border border-[#262626] rounded-lg transition-colors"
              >
                <span className="text-sm font-medium text-white">Log Weight &amp; Progress</span>
                <TrendingUp className="w-4 h-4 text-red-500" />
              </Link>
              <Link
                to="/exercises"
                className="flex items-center justify-between p-3 bg-[#0A0A0A] hover:bg-[#262626] border border-[#262626] rounded-lg transition-colors"
              >
                <span className="text-sm font-medium text-white">3D Exercise Library</span>
                <Activity className="w-4 h-4 text-red-500" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
