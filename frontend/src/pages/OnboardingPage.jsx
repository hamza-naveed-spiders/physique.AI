import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  User,
  Dumbbell,
  Calendar,
  Utensils,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Flame,
  Scale,
  Activity,
  Loader2,
} from 'lucide-react';

const activityMultipliers = {
  Sedentary: 1.2,
  Light: 1.375,
  Moderate: 1.55,
  Active: 1.725,
  'Very Active': 1.9,
};

const OnboardingPage = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    age: user?.age || 22,
    gender: user?.gender || 'Male',
    height_cm: user?.height_cm || 175,
    weight_kg: user?.weight_kg || 72,
    fitness_experience: user?.fitness_experience || 'Intermediate',
    primary_goal: user?.primary_goal || 'Muscle Gain',
    workout_location: user?.workout_location || 'Gym',
    workout_days_per_week: user?.workout_days_per_week || 5,
    activity_level: user?.activity_level || 'Moderate',
    dietary_preference: user?.dietary_preference || 'No Restrictions (Halal / Pakistani)',
  });

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const metrics = useMemo(() => {
    const w = Number(form.weight_kg) || 70;
    const h = Number(form.height_cm) || 175;
    const a = Number(form.age) || 22;
    const bmi = h > 0 ? Number((w / Math.pow(h / 100, 2)).toFixed(1)) : 0;
    const base = 10 * w + 6.25 * h - 5 * a;
    const bmr = Math.round(form.gender === 'Female' ? base - 161 : base + 5);
    const mult = activityMultipliers[form.activity_level] || 1.55;
    const tdee = Math.round(bmr * mult);
    return { bmi, bmr, tdee };
  }, [form]);

  const validateStep = () => {
    if (step === 1) {
      if (!form.full_name.trim()) {
        toast.error('Please enter your full name');
        return false;
      }
      if (form.age < 13 || form.age > 95) {
        toast.error('Age must be between 13 and 95');
        return false;
      }
      if (form.height_cm < 100 || form.height_cm > 250) {
        toast.error('Height must be between 100 and 250 cm');
        return false;
      }
      if (form.weight_kg < 30 || form.weight_kg > 250) {
        toast.error('Weight must be between 30 and 250 kg');
        return false;
      }
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep()) setStep((s) => Math.min(5, s + 1));
  };

  const prevStep = () => setStep((s) => Math.max(1, s - 1));

  const handleComplete = async () => {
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
      toast.success('Profile saved! Let’s scan your physique next.');
      navigate('/body-scan');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const stepMeta = [
    { num: 1, title: 'Personal Info', icon: User },
    { num: 2, title: 'Experience & Goal', icon: Dumbbell },
    { num: 3, title: 'Workout Schedule', icon: Calendar },
    { num: 4, title: 'Nutrition Prefs', icon: Utensils },
    { num: 5, title: 'Summary', icon: CheckCircle2 },
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white py-10 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-3">
            <div className="w-9 h-9 bg-red-600 rounded-lg flex items-center justify-center font-bold">
              P
            </div>
            <span className="text-xl font-bold">
              Physique<span className="text-red-500">AI</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold">Personalize Your Coaching</h1>
          <p className="text-gray-400 text-sm mt-1">
            Step {step} of 5 — Used to calculate your metabolic targets and training split
          </p>
        </div>

        {/* Progress Stepper */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            {stepMeta.map((s) => (
              <div key={s.num} className="flex flex-col items-center flex-1">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border transition-all ${
                    step >= s.num
                      ? 'bg-red-600 border-red-500 text-white'
                      : 'bg-[#171717] border-[#262626] text-gray-500'
                  }`}
                >
                  <s.icon className="w-4 h-4" />
                </div>
                <span
                  className={`text-[11px] mt-1.5 hidden sm:block ${
                    step >= s.num ? 'text-white font-medium' : 'text-gray-500'
                  }`}
                >
                  {s.title}
                </span>
              </div>
            ))}
          </div>
          <div className="h-2 bg-[#171717] rounded-full overflow-hidden border border-[#262626]">
            <div
              className="h-full bg-red-600 transition-all duration-300"
              style={{ width: `${(step / 5) * 100}%` }}
            />
          </div>
        </div>

        {/* Card */}
        <div className="bg-[#171717] border border-[#262626] rounded-2xl p-6 sm:p-8 shadow-xl">
          {step === 1 && (
            <div className="space-y-5">
              <div className="flex items-center gap-3 pb-4 border-b border-[#262626]">
                <User className="w-5 h-5 text-red-500" />
                <h2 className="text-xl font-semibold">Personal Biometrics</h2>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={form.full_name}
                  onChange={(e) => handleChange('full_name', e.target.value)}
                  className="w-full bg-[#262626] border border-[#404040] rounded-lg px-4 py-3 text-white focus:border-red-500 focus:outline-none"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-300 mb-1.5">Age</label>
                  <input
                    type="number"
                    min={13}
                    max={95}
                    value={form.age}
                    onChange={(e) => handleChange('age', e.target.value)}
                    className="w-full bg-[#262626] border border-[#404040] rounded-lg px-4 py-3 text-white focus:border-red-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-300 mb-1.5">Gender</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Male', 'Female'].map((g) => (
                      <button
                        type="button"
                        key={g}
                        onClick={() => handleChange('gender', g)}
                        className={`py-3 rounded-lg font-medium text-sm border transition-all ${
                          form.gender === g
                            ? 'bg-red-600/20 border-red-500 text-white'
                            : 'bg-[#262626] border-[#404040] text-gray-400 hover:text-white'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-300 mb-1.5">Height (cm)</label>
                  <input
                    type="number"
                    min={100}
                    max={250}
                    step="0.5"
                    value={form.height_cm}
                    onChange={(e) => handleChange('height_cm', e.target.value)}
                    className="w-full bg-[#262626] border border-[#404040] rounded-lg px-4 py-3 text-white focus:border-red-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-300 mb-1.5">Current Weight (kg)</label>
                  <input
                    type="number"
                    min={30}
                    max={250}
                    step="0.5"
                    value={form.weight_kg}
                    onChange={(e) => handleChange('weight_kg', e.target.value)}
                    className="w-full bg-[#262626] border border-[#404040] rounded-lg px-4 py-3 text-white focus:border-red-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-[#262626]">
                <Dumbbell className="w-5 h-5 text-red-500" />
                <h2 className="text-xl font-semibold">Fitness Background & Primary Goal</h2>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Fitness Experience (Starting classification)
                </label>
                <div className="grid sm:grid-cols-3 gap-3">
                  {[
                    { val: 'Beginner', desc: '0–1 year consistent lifting' },
                    { val: 'Intermediate', desc: '1–3 years progressive overload' },
                    { val: 'Advanced', desc: '3+ years structured training' },
                  ].map((exp) => (
                    <button
                      type="button"
                      key={exp.val}
                      onClick={() => handleChange('fitness_experience', exp.val)}
                      className={`p-4 rounded-xl text-left border transition-all ${
                        form.fitness_experience === exp.val
                          ? 'bg-red-600/15 border-red-500 text-white'
                          : 'bg-[#262626] border-[#404040] text-gray-300 hover:border-gray-500'
                      }`}
                    >
                      <p className="font-semibold text-sm">{exp.val}</p>
                      <p className="text-xs text-gray-400 mt-1">{exp.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">Primary Physique Goal</label>
                <div className="grid sm:grid-cols-2 gap-3">
                  {[
                    { val: 'Muscle Gain', desc: 'Lean calorie surplus for hypertrophy' },
                    { val: 'Fat Loss', desc: 'Controlled deficit preserving lean mass' },
                    { val: 'Body Recomposition', desc: 'Maintenance calories, high protein' },
                    { val: 'Strength', desc: 'Compound strength & power progression' },
                  ].map((goal) => (
                    <button
                      type="button"
                      key={goal.val}
                      onClick={() => handleChange('primary_goal', goal.val)}
                      className={`p-4 rounded-xl text-left border transition-all ${
                        form.primary_goal === goal.val
                          ? 'bg-red-600/15 border-red-500 text-white'
                          : 'bg-[#262626] border-[#404040] text-gray-300 hover:border-gray-500'
                      }`}
                    >
                      <p className="font-semibold text-sm">{goal.val}</p>
                      <p className="text-xs text-gray-400 mt-1">{goal.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-[#262626]">
                <Calendar className="w-5 h-5 text-red-500" />
                <h2 className="text-xl font-semibold">Training Environment & Availability</h2>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">Where Do You Train?</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { val: 'Gym', desc: 'Full commercial gym equipment' },
                    { val: 'Home', desc: 'Dumbbells, bands & bodyweight' },
                  ].map((loc) => (
                    <button
                      type="button"
                      key={loc.val}
                      onClick={() => handleChange('workout_location', loc.val)}
                      className={`p-4 rounded-xl text-left border transition-all ${
                        form.workout_location === loc.val
                          ? 'bg-red-600/15 border-red-500 text-white'
                          : 'bg-[#262626] border-[#404040] text-gray-300'
                      }`}
                    >
                      <p className="font-semibold text-sm">{loc.val} Workout</p>
                      <p className="text-xs text-gray-400 mt-1">{loc.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  Available Workout Days Per Week:{' '}
                  <span className="text-red-500 font-bold">{form.workout_days_per_week} days</span>
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {[2, 3, 4, 5, 6].map((d) => (
                    <button
                      type="button"
                      key={d}
                      onClick={() => handleChange('workout_days_per_week', d)}
                      className={`py-3 rounded-lg font-semibold text-sm border transition-all ${
                        Number(form.workout_days_per_week) === d
                          ? 'bg-red-600 border-red-500 text-white'
                          : 'bg-[#262626] border-[#404040] text-gray-400 hover:text-white'
                      }`}
                    >
                      {d} Days
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">Daily Activity Level</label>
                <select
                  value={form.activity_level}
                  onChange={(e) => handleChange('activity_level', e.target.value)}
                  className="w-full bg-[#262626] border border-[#404040] rounded-lg px-4 py-3 text-white focus:border-red-500 focus:outline-none"
                >
                  <option value="Sedentary">Sedentary (Desk job, minimal walking)</option>
                  <option value="Light">Light (Light walking 1-2x/week)</option>
                  <option value="Moderate">Moderate (Active lifestyle / 3-5 workouts)</option>
                  <option value="Active">Active (Physical job or intense 5-6x training)</option>
                  <option value="Very Active">Very Active (Athlete / twice-daily activity)</option>
                </select>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-[#262626]">
                <Utensils className="w-5 h-5 text-red-500" />
                <h2 className="text-xl font-semibold">Dietary Preferences</h2>
              </div>

              <div>
                <label className="block text-sm text-gray-300 mb-2">Select Diet Style</label>
                <div className="grid sm:grid-cols-2 gap-3">
                  {[
                    'No Restrictions (Halal / Pakistani)',
                    'High-Protein Desi Budget',
                    'Vegetarian / Eggitarian',
                    'Lactose-Free',
                  ].map((pref) => (
                    <button
                      type="button"
                      key={pref}
                      onClick={() => handleChange('dietary_preference', pref)}
                      className={`p-4 rounded-xl text-left border transition-all ${
                        form.dietary_preference === pref
                          ? 'bg-red-600/15 border-red-500 text-white'
                          : 'bg-[#262626] border-[#404040] text-gray-300'
                      }`}
                    >
                      <p className="font-semibold text-sm">{pref}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-[#0A0A0A] border border-[#262626] rounded-xl p-4 text-xs text-gray-400">
                PhysiqueAI prioritizes affordable local staples like eggs, chicken, daal, roti,
                brown/white rice, oats, bananas, milk, and yogurt—and lets you swap any item.
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-[#262626]">
                <CheckCircle2 className="w-5 h-5 text-red-500" />
                <h2 className="text-xl font-semibold">Your Estimated Metabolic Profile</h2>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-[#0A0A0A] border border-[#262626] rounded-xl p-4 text-center">
                  <Scale className="w-5 h-5 text-red-500 mx-auto mb-2" />
                  <p className="text-xs text-gray-400">BMI</p>
                  <p className="text-2xl font-bold text-white mt-1">{metrics.bmi}</p>
                </div>
                <div className="bg-[#0A0A0A] border border-[#262626] rounded-xl p-4 text-center">
                  <Activity className="w-5 h-5 text-red-500 mx-auto mb-2" />
                  <p className="text-xs text-gray-400">Estimated BMR</p>
                  <p className="text-2xl font-bold text-white mt-1">{metrics.bmr} kcal</p>
                </div>
                <div className="bg-[#0A0A0A] border border-[#262626] rounded-xl p-4 text-center">
                  <Flame className="w-5 h-5 text-red-500 mx-auto mb-2" />
                  <p className="text-xs text-gray-400">Maintenance (TDEE)</p>
                  <p className="text-2xl font-bold text-white mt-1">{metrics.tdee} kcal</p>
                </div>
              </div>

              <div className="bg-[#0A0A0A] border border-[#262626] rounded-xl p-4 grid sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-400">Goal:</span>{' '}
                  <span className="text-white font-medium">{form.primary_goal}</span>
                </div>
                <div>
                  <span className="text-gray-400">Experience:</span>{' '}
                  <span className="text-white font-medium">{form.fitness_experience}</span>
                </div>
                <div>
                  <span className="text-gray-400">Schedule:</span>{' '}
                  <span className="text-white font-medium">
                    {form.workout_days_per_week} days/wk ({form.workout_location})
                  </span>
                </div>
                <div>
                  <span className="text-gray-400">Diet:</span>{' '}
                  <span className="text-white font-medium">{form.dietary_preference}</span>
                </div>
              </div>
            </div>
          )}

          {/* Footer Buttons */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-[#262626]">
            {step > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#262626] hover:bg-[#333333] text-white rounded-lg font-medium text-sm transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
            ) : (
              <div />
            )}

            {step < 5 ? (
              <button
                type="button"
                onClick={nextStep}
                className="flex items-center gap-2 px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-sm transition-all"
              >
                Next
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleComplete}
                disabled={saving}
                className="flex items-center gap-2 px-7 py-3 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white rounded-lg font-semibold text-sm transition-all shadow-lg shadow-red-600/20"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    Complete Profile &amp; Start Body Scan
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
