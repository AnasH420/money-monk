import React from 'react';

interface CardProps {
  children: React.ReactNode;
  title?: string;
  className?: string;
  variant?: 'default' | 'glass' | 'hero';
  action?: React.ReactNode;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({ 
  children, 
  title, 
  className = '', 
  variant = 'default',
  action,
  noPadding = false
}) => {
  
  const variants = {
    // Standard surface: 3% White on Dark Background -> Subtle gray
    default: 'bg-monk-card/3 border border-monk-border/10 shadow-sm backdrop-blur-sm',
    
    // Glass: 5% White + Blur -> Glassy look
    glass: 'bg-monk-card/5 backdrop-blur-xl border border-monk-border/10 shadow-glass',
    
    // Hero: Gradient
    hero: 'bg-gradient-to-b from-monk-surface to-monk-bg border border-monk-border/10 shadow-2xl shadow-black/20 relative overflow-hidden',
  };

  return (
    <div className={`
      rounded-2xl transition-all duration-500
      ${variants[variant]}
      ${className}
    `}>
      {title && (
        <div className="px-6 pt-5 pb-2 flex justify-between items-center">
          <h3 className="font-sans text-[10px] font-semibold uppercase tracking-widest text-monk-text-muted">
            {title}
          </h3>
          {action}
        </div>
      )}
      
      <div className={`${noPadding ? '' : 'p-6'} relative z-10`}>
        {children}
      </div>
    </div>
  );
};