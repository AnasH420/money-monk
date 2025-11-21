
import React from 'react';

export const MoneyMonkLogo = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg 
    viewBox="0 0 100 100" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
    className={`${className} overflow-visible`}
  >
    <defs>
      <linearGradient id="monk_glow" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="rgb(var(--accent))" />
        <stop offset="100%" stopColor="rgb(var(--accent) / 0.5)" />
      </linearGradient>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
        <feMerge>
          <feMergeNode in="coloredBlur"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>
    </defs>

    {/* Background Glow (Subtle) */}
    <circle cx="50" cy="50" r="40" fill="rgb(var(--accent) / 0.1)" filter="url(#glow)" opacity="0.5" />

    {/* The Monk Hood / Cowl Shape - Abstract M */}
    <path 
      d="M50 15C35 15 20 25 20 50C20 75 35 85 50 85C65 85 80 75 80 50C80 25 65 15 50 15ZM50 22C60 22 72 30 72 50C72 70 60 78 50 78C40 78 28 70 28 50C28 30 40 22 50 22Z" 
      fill="url(#monk_glow)" 
      opacity="0.9"
    />

    {/* The Coin / Zen Circle - Floating inside */}
    <circle cx="50" cy="50" r="12" fill="white" fillOpacity="0.9" filter="url(#glow)">
      <animate attributeName="opacity" values="0.8;1;0.8" dur="4s" repeatCount="indefinite" />
    </circle>
    
    {/* Tech Accents */}
    <path d="M50 5 V 10" stroke="rgb(var(--accent))" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
    <path d="M50 90 V 95" stroke="rgb(var(--accent))" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
    <path d="M5 50 H 10" stroke="rgb(var(--accent))" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
    <path d="M90 50 H 95" stroke="rgb(var(--accent))" strokeWidth="2" strokeLinecap="round" opacity="0.5" />

  </svg>
);
