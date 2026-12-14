import React from 'react';

interface Props {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const AppLogo: React.FC<Props> = ({ size = 'md', className = '' }) => {
  const sizes = {
    sm: 'w-9 h-9',
    md: 'w-12 h-12',
    lg: 'w-20 h-20',
    xl: 'w-28 h-28'
  };

  return (
    <div
      className={`relative flex items-center justify-center rounded-2xl bg-[#0B1120] border border-emerald-500/30 shadow-sm ${sizes[size]} ${className} overflow-hidden shrink-0`}
      aria-label="Logo GaolZone"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/15 via-transparent to-slate-950/60 pointer-events-none" />
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-[74%] h-[74%] relative z-10"
      >
        {/* Cadre terrain / but stylisé */}
        <path
          d="M10 46V20C10 17.7909 11.7909 16 14 16H50C52.2091 16 54 17.7909 54 20V46"
          stroke="#10B981"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M6 46H58"
          stroke="#334155"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Ballon géométrique central */}
        <circle cx="32" cy="34" r="11.5" fill="#FFFFFF" stroke="#0B1120" strokeWidth="1.5" />
        <path d="M32 27.5L37.5 31.5L35.4 38H28.6L26.5 31.5L32 27.5Z" fill="#0B1120" />
        <path d="M32 22.5V27.5M42.5 31L37.5 31.5M38.5 43.2L35.4 38M25.5 43.2L28.6 38M21.5 31L26.5 31.5" stroke="#0B1120" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    </div>
  );
};

export default AppLogo;
