import React, { useState } from 'react';

const muscleGroups = {
  front: {
    chest: {
      path: 'M 85 95 Q 100 90 115 95 Q 120 105 115 118 Q 100 122 85 118 Q 80 105 85 95 Z',
      label: 'Chest',
    },
    shoulders_left: {
      path: 'M 70 85 Q 75 78 85 82 Q 85 95 80 100 Q 70 95 70 85 Z',
      label: 'L Shoulder',
    },
    shoulders_right: {
      path: 'M 115 82 Q 125 78 130 85 Q 130 95 120 100 Q 115 95 115 82 Z',
      label: 'R Shoulder',
    },
    biceps_left: {
      path: 'M 65 100 Q 70 95 76 100 Q 78 115 76 130 Q 70 132 65 130 Q 63 115 65 100 Z',
      label: 'L Bicep',
    },
    biceps_right: {
      path: 'M 124 100 Q 130 95 135 100 Q 137 115 135 130 Q 130 132 124 130 Q 122 115 124 100 Z',
      label: 'R Bicep',
    },
    abs: {
      path: 'M 90 120 Q 100 118 110 120 Q 112 140 110 165 Q 100 168 90 165 Q 88 140 90 120 Z',
      label: 'Abs',
    },
    forearms_left: {
      path: 'M 60 132 Q 66 130 72 132 Q 73 148 70 162 Q 65 164 60 162 Q 58 148 60 132 Z',
      label: 'L Forearm',
    },
    forearms_right: {
      path: 'M 128 132 Q 134 130 140 132 Q 142 148 140 162 Q 135 164 128 162 Q 127 148 128 132 Z',
      label: 'R Forearm',
    },
    quads_left: {
      path: 'M 82 170 Q 90 168 97 170 Q 98 195 97 220 Q 90 222 83 220 Q 81 195 82 170 Z',
      label: 'L Quad',
    },
    quads_right: {
      path: 'M 103 170 Q 110 168 118 170 Q 119 195 118 220 Q 110 222 103 220 Q 102 195 103 170 Z',
      label: 'R Quad',
    },
    calves_left: {
      path: 'M 84 228 Q 90 225 96 228 Q 97 248 95 268 Q 90 270 85 268 Q 83 248 84 228 Z',
      label: 'L Calf',
    },
    calves_right: {
      path: 'M 104 228 Q 110 225 116 228 Q 117 248 115 268 Q 110 270 105 268 Q 103 248 104 228 Z',
      label: 'R Calf',
    },
    core: {
      path: 'M 88 150 Q 100 148 112 150 Q 113 160 112 170 Q 100 172 88 170 Q 87 160 88 150 Z',
      label: 'Core',
    },
  },
  back: {
    traps: {
      path: 'M 85 82 Q 100 78 115 82 Q 118 92 115 98 Q 100 95 85 98 Q 82 92 85 82 Z',
      label: 'Traps',
    },
    upper_back: {
      path: 'M 83 100 Q 100 96 117 100 Q 120 112 117 120 Q 100 118 83 120 Q 80 112 83 100 Z',
      label: 'Upper Back',
    },
    lats_left: {
      path: 'M 78 108 Q 83 105 86 108 Q 88 125 86 142 Q 83 145 78 142 Q 76 125 78 108 Z',
      label: 'L Lat',
    },
    lats_right: {
      path: 'M 114 108 Q 117 105 122 108 Q 124 125 122 142 Q 117 145 114 142 Q 112 125 114 108 Z',
      label: 'R Lat',
    },
    lower_back: {
      path: 'M 88 125 Q 100 122 112 125 Q 114 145 112 160 Q 100 162 88 160 Q 86 145 88 125 Z',
      label: 'Lower Back',
    },
    triceps_left: {
      path: 'M 65 100 Q 72 97 76 100 Q 78 118 76 132 Q 70 134 65 132 Q 63 118 65 100 Z',
      label: 'L Tricep',
    },
    triceps_right: {
      path: 'M 124 100 Q 128 97 135 100 Q 137 118 135 132 Q 130 134 124 132 Q 122 118 124 100 Z',
      label: 'R Tricep',
    },
    glutes: {
      path: 'M 85 162 Q 100 158 115 162 Q 118 178 115 185 Q 100 188 85 185 Q 82 178 85 162 Z',
      label: 'Glutes',
    },
    hamstrings_left: {
      path: 'M 82 188 Q 90 185 97 188 Q 98 210 97 230 Q 90 232 83 230 Q 81 210 82 188 Z',
      label: 'L Hamstring',
    },
    hamstrings_right: {
      path: 'M 103 188 Q 110 185 118 188 Q 119 210 118 230 Q 110 232 103 230 Q 102 210 103 188 Z',
      label: 'R Hamstring',
    },
    rear_delts_left: {
      path: 'M 70 85 Q 75 80 82 83 Q 82 95 78 100 Q 72 97 70 85 Z',
      label: 'L Rear Delt',
    },
    rear_delts_right: {
      path: 'M 118 83 Q 125 80 130 85 Q 128 97 122 100 Q 118 95 118 83 Z',
      label: 'R Rear Delt',
    },
  },
};

const getLevelColor = (level) => {
  if (!level) return '#262626';
  const normalizedLevel = level.toLowerCase();
  if (normalizedLevel === 'well developed' || normalizedLevel === 'strong') return '#22C55E';
  if (normalizedLevel === 'developing' || normalizedLevel === 'moderate') return '#EAB308';
  if (normalizedLevel === 'needs improvement' || normalizedLevel === 'weak') return '#EF4444';
  return '#262626';
};

const MuscleMap = ({ muscleData = [], onMuscleClick }) => {
  const [hoveredMuscle, setHoveredMuscle] = useState(null);
  const [view, setView] = useState('front');

  const getMuscleLevel = (muscleKey) => {
    const found = muscleData.find(
      (m) =>
        m.muscle?.toLowerCase().replace(/[\s_-]/g, '') ===
        muscleKey.toLowerCase().replace(/[\s_-]/g, '')
    );
    return found?.level || null;
  };

  const renderMuscles = (side) => {
    const muscles = muscleGroups[side];
    return Object.entries(muscles).map(([key, muscle]) => {
      const level = getMuscleLevel(key);
      const color = getLevelColor(level);
      const isHovered = hoveredMuscle === key;

      return (
        <g key={key}>
          <path
            d={muscle.path}
            fill={color}
            fillOpacity={isHovered ? 0.9 : 0.6}
            stroke={isHovered ? '#FFFFFF' : color}
            strokeWidth={isHovered ? 2 : 1}
            strokeOpacity={0.8}
            className="cursor-pointer transition-all duration-200"
            onMouseEnter={() => setHoveredMuscle(key)}
            onMouseLeave={() => setHoveredMuscle(null)}
            onClick={() => onMuscleClick && onMuscleClick(key, muscle.label)}
          />
        </g>
      );
    });
  };

  const renderBodyOutline = () => (
    <g>
      {/* Head */}
      <circle cx="100" cy="45" r="18" fill="none" stroke="#404040" strokeWidth="1.5" />
      {/* Neck */}
      <line x1="95" y1="63" x2="95" y2="78" stroke="#404040" strokeWidth="1.5" />
      <line x1="105" y1="63" x2="105" y2="78" stroke="#404040" strokeWidth="1.5" />
      {/* Torso */}
      <path
        d="M 75 78 Q 65 80 62 90 Q 58 100 58 130 Q 58 155 60 162 Q 65 170 80 172 Q 85 175 90 170 L 100 172 L 110 170 Q 115 175 120 172 Q 135 170 140 162 Q 142 155 142 130 Q 142 100 138 90 Q 135 80 125 78 Z"
        fill="none"
        stroke="#404040"
        strokeWidth="1.5"
      />
      {/* Left arm */}
      <path d="M 62 90 Q 55 95 55 130 Q 55 160 52 170" fill="none" stroke="#404040" strokeWidth="1.5" />
      {/* Right arm */}
      <path d="M 138 90 Q 145 95 145 130 Q 145 160 148 170" fill="none" stroke="#404040" strokeWidth="1.5" />
      {/* Left leg */}
      <path d="M 85 172 Q 82 200 83 230 Q 83 255 82 280" fill="none" stroke="#404040" strokeWidth="1.5" />
      {/* Right leg */}
      <path d="M 115 172 Q 118 200 117 230 Q 117 255 118 280" fill="none" stroke="#404040" strokeWidth="1.5" />
      {/* Inner legs */}
      <path d="M 95 172 Q 93 200 92 230 Q 92 255 90 280" fill="none" stroke="#404040" strokeWidth="1.5" />
      <path d="M 105 172 Q 107 200 108 230 Q 108 255 110 280" fill="none" stroke="#404040" strokeWidth="1.5" />
    </g>
  );

  return (
    <div className="bg-[#171717] border border-[#262626] rounded-xl p-6">
      {/* View Toggle */}
      <div className="flex justify-center gap-2 mb-4">
        <button
          onClick={() => setView('front')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            view === 'front'
              ? 'bg-red-600 text-white'
              : 'bg-[#262626] text-gray-400 hover:text-white'
          }`}
        >
          Front View
        </button>
        <button
          onClick={() => setView('back')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            view === 'back'
              ? 'bg-red-600 text-white'
              : 'bg-[#262626] text-gray-400 hover:text-white'
          }`}
        >
          Back View
        </button>
      </div>

      {/* SVG Body */}
      <div className="flex justify-center">
        <svg viewBox="20 20 160 280" className="w-full max-w-xs" style={{ height: '400px' }}>
          {renderBodyOutline()}
          {renderMuscles(view)}
        </svg>
      </div>

      {/* Tooltip */}
      {hoveredMuscle && (
        <div className="text-center mt-2">
          <span className="text-sm text-white font-medium bg-[#262626] px-3 py-1 rounded-full">
            {muscleGroups[view]?.[hoveredMuscle]?.label || hoveredMuscle}
            {getMuscleLevel(hoveredMuscle) && (
              <span
                className="ml-2 inline-block w-2 h-2 rounded-full"
                style={{ backgroundColor: getLevelColor(getMuscleLevel(hoveredMuscle)) }}
              />
            )}
          </span>
        </div>
      )}

      {/* Legend */}
      <div className="flex justify-center gap-4 mt-4">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-xs text-gray-400">Well Developed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-yellow-500" />
          <span className="text-xs text-gray-400">Developing</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-xs text-gray-400">Needs Work</span>
        </div>
      </div>
    </div>
  );
};

export default MuscleMap;
