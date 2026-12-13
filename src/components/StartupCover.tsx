import React, { useState } from 'react';
import type { StartupCategory } from '../types';

interface StartupCoverProps {
  src?: string;
  name: string;
  category: StartupCategory;
  className?: string;
}

export function StartupCover({ src, name, category, className = 'h-48 w-full' }: StartupCoverProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <div className={`relative overflow-hidden bg-slate-900 ${className}`}>
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1630]/60 via-transparent to-transparent pointer-events-none" />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#0B1630] via-[#13294B] to-[#0D4F5C] flex items-center justify-between p-6 text-white ${className}`}
    >
      <svg
        className="absolute right-0 top-0 h-full w-48 opacity-20 pointer-events-none"
        viewBox="0 0 200 160"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="140" cy="40" r="64" stroke="#38BDF8" strokeWidth="1.5" />
        <circle cx="140" cy="40" r="38" stroke="#14B8A6" strokeWidth="1.5" />
        <path d="M40 140L110 70L180 120" stroke="#60A5FA" strokeWidth="1.5" />
      </svg>
      <div className="relative z-10 max-w-[80%]">
        <div className="text-xs font-mono text-teal-300 mb-1.5">{category}</div>
        <div className="font-display font-bold text-xl tracking-tight leading-snug">{name}</div>
      </div>
    </div>
  );
}
