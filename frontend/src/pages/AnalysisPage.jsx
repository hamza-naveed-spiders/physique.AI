import React, { useEffect, useState, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';
import MuscleMap from '../components/MuscleMap';
import toast from 'react-hot-toast';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  Award,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  Info,
  ScanLine,
  ShieldAlert,
  Loader2,
  ArrowRight,
} from 'lucide-react';

const levelToScore = (level) => {
  const l = (level || '').toLowerCase();
  if (l === 'well developed') return 90;
  if (l === 'developing') return 65;
  if (l === 'needs improvement') return 40;
  return 55;
};

const levelBadgeClass = (level) => {
  const l = (level || '').toLowerCase();
  if (l === 'well developed') return 'bg-green-500/15 text-green-400 border-green-500/30';
  if (l === 'developing') return 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30';
  return 'bg-red-500/15 text-red-400 border-red-500/30';
};

// Map analysis sub_group/muscle_group names to SVG MuscleMap keys
const mapToSvgKeys = (analyses) => {
  const out = [];
  const push = (muscle, level) => out.push({ muscle, level });

  analyses.forEach((a) => {
    const mg = (a.muscle_group || '').toLowerCase();
    const sg = (a.sub_group || '').toLowerCase();

    if (mg === 'chest') push('chest', a.development_level);
    if (sg.includes('front delt') || mg === 'shoulders') {
      push('shoulders_left', a.development_level);
      push('shoulders_right', a.development_level);
    }
    if (sg.includes('rear delt')) {
      push('rear_delts_left', a.development_level);
      push('rear_delts_right', a.development_level);
    }
    if (sg.includes('bicep')) {
      push('biceps_left', a.development_level);
      push('biceps_right', a.development_level);
    }
    if (sg.includes('tricep')) {
      push('triceps_left', a.development_level);
      push('triceps_right', a.development_level);
    }
    if (sg.includes('forearm')) {
      push('forearms_left', a.development_level);
      push('forearms_right', a.development_level);
    }
    if (sg.includes('lat')) {
      push('lats_left', a.development_level);
      push('lats_right', a.development_level);
    }
    if (sg.includes('upper back')) push('upper_back', a.development_level);
    if (sg.includes('lower back')) push('lower_back', a.development_level);
    if (sg.includes('trap')) push('traps', a.development_level);
    if (sg.includes('quad')) {
      push('quads_left', a.development_level);
      push('quads_right', a.development_level);
    }
    if (sg.includes('hamstring')) {
      push('hamstrings_left', a.development_level);
      push('hamstrings_right', a.development_level);
    }
    if (sg.includes('calf') || sg.includes('calves')) {
      push('calves_left', a.development_level);
      push('calves_right', a.development_level);
    }
    if (sg.includes('glute')) push('glutes', a.development_level);
    if (mg === 'core' || sg.includes('abs')) {
      push('abs', a.development_level);
      push('core', a.development_level);
    }
  });

  return out;
};

const AnalysisPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [scan, setScan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generatingWorkout, setGeneratingWorkout] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState({
    Chest: true,
    Shoulders: true,
    Arms: false,
    Back: true,
    Legs: false,
    Core: false,
  });

  useEffect(() => {
    loadScan();
  }, [location.state?.scanId]);

  const loadScan = async () => {
    setLoading(true);
    try {
      const scanId = location.state?.scanId;
      const res = scanId
        ? await api.get(`/body-scan/results/${scanId}`)
        : await api.get('/body-scan/latest');
      setScan(res.data);
    } catch {
      setScan(null);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateWorkout = async () => {
    setGeneratingWorkout(true);
    try {
      await api.post('/workout/generate', {
        scan_id: scan?.id || null,
        plan_type: 'PPL',
      });
      toast.success('Personalized Push/Pull/Legs plan generated!');
      navigate('/workout');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to generate workout plan');
    } finally {
      setGeneratingWorkout(false);
    }
  };

  const analyses = scan?.analyses || [];

  const groupedAnalyses = useMemo(() => {
    const groups = {};
    analyses.forEach((item) => {
      const g = item.muscle_group || 'Other';
      if (!groups[g]) groups[g] = [];
      groups[g].push(item);
    });
    return groups;
  }, [analyses]);

  const topWeaknesses = useMemo(() => {
    return [...analyses]
      .sort((a, b) => (b.training_priority || 0) - (a.training_priority || 0))
      .slice(0, 3);
  }, [analyses]);

  const strongestAreas = useMemo(() => {
    return analyses
      .filter((a) => (a.development_level || '').toLowerCase() === 'well developed')
      .slice(0, 4);
  }, [analyses]);

  const imbalances = useMemo(() => {
    return analyses.filter((a) => a.potential_imbalance);
  }, [analyses]);

  const radarData = useMemo(() => {
    return Object.entries(groupedAnalyses).map(([group, items]) => {
      const avg = Math.round(
        items.reduce((sum, i) => sum + levelToScore(i.development_level), 0) / items.length
      );
      return { muscle: group, score: avg };
    });
  }, [groupedAnalyses]);

  const barData = useMemo(() => {
    return analyses.map((a) => ({
      name: a.sub_group || a.muscle_group,
      score: levelToScore(a.development_level),
      priority: a.training_priority,
    }));
  }, [analyses]);

  const overallScore = useMemo(() => {
    if (!analyses.length) return 0;
    const sum = analyses.reduce((acc, a) => acc + levelToScore(a.development_level), 0);
    return Math.round(sum / analyses.length);
  }, [analyses]);

  const svgMuscleData = useMemo(() => mapToSvgKeys(analyses), [analyses]);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 bg-[#171717] rounded-2xl" />
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="h-96 bg-[#171717] rounded-2xl" />
          <div className="h-96 bg-[#171717] rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!scan) {
    return (
      <div className="bg-[#171717] border border-[#262626] rounded-2xl p-10 text-center max-w-xl mx-auto mt-10">
        <ScanLine className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-white mb-2">No Body Analysis Yet</h2>
        <p className="text-sm text-gray-400 mb-6">
          Upload your 7 standard bodybuilding pose photos to generate a personalized muscle
          assessment and weakness report.
        </p>
        <Link
          to="/body-scan"
          className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition-all"
        >
          Go to Body Scan
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Demo Mode Banner */}
      {scan.is_demo_mode && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 flex items-start gap-3 text-sm text-yellow-200">
          <Info className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Demo Analysis Mode Active:</span> No Gemini Vision API
            key is configured on the server, so illustrative sample assessments are displayed. Add{' '}
            <code className="bg-black/40 px-1.5 py-0.5 rounded">GEMINI_API_KEY</code> in{' '}
            <code className="bg-black/40 px-1.5 py-0.5 rounded">backend/.env</code> for live
            AI photo evaluation.
          </div>
        </div>
      )}

      {/* Honest Limitations Banner */}
      <div className="bg-[#171717] border border-[#262626] rounded-xl p-4 flex items-start gap-3 text-xs text-gray-400">
        <ShieldAlert className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
        <p>
          <span className="text-white font-semibold">Visual Assessment Scope:</span> Photographs
          provide visual proportion observations only—they cannot measure actual muscle strength,
          motor-unit activation, exact body-fat percentage, or diagnose medical conditions. Combine
          this report with your gym performance and strength logs.
        </p>
      </div>

      {/* Top Executive Report Summary */}
      <div className="bg-gradient-to-r from-[#171717] via-[#1d1010] to-[#171717] border border-[#262626] rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-red-500 mb-1">
            Body Analysis Report • Scan #{scan.id}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Your Physique Assessment</h1>
          <p className="text-sm text-gray-400 mt-1">
            Analyzed {scan.images?.length || 0} pose photo(s) across {analyses.length} muscle
            sub-groups
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="bg-[#0A0A0A] border border-[#262626] rounded-xl px-5 py-3 text-center">
            <p className="text-xs text-gray-400">Overall Visual Balance</p>
            <p className="text-2xl font-extrabold text-red-500">{overallScore}/100</p>
          </div>

          <button
            onClick={handleGenerateWorkout}
            disabled={generatingWorkout}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-semibold text-sm rounded-xl transition-all shadow-lg shadow-red-600/25"
          >
            {generatingWorkout ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Building PPL Plan...
              </>
            ) : (
              <>
                <Dumbbell className="w-4 h-4" />
                Generate Personalized Workout Plan
              </>
            )}
          </button>
        </div>
      </div>

      {/* Highlights Row */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-[#171717] border border-red-500/30 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <h3 className="font-semibold text-white">Top 3 Improvement Priorities</h3>
          </div>
          <div className="space-y-2">
            {topWeaknesses.map((w, i) => (
              <div
                key={i}
                className="flex items-center justify-between bg-[#0A0A0A] border border-[#262626] rounded-lg px-3 py-2 text-sm"
              >
                <span className="text-white font-medium">{w.sub_group || w.muscle_group}</span>
                <span className="text-xs text-red-400 font-semibold">
                  Priority {w.training_priority}/5
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#171717] border border-green-500/20 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Award className="w-5 h-5 text-green-500" />
            <h3 className="font-semibold text-white">Strongest Muscle Groups</h3>
          </div>
          {strongestAreas.length > 0 ? (
            <div className="space-y-2">
              {strongestAreas.map((s, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between bg-[#0A0A0A] border border-[#262626] rounded-lg px-3 py-2 text-sm"
                >
                  <span className="text-white font-medium">{s.sub_group || s.muscle_group}</span>
                  <span className="text-xs text-green-400 font-semibold">Well Developed</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">Balanced developing physique across groups.</p>
          )}
        </div>

        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="w-5 h-5 text-yellow-500" />
            <h3 className="font-semibold text-white">Symmetry Observations</h3>
          </div>
          {imbalances.length > 0 ? (
            <div className="space-y-2">
              {imbalances.slice(0, 3).map((imb, i) => (
                <div
                  key={i}
                  className="bg-[#0A0A0A] border border-[#262626] rounded-lg px-3 py-2 text-xs"
                >
                  <span className="text-white font-semibold">
                    {imb.sub_group || imb.muscle_group}:{' '}
                  </span>
                  <span className="text-gray-400">{imb.potential_imbalance}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">No major visual left-right imbalances noted.</p>
          )}
        </div>
      </div>

      {/* Muscle Map + Charts */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5">
          <MuscleMap muscleData={svgMuscleData} />
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#171717] border border-[#262626] rounded-xl p-6">
            <h3 className="text-base font-semibold text-white mb-4">
              Muscle Group Proportion Radar
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#262626" />
                  <PolarAngleAxis dataKey="muscle" tick={{ fill: '#A3A3A3', fontSize: 12 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    name="Development"
                    dataKey="score"
                    stroke="#DC2626"
                    fill="#DC2626"
                    fillOpacity={0.35}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-[#171717] border border-[#262626] rounded-xl p-6">
            <h3 className="text-base font-semibold text-white mb-4">
              Sub-Group Visual Development Score
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ bottom: 35 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#A3A3A3', fontSize: 10 }}
                    angle={-25}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis domain={[0, 100]} tick={{ fill: '#A3A3A3', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0A0A0A',
                      borderColor: '#262626',
                      color: '#fff',
                    }}
                  />
                  <Bar dataKey="score" fill="#DC2626" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Muscle Breakdown */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white">Detailed Muscle Group Breakdown</h2>
        {Object.entries(groupedAnalyses).map(([group, items]) => {
          const isOpen = !!expandedGroups[group];
          return (
            <div
              key={group}
              className="bg-[#171717] border border-[#262626] rounded-xl overflow-hidden"
            >
              <button
                type="button"
                onClick={() =>
                  setExpandedGroups((prev) => ({ ...prev, [group]: !prev[group] }))
                }
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-[#1f1f1f] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg font-semibold text-white">{group}</span>
                  <span className="text-xs text-gray-400">({items.length} sub-groups)</span>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </button>

              {isOpen && (
                <div className="px-6 pb-6 grid md:grid-cols-2 gap-4 border-t border-[#262626] pt-4">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="bg-[#0A0A0A] border border-[#262626] rounded-xl p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-semibold text-white">
                          {item.sub_group || item.muscle_group}
                        </h4>
                        <span
                          className={`px-2.5 py-0.5 text-xs font-semibold rounded-full border ${levelBadgeClass(
                            item.development_level
                          )}`}
                        >
                          {item.development_level}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-gray-400">
                        <span>
                          Confidence:{' '}
                          <span className="text-white font-medium">{item.confidence_level}</span>
                        </span>
                        <span>
                          Training Priority:{' '}
                          <span className="text-red-400 font-semibold">
                            {item.training_priority}/5
                          </span>
                        </span>
                      </div>

                      {item.potential_imbalance && (
                        <p className="text-xs text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-3 py-1.5">
                          Imbalance Note: {item.potential_imbalance}
                        </p>
                      )}

                      {item.recommendation && (
                        <p className="text-xs text-gray-300 leading-relaxed">
                          <span className="text-red-400 font-semibold">Recommendation: </span>
                          {item.recommendation}
                        </p>
                      )}

                      {item.notes && <p className="text-xs text-gray-500">{item.notes}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AnalysisPage;
