import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  User,
  Save,
  Trash2,
  ScanLine,
  Activity,
  Scale,
  Flame,
  Loader2,
  AlertTriangle,
} from 'lucide-react';

const ProfilePage = () => {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    age: user?.age || '',
    gender: user?.gender || 'Male',
    height_cm: user?.height_cm || '',
    weight_kg: user?.weight_kg || '',
    fitness_experience: user?.fitness_experience || 'Intermediate',
    primary_goal: user?.primary_goal || 'Muscle Gain',
    workout_location: user?.workout_location || 'Gym',
    workout_days_per_week: user?.workout_days_per_week || 5,
    activity_level: user?.activity_level || 'Moderate',
    dietary_preference: user?.dietary_preference || '',
  });
  const [saving, setSaving] = useState(false);
  const [scanHistory, setScanHistory] = useState([]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    api
      .get('/body-scan/history')
      .then((res) => setScanHistory(res.data || []))
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        age: Number(form.age),
        height_cm: Number(form.height_cm),
        weight_kg: Number(form.weight_kg),
        workout_days_per_week: Number(form.workout_days_per_week),
      };
      const res = await api.put('/users/profile', payload);
      updateProfile(res.data);
      toast.success('Profile updated & metabolic targets recalculated!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await api.delete('/users/account');
      toast.success('Account deleted');
      logout();
      navigate('/');
    } catch {
      toast.error('Failed to delete account');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#171717] border border-[#262626] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-red-600/20 border border-red-500/30 flex items-center justify-center">
            <User className="w-7 h-7 text-red-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{user?.full_name || 'Athlete Profile'}</h1>
            <p className="text-sm text-gray-400">{user?.email}</p>
          </div>
        </div>

        <div className="flex gap-3">
          <div className="bg-[#0A0A0A] border border-[#262626] rounded-xl px-4 py-2.5 text-center">
            <Scale className="w-4 h-4 text-red-500 mx-auto mb-0.5" />
            <p className="text-[11px] text-gray-400">BMI</p>
            <p className="text-sm font-bold text-white">{user?.bmi || '--'}</p>
          </div>
          <div className="bg-[#0A0A0A] border border-[#262626] rounded-xl px-4 py-2.5 text-center">
            <Activity className="w-4 h-4 text-red-500 mx-auto mb-0.5" />
            <p className="text-[11px] text-gray-400">BMR</p>
            <p className="text-sm font-bold text-white">{user?.bmr ? `${Math.round(user.bmr)}` : '--'}</p>
          </div>
          <div className="bg-[#0A0A0A] border border-[#262626] rounded-xl px-4 py-2.5 text-center">
            <Flame className="w-4 h-4 text-red-500 mx-auto mb-0.5" />
            <p className="text-[11px] text-gray-400">TDEE</p>
            <p className="text-sm font-bold text-white">{user?.tdee ? `${Math.round(user.tdee)}` : '--'}</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Edit Profile Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-[#171717] border border-[#262626] rounded-2xl p-6 space-y-4"
        >
          <h2 className="text-lg font-semibold text-white">Personal &amp; Training Settings</h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Full Name</label>
              <input
                type="text"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Age</label>
              <input
                type="number"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Gender</label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2.5 text-sm text-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Height (cm)</label>
              <input
                type="number"
                step="0.5"
                value={form.height_cm}
                onChange={(e) => setForm({ ...form, height_cm: e.target.value })}
                className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Weight (kg)</label>
              <input
                type="number"
                step="0.5"
                value={form.weight_kg}
                onChange={(e) => setForm({ ...form, weight_kg: e.target.value })}
                className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Experience</label>
              <select
                value={form.fitness_experience}
                onChange={(e) => setForm({ ...form, fitness_experience: e.target.value })}
                className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2.5 text-sm text-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Primary Goal</label>
              <select
                value={form.primary_goal}
                onChange={(e) => setForm({ ...form, primary_goal: e.target.value })}
                className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2.5 text-sm text-white"
              >
                <option value="Muscle Gain">Muscle Gain</option>
                <option value="Fat Loss">Fat Loss</option>
                <option value="Body Recomposition">Body Recomposition</option>
                <option value="Strength">Strength</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Workout Location</label>
              <select
                value={form.workout_location}
                onChange={(e) => setForm({ ...form, workout_location: e.target.value })}
                className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2.5 text-sm text-white"
              >
                <option value="Gym">Gym</option>
                <option value="Home">Home</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Workout Days / Week</label>
              <input
                type="number"
                min={1}
                max={7}
                value={form.workout_days_per_week}
                onChange={(e) => setForm({ ...form, workout_days_per_week: e.target.value })}
                className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Activity Level</label>
              <select
                value={form.activity_level}
                onChange={(e) => setForm({ ...form, activity_level: e.target.value })}
                className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2.5 text-sm text-white"
              >
                <option value="Sedentary">Sedentary</option>
                <option value="Light">Light</option>
                <option value="Moderate">Moderate</option>
                <option value="Active">Active</option>
                <option value="Very Active">Very Active</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-400 mb-1">Dietary Preference</label>
            <input
              type="text"
              value={form.dietary_preference}
              onChange={(e) => setForm({ ...form, dietary_preference: e.target.value })}
              className="w-full bg-[#262626] border border-[#404040] rounded-lg px-3 py-2.5 text-sm text-white"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold text-sm rounded-xl transition-all"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Profile Changes
          </button>
        </form>

        {/* Scan History + Danger Zone */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#171717] border border-[#262626] rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <ScanLine className="w-5 h-5 text-red-500" />
              Body Scan History
            </h2>

            {scanHistory.length === 0 ? (
              <p className="text-sm text-gray-400">No scans recorded yet.</p>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto">
                {scanHistory.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between bg-[#0A0A0A] border border-[#262626] rounded-xl px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="text-white font-semibold">
                        Scan #{s.id} ({s.status})
                      </p>
                      <p className="text-gray-400">
                        {s.scan_date} • {s.images?.length || 0} photos{' '}
                        {s.is_demo_mode ? '• Demo' : ''}
                      </p>
                    </div>
                    {s.status === 'completed' && (
                      <Link
                        to="/analysis"
                        state={{ scanId: s.id }}
                        className="px-3 py-1.5 bg-[#262626] hover:bg-red-600 text-white rounded-lg"
                      >
                        View
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-red-950/20 border border-red-500/30 rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-red-400 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Danger Zone
            </h2>
            <p className="text-xs text-gray-400">
              Permanently delete your account, uploaded physique photos, body scans, and logs.
            </p>
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#262626] hover:bg-red-600 text-red-400 hover:text-white text-xs font-semibold rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Delete Account
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg"
                >
                  Confirm Permanent Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-4 py-2 bg-[#262626] text-gray-300 text-xs rounded-lg"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
