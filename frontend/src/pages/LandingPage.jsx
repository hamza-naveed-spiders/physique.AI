import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  ScanLine,
  Dumbbell,
  Apple,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Camera,
  Cpu,
  Target,
  Activity,
  ChevronRight,
} from 'lucide-react';

const features = [
  {
    icon: ScanLine,
    title: 'AI Body Pose Analysis',
    desc: 'Upload 7 standard bodybuilding poses. Our Vision AI evaluates symmetry, chest, delts, back, arms, and leg proportions honestly.',
  },
  {
    icon: Dumbbell,
    title: '3D Exercise Demonstrations',
    desc: 'Interactive 3D anatomical demonstrations highlighting target muscles, proper grip, range of motion, breathing, and common mistakes.',
  },
  {
    icon: Target,
    title: 'Adaptive Push/Pull/Legs',
    desc: 'Automatically tailors your weekly split and adds volume to lagging muscle groups based on your scan and training days.',
  },
  {
    icon: Apple,
    title: 'Desi & Budget Nutrition',
    desc: 'Calculated BMR, TDEE, and macros with affordable Pakistani food plans (eggs, chicken, daal, roti, rice, oats) and instant meal swaps.',
  },
  {
    icon: TrendingUp,
    title: 'Transformation Tracking',
    desc: 'Track weight, body measurements, daily adherence, and compare side-by-side progress photos across scans.',
  },
  {
    icon: Sparkles,
    title: 'Personal AI Coach',
    desc: 'Ask anything about training volume, stubborn muscle groups, or post-workout meals with full awareness of your profile.',
  },
];

const steps = [
  {
    num: '01',
    icon: Activity,
    title: 'Build Your Athlete Profile',
    desc: 'Enter your stats, experience level, gym/home setup, and primary physique goal.',
  },
  {
    num: '02',
    icon: Camera,
    title: 'Capture 7 Standard Poses',
    desc: 'Guided pose references help you upload consistent front, side, back, and leg photos.',
  },
  {
    num: '03',
    icon: Cpu,
    title: 'AI Muscle & Symmetry Scan',
    desc: 'Vision AI identifies development levels, potential imbalances, and priority muscle groups.',
  },
  {
    num: '04',
    icon: Dumbbell,
    title: 'Train & Track With Precision',
    desc: 'Follow your personalized PPL split, 3D form guides, and Pakistani-friendly meal plan.',
  },
];

const LandingPage = () => {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={user?.profile_completed ? '/dashboard' : '/onboarding'} replace />;
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white overflow-x-hidden">
      {/* Top Bar */}
      <header className="sticky top-0 z-50 bg-[#0A0A0A]/90 backdrop-blur-md border-b border-[#262626]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-red-600 rounded-lg flex items-center justify-center font-extrabold text-white text-lg shadow-lg shadow-red-600/30">
              P
            </div>
            <span className="text-xl font-bold tracking-tight">
              Physique<span className="text-red-500">AI</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="px-5 py-2 text-sm font-semibold bg-red-600 hover:bg-red-700 text-white rounded-lg transition-all shadow-lg shadow-red-600/20"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 pb-24 lg:pt-24 lg:pb-32 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 70% 20%, rgba(220, 38, 38, 0.18), transparent 45%), radial-gradient(circle at 15% 75%, rgba(185, 28, 28, 0.12), transparent 40%)',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-600/10 border border-red-500/30 text-red-400 text-xs font-semibold uppercase tracking-wider mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              AI-Powered Bodybuilding Coach
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] mb-6">
              Transform Your Physique with{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-700">
                Precision AI
              </span>
            </h1>
            <p className="text-gray-400 text-lg sm:text-xl leading-relaxed mb-8 max-w-xl">
              Upload 7 standard bodybuilding poses for an honest visual muscle assessment, detect
              potential imbalances, get an adaptive Push/Pull/Legs split, 3D exercise form demos,
              and a Pakistani-friendly nutrition plan.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-all shadow-xl shadow-red-600/25 hover:scale-[1.02]"
              >
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#171717] hover:bg-[#262626] border border-[#262626] text-white font-semibold rounded-xl transition-all"
              >
                Login to Dashboard
              </Link>
            </div>
            <div className="mt-8 flex items-center gap-6 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-red-500" />
                Honest visual limits & safety-first guidance
              </div>
            </div>
          </div>

          {/* Hero Visual Card */}
          <div className="relative">
            <div className="bg-[#171717] border border-[#262626] rounded-2xl p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#262626] pb-4 mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-red-600/15 border border-red-500/30 flex items-center justify-center">
                    <ScanLine className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">AI Physique Scan Preview</p>
                    <p className="text-xs text-gray-400">Sample visual symmetry breakdown</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-red-600/15 text-red-400 border border-red-500/30">
                  7 Poses
                </span>
              </div>

              <div className="space-y-3">
                {[
                  { label: 'Upper Chest', status: 'Needs Improvement', pct: 48, color: 'bg-red-500' },
                  { label: 'Lateral Deltoids', status: 'Needs Improvement', pct: 45, color: 'bg-red-500' },
                  { label: 'Lats & Back Width', status: 'Developing', pct: 68, color: 'bg-yellow-500' },
                  { label: 'Biceps & Arms', status: 'Well Developed', pct: 86, color: 'bg-green-500' },
                  { label: 'Quadriceps', status: 'Well Developed', pct: 84, color: 'bg-green-500' },
                ].map((item) => (
                  <div key={item.label} className="bg-[#0A0A0A] border border-[#262626] rounded-xl p-3.5">
                    <div className="flex justify-between text-xs font-medium mb-2">
                      <span className="text-white">{item.label}</span>
                      <span
                        className={
                          item.status === 'Well Developed'
                            ? 'text-green-400'
                            : item.status === 'Developing'
                            ? 'text-yellow-400'
                            : 'text-red-400'
                        }
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="h-2 bg-[#262626] rounded-full overflow-hidden">
                      <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 pt-4 border-t border-[#262626] flex items-center justify-between text-xs text-gray-400">
                <span>Auto-prioritizes Incline Press & Lateral Raises</span>
                <ChevronRight className="w-4 h-4 text-red-500" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="border-y border-[#262626] bg-[#111111]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: '7 Poses', label: 'Standard Bodybuilding Scan' },
            { value: '50+ 3D', label: 'Interactive Exercise Demos' },
            { value: 'PPL / UL', label: 'Adaptive Weekly Splits' },
            { value: '100% Desi', label: 'Pakistani-Friendly Diet Options' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-2xl sm:text-3xl font-extrabold text-red-500">{stat.value}</p>
              <p className="text-sm text-gray-400 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Built Like a Real <span className="text-red-500">Bodybuilding Coach</span>
          </h2>
          <p className="text-gray-400">
            Every component connects together—from pose photography to muscle priority volume and
            macro-balanced Pakistani meals.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div
              key={f.title}
              className="bg-[#171717] border border-[#262626] hover:border-red-500/40 rounded-xl p-6 transition-all duration-300 group"
            >
              <div className="w-12 h-12 rounded-xl bg-red-600/10 border border-red-500/20 flex items-center justify-center mb-4 group-hover:bg-red-600/20 transition-colors">
                <f.icon className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-[#111111] border-t border-[#262626]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">
              Your Complete <span className="text-red-500">Physique Journey</span>
            </h2>
            <p className="text-gray-400">Four structured steps from onboarding to transformation.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s) => (
              <div key={s.num} className="bg-[#171717] border border-[#262626] rounded-xl p-6 relative">
                <span className="text-4xl font-black text-red-600/20 absolute top-4 right-5">
                  {s.num}
                </span>
                <div className="w-11 h-11 rounded-lg bg-red-600 flex items-center justify-center mb-4">
                  <s.icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-base font-semibold text-white mb-2">{s.title}</h3>
                <p className="text-sm text-gray-400">{s.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 text-center">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-all shadow-xl shadow-red-600/25"
            >
              Start Your AI Body Scan Now
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#262626] py-8 bg-[#0A0A0A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-red-600 rounded-md flex items-center justify-center font-bold text-white text-xs">
              P
            </div>
            <span className="font-semibold text-white">
              Physique<span className="text-red-500">AI</span>
            </span>
          </div>
          <p className="text-center">
            Educational fitness guidance tool — not a medical diagnostic or clinical strength meter.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
