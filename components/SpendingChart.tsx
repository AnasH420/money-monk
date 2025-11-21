
import React from 'react';
import { motion } from 'framer-motion';
import { Category } from '../types';

interface SpendingChartProps {
  categories: Category[];
  totalSpent: number;
}

export const SpendingChart: React.FC<SpendingChartProps> = ({ categories, totalSpent }) => {
  // 1. Filter only active spending
  const activeSegments = categories
    .filter(c => (c.spent || 0) > 0)
    .map(c => ({
      id: c.id,
      value: c.spent || 0,
      color: c.color || '#71717a',
      name: c.name
    }));

  if (activeSegments.length === 0) {
    return (
      <div className="w-full h-48 flex flex-col items-center justify-center text-monk-text-muted/30 border border-dashed border-monk-border/10 rounded-2xl">
        <div className="w-10 h-10 rounded-full border-2 border-current mb-2" />
        <span className="text-[10px] uppercase tracking-widest">No Data</span>
      </div>
    );
  }

  // 2. Calculate Donut Slices
  // We use SVG paths. circumference = 2 * pi * r
  const size = 200;
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;

  let currentAngle = -90; // Start at top

  // Render segments
  return (
    <div className="relative w-full flex justify-center py-4">
      <div className="relative w-48 h-48">
        {/* Background Circle (Track) */}
        <svg width="100%" height="100%" viewBox={`0 0 ${size} ${size}`} className="transform -rotate-90">
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="rgb(var(--card)/0.05)"
            strokeWidth={strokeWidth}
          />
        </svg>

        {/* Segments */}
        <svg width="100%" height="100%" viewBox={`0 0 ${size} ${size}`} className="absolute inset-0">
          {activeSegments.map((segment, i) => {
            const ratio = segment.value / totalSpent;
            const segmentLength = circumference * ratio;
            const gap = 4; // gap between segments in pixels approx
            
            // We use stroke-dasharray: [length, circumference]
            // And rotate the circle for each segment
            
            const rotation = currentAngle;
            currentAngle += ratio * 360;

            return (
              <motion.circle
                key={segment.id}
                cx={center}
                cy={center}
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                initial={{ strokeDasharray: `0 ${circumference}`, rotate: rotation - 90 }}
                animate={{ strokeDasharray: `${Math.max(0, segmentLength - gap)} ${circumference}`, rotate: rotation }}
                transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1], delay: i * 0.1 }}
                style={{ transformOrigin: 'center', filter: `drop-shadow(0 0 4px ${segment.color}40)` }}
              />
            );
          })}
        </svg>

        {/* Center Label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 pointer-events-none">
           <span className="text-[10px] uppercase tracking-widest text-monk-text-muted">Total Spent</span>
           <motion.span 
             initial={{ opacity: 0, scale: 0.8 }}
             animate={{ opacity: 1, scale: 1 }}
             transition={{ delay: 0.5 }}
             className="text-lg font-display font-bold text-monk-text-primary"
           >
             AED {totalSpent.toLocaleString(undefined, { notation: "compact", maximumFractionDigits: 1 })}
           </motion.span>
        </div>
      </div>
    </div>
  );
};
