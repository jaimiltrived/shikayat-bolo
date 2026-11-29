import React, { useEffect } from 'react';
import { Mic, Sparkles } from 'lucide-react';

export default function SplashScreen({ onFinish }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onFinish?.();
    }, 2200);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div
      onClick={onFinish}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onFinish?.();
      }}
      className="w-full max-w-[360px] min-h-screen sm:min-h-[780px] bg-gradient-to-b from-emerald-950 via-emerald-900 to-teal-950 text-white sm:rounded-[32px] sm:shadow-2xl sm:border-4 border-emerald-800/40 flex flex-col items-center justify-between p-6 text-center cursor-pointer select-none relative overflow-hidden"
    >
      {/* Subtle ambient glow */}
      <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-20 w-64 h-64 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />

      {/* Top AI Badge */}
      <div className="pt-4 z-10">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold tracking-wider uppercase text-amber-300">
          <Sparkles className="w-3.5 h-3.5" />
          AI Voice Grievance Agent
        </span>
      </div>

      {/* Center Animated AI Orb + Brand */}
      <div className="flex flex-col items-center gap-5 z-10">
        <div className="relative flex items-center justify-center">
          <span className="absolute w-40 h-40 rounded-full bg-emerald-400/20 mic-pulse-ring" />
          <span className="absolute w-32 h-32 rounded-full bg-amber-400/15 animate-ping" />
          <div className="relative w-28 h-28 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 border-4 border-white/30 shadow-2xl flex items-center justify-center">
            <Mic className="w-12 h-12 text-white" />
          </div>
        </div>

        {/* Animated AI Wave */}
        <div className="flex items-center justify-center gap-1.5 h-8" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <span
              key={i}
              className="w-1.5 h-7 rounded-full bg-amber-300 wave-bar"
              style={{ animationDelay: `${i * 0.11}s` }}
            />
          ))}
        </div>

        <div className="space-y-1.5">
          <h1 className="text-4xl font-extrabold tracking-tight text-white">
            શિકાયત બોલો
          </h1>
          <p className="text-lg font-bold text-emerald-200">
            शिकायत बोलो • Shikayat Bolo
          </p>
          <p className="text-sm font-medium text-amber-200/90 pt-1">
            Your voice. Your complaint. Your right.
          </p>
        </div>
      </div>

      {/* Bottom Capabilities + Tap Hint */}
      <div className="w-full space-y-4 pb-2 z-10">
        <div className="flex items-center justify-center gap-2 text-[11px] font-bold text-emerald-100">
          <span className="px-2.5 py-1 rounded-full bg-white/10">Voice AI</span>
          <span className="px-2.5 py-1 rounded-full bg-white/10">Bill OCR</span>
          <span className="px-2.5 py-1 rounded-full bg-white/10">GERC RAG</span>
        </div>

        <div className="w-full py-3 rounded-2xl bg-amber-400 text-stone-950 font-extrabold text-base shadow-lg">
          શરૂ કરો • Tap to Start
        </div>
      </div>
    </div>
  );
}
