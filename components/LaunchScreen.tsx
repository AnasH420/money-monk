import React from 'react';
import { motion } from 'framer-motion';
import { MoneyMonkLogo } from './MoneyMonkLogo';

export const LaunchScreen = () => {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-monk-bg"
      initial={{ opacity: 1 }}
      exit={{ 
        opacity: 0,
        transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] }
      }}
    >
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgb(var(--accent)/0.15)_0%,transparent_70%)] blur-3xl opacity-60" />

      <div className="relative z-10 flex flex-col items-center">
        
        {/* Animated Logo Container */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ 
            duration: 1.2, 
            ease: [0.34, 1.56, 0.64, 1] // Spring-ish custom bezier
          }}
          className="relative mb-8"
        >
          {/* Pulsing Glow Behind */}
          <motion.div
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.6, 0.3]
            }}
            transition={{ 
              duration: 3, 
              repeat: Infinity, 
              ease: "easeInOut" 
            }}
            className="absolute inset-0 bg-monk-accent blur-2xl rounded-full"
          />
          
          <div className="relative w-24 h-24 rounded-3xl bg-monk-surface/50 backdrop-blur-xl border border-white/10 flex items-center justify-center shadow-2xl shadow-black/50 ring-1 ring-white/5">
            <MoneyMonkLogo className="w-14 h-14" />
          </div>
        </motion.div>

        {/* Text Reveal */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="text-center space-y-2"
        >
          <h1 className="text-2xl font-display font-semibold text-monk-text-primary tracking-tight">
            Money Monk
          </h1>
          <p className="text-sm text-monk-text-muted font-medium tracking-wide">
            Calm money. Clear mind.
          </p>
        </motion.div>

        {/* Loading Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 1 }}
          className="absolute bottom-20 flex flex-col items-center gap-3"
        >
           <div className="flex gap-1.5">
             {[0, 1, 2].map((i) => (
               <motion.div
                 key={i}
                 className="w-1.5 h-1.5 rounded-full bg-monk-accent/50"
                 animate={{ 
                   scale: [1, 1.5, 1],
                   opacity: [0.5, 1, 0.5]
                 }}
                 transition={{
                   duration: 1,
                   repeat: Infinity,
                   delay: i * 0.2,
                   ease: "easeInOut"
                 }}
               />
             ))}
           </div>
           <span className="text-[10px] uppercase tracking-[0.2em] text-monk-text-muted/40">
             Loading
           </span>
        </motion.div>

      </div>
    </motion.div>
  );
};