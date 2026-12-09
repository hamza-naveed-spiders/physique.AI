import React from 'react';

const StatsCard = ({ icon: Icon, title, value, subtitle, color = 'red' }) => {
  const colorClasses = {
    red: 'text-red-500 bg-red-500/10 border-red-500/20',
    green: 'text-green-500 bg-green-500/10 border-green-500/20',
    blue: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
    yellow: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20',
    purple: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
    orange: 'text-orange-500 bg-orange-500/10 border-orange-500/20',
    cyan: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20',
  };

  const iconColorClasses = {
    red: 'text-red-500',
    green: 'text-green-500',
    blue: 'text-blue-500',
    yellow: 'text-yellow-500',
    purple: 'text-purple-500',
    orange: 'text-orange-500',
    cyan: 'text-cyan-500',
  };

  return (
    <div className="bg-[#171717] border border-[#262626] rounded-xl p-5 hover:border-red-500/30 transition-all duration-300">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-400 text-sm font-medium">{title}</p>
          <p className="text-2xl font-bold text-white mt-1">{value}</p>
          {subtitle && <p className="text-gray-500 text-xs mt-1">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`p-3 rounded-lg border ${colorClasses[color] || colorClasses.red}`}>
            <Icon className={`w-5 h-5 ${iconColorClasses[color] || iconColorClasses.red}`} />
          </div>
        )}
      </div>
    </div>
  );
};

export default StatsCard;
