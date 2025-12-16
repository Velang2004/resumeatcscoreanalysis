import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Label } from 'recharts';
import { Info } from 'lucide-react';

interface ScoreCardProps {
  score: number;
}

const ScoreCard: React.FC<ScoreCardProps> = ({ score }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const data = [
    { name: 'Score', value: score },
    { name: 'Remaining', value: 100 - score },
  ];

  let color = '#ef4444'; // Red
  let text = 'Needs Work';
  if (score >= 60) {
      color = '#eab308'; // Yellow
      text = 'Good Start';
  }
  if (score >= 80) {
      color = '#22c55e'; // Green
      text = 'Excellent';
  }

  return (
    <div className="flex flex-col items-center justify-center h-full relative">
      <div 
        className="relative flex items-center gap-2 mb-1 cursor-help z-20"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        <h3 className="text-lg font-bold text-slate-700">ATS Score</h3>
        <Info className="w-4 h-4 text-slate-300 hover:text-blue-500 transition-colors" />
        
        {/* Tooltip */}
        <div className={`absolute bottom-full left-1/2 transform -translate-x-1/2 mb-3 w-64 p-4 bg-slate-800 text-slate-50 text-xs rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.5)] transition-all duration-200 origin-bottom border border-slate-700 ${showTooltip ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-2 pointer-events-none'}`}>
            <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-800 border-b border-r border-slate-700 rotate-45"></div>
            <p className="font-medium leading-relaxed text-center relative z-10">
                This score represents algorithmic compatibility with Applicant Tracking Systems, based on keyword density, formatting, and content impact.
            </p>
        </div>
      </div>
      
      <p className="text-xs text-slate-400 mb-4 font-medium uppercase tracking-wider">Parsed Compatibility</p>
      
      <div className="w-56 h-56 relative filter drop-shadow-xl z-10">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <defs>
                <filter id="shadow" height="200%">
                    <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#000000" floodOpacity="0.2"/>
                </filter>
            </defs>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={90}
              startAngle={220}
              endAngle={-40}
              paddingAngle={0}
              dataKey="value"
              cornerRadius={10}
              stroke="none"
            >
              <Cell key="score" fill={color} filter="url(#shadow)" />
              <Cell key="remaining" fill="#f1f5f9" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        
        {/* Center Content */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
            <span className="text-5xl font-black text-slate-800 tracking-tighter" style={{ textShadow: '2px 2px 0px rgba(0,0,0,0.05)' }}>
                {score}
            </span>
            <span className="text-xl font-bold text-slate-300 block -mt-1">%</span>
        </div>
      </div>

       <div className={`mt-2 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm border ${
           score >= 80 ? 'bg-green-100 text-green-700 border-green-200' :
           score >= 60 ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
           'bg-red-100 text-red-700 border-red-200'
       }`}>
          {text}
      </div>
    </div>
  );
};

export default ScoreCard;