import React from 'react';

const BARS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export default function Waveform({ active, mode = 'listening' }) {
  const barColor =
    mode === 'speaking'
      ? 'bg-amber-600'
      : active
      ? 'bg-emerald-600'
      : 'bg-stone-300';

  return (
    <div
      className="flex items-center justify-center gap-1.5 h-10"
      aria-hidden="true"
    >
      {BARS.map((i) => (
        <span
          key={i}
          className={`w-1.5 rounded-full transition-colors duration-200 ${barColor} ${
            active ? 'wave-bar h-8' : 'h-2.5'
          }`}
          style={
            active
              ? {
                  animationDelay: `${(i % 5) * 0.12}s`,
                  animationDuration: `${0.7 + (i % 3) * 0.15}s`,
                }
              : undefined
          }
        />
      ))}
    </div>
  );
}
