
import React from 'react';

interface Props {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const AppLogo: React.FC<Props> = ({ size = 'md', className = '' }) => {
  const sizes = {
    sm: 'w-10 h-10',
    md: 'w-14 h-14',
    lg: 'w-32 h-32',
    xl: 'w-48 h-48'
  };

  return (
    <div className={`relative flex items-center justify-center rounded-full bg-[#020617] shadow-2xl border-4 border-white/10 ${sizes[size]} ${className} overflow-hidden`}>
      {/* Effet de brillance subtil sur le fond bleu nuit */}
      <div className="absolute inset-0 bg-gradient-to-tr from-blue-900/20 via-transparent to-white/5 pointer-events-none"></div>
      
      <svg 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="w-[90%] h-[90%] relative z-10"
      >
        <defs>
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="1" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Le Ballon de Foot (Noir et Blanc) */}
        <g transform="translate(50, 42)">
          <circle r="25" fill="white" stroke="#000" strokeWidth="0.5" />
          {/* Motifs Pentagones Noirs Classiques */}
          <path d="M0 -10 L9.5 -3 L6 8.5 L-6 8.5 L-9.5 -3 Z" fill="#000" />
          <path d="M0 -25 L8 -17 L0 -10 L-8 -17 Z" fill="#000" />
          <path d="M23.5 -8.5 L15 -6 L9.5 -3 L18 -15 Z" fill="#000" />
          <path d="M23.5 8.5 L15 6 L6 8.5 L12 18 Z" fill="#000" />
          <path d="M-23.5 8.5 L-15 6 L-6 8.5 L-12 18 Z" fill="#000" />
          <path d="M-23.5 -8.5 L-15 -6 L-9.5 -3 L-18 -15 Z" fill="#000" />
          <path d="M0 25 L-7 18 L0 12 L7 18 Z" fill="#000" opacity="0.2" /> {/* Ombre du bas */}
          
          {/* Lignes de structure */}
          <circle r="25" fill="none" stroke="#000" strokeWidth="0.5" opacity="0.1" />
        </g>

        {/* Texte "Tatami foot" en Blanc */}
        <text 
          x="50" 
          y="85" 
          fill="white" 
          fontSize="11" 
          fontWeight="900" 
          textAnchor="middle" 
          fontFamily="Inter, sans-serif"
          style={{ letterSpacing: '0.5px', textTransform: 'uppercase', fontStyle: 'italic' }}
          filter="url(#glow)"
        >
          Tatami foot
        </text>

        {/* Arc de séparation ou décoration */}
        <path 
          d="M20 72 Q50 78 80 72" 
          stroke="white" 
          strokeWidth="1" 
          strokeLinecap="round" 
          opacity="0.3"
        />

        {/* Reflet professionnel sur le dessus du cercle */}
        <path 
          d="M30 15 Q50 5 70 15" 
          stroke="white" 
          strokeWidth="3" 
          strokeLinecap="round" 
          opacity="0.1" 
        />
      </svg>
      
      {/* Texture de fond discrète */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, white 0.5px, transparent 0.5px)', backgroundSize: '10px 10px' }}></div>
    </div>
  );
};

export default AppLogo;
