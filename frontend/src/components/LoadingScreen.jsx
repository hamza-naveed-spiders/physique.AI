import React from 'react';

const LoadingScreen = () => {
  return (
    <div className="fixed inset-0 bg-[#0A0A0A] flex flex-col items-center justify-center z-50">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-[#262626] border-t-red-600 rounded-full spin-slow"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 bg-red-600 rounded-full pulse-red"></div>
        </div>
      </div>
      <h1 className="mt-6 text-2xl font-bold text-white">
        Physique<span className="text-red-600">AI</span>
      </h1>
      <p className="mt-2 text-gray-400 text-sm">Loading your fitness journey...</p>
    </div>
  );
};

export default LoadingScreen;
