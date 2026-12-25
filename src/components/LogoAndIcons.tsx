import React from 'react';

export const ZyntraLogo: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'md' }) => {
  const height = size === 'sm' ? 36 : size === 'lg' ? 76 : 56;
  return (
    <div className="flex flex-col items-center select-none" aria-label="Zyntra Puzzles">
      <svg
        width={height * 3.8}
        height={height}
        viewBox="0 0 380 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Zyntra Puzzles emblem"
        className="drop-shadow-[0_6px_18px_rgba(124,58,237,0.45)]"
      >
        <defs>
          <linearGradient id="zpGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="48%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id="zpCrystal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#67E8F9" />
            <stop offset="50%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#4C1D95" />
          </linearGradient>
          <linearGradient id="zpLetter" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#E9D5FF" />
            <stop offset="100%" stopColor="#A78BFA" />
          </linearGradient>
          <filter id="zpBevel">
            <feDropShadow dx="0" dy="3" stdDeviation="2" floodColor="#1A0B3B" floodOpacity="0.9" />
          </filter>
        </defs>

        {/* Left faceted cube crest */}
        <g transform="translate(18, 12)">
          <polygon points="32,4 58,19 32,34 6,19" fill="#67E8F9" stroke="#1E1B4B" strokeWidth="2" />
          <polygon points="6,19 32,34 32,64 6,49" fill="#7C3AED" stroke="#1E1B4B" strokeWidth="2" />
          <polygon points="58,19 32,34 32,64 58,49" fill="#F59E0B" stroke="#1E1B4B" strokeWidth="2" />
          <polygon points="32,12 46,20 32,28 18,20" fill="#E0F2FE" fillOpacity="0.55" />
          <polygon points="32,34 45,27 45,42 32,49" fill="#FEF08A" fillOpacity="0.35" />
        </g>

        {/* Main title wordmark */}
        <g filter="url(#zpBevel)">
          <text
            x="92"
            y="56"
            fontFamily="Outfit, sans-serif"
            fontWeight="800"
            fontSize="48"
            letterSpacing="4"
            fill="url(#zpLetter)"
            stroke="#1E1042"
            strokeWidth="5"
            paintOrder="stroke fill"
          >
            ZYNTRA
          </text>
          <text
            x="95"
            y="84"
            fontFamily="Outfit, sans-serif"
            fontWeight="700"
            fontSize="21"
            letterSpacing="8.5"
            fill="url(#zpGold)"
            stroke="#271403"
            strokeWidth="3.5"
            paintOrder="stroke fill"
          >
            PUZZLES
          </text>
        </g>

        {/* Right diamond accent */}
        <g transform="translate(324, 24)">
          <polygon points="18,0 36,24 18,48 0,24" fill="url(#zpCrystal)" stroke="#1E1B4B" strokeWidth="2" />
          <polygon points="18,4 28,24 18,32 8,24" fill="#E0F2FE" fillOpacity="0.55" />
          <line x1="18" y1="0" x2="18" y2="48" stroke="#F8FAFC" strokeOpacity="0.45" strokeWidth="1.5" />
        </g>
      </svg>
    </div>
  );
};

export const CoinIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="10" fill="#B45309" stroke="#451A03" strokeWidth="1.5" />
    <circle cx="12" cy="11.5" r="8.2" fill="#F59E0B" />
    <circle cx="12" cy="11" r="6" fill="#FDE047" />
    <path d="M12 7.2l1.4 2.8 3.1.4-2.2 2.2.5 3.1L12 14.2 9.2 15.7l.5-3.1-2.2-2.2 3.1-.4z" fill="#B45309" />
  </svg>
);

export const DiamondIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <polygon points="12,2 21,9 12,22 3,9" fill="#0E7490" stroke="#082F49" strokeWidth="1.5" strokeLinejoin="round" />
    <polygon points="12,3 20,9 12,11 4,9" fill="#67E8F9" />
    <polygon points="4,9 12,11 12,21" fill="#06B6D4" />
    <polygon points="20,9 12,11 12,21" fill="#38BDF8" />
    <polygon points="12,3 15.5,9 12,10.5 8.5,9" fill="#E0F2FE" fillOpacity="0.8" />
  </svg>
);

export const StarGemIcon: React.FC<{ filled: boolean; className?: string }> = ({
  filled,
  className = 'w-5 h-5',
}) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      d="M12 2.5l2.85 5.77 6.37.93-4.61 4.49 1.09 6.34L12 17.04l-5.7 2.99 1.09-6.34-4.61-4.49 6.37-.93L12 2.5z"
      fill={filled ? '#FACC15' : '#1E1B3A'}
      stroke={filled ? '#92400E' : '#4C437A'}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    {filled && (
      <path d="M12 4.8l1.6 3.5 3.6.5-2.6 2.5-.6-1.8L12 8.2z" fill="#FEF9C3" fillOpacity="0.7" />
    )}
  </svg>
);

export const GameThumbArt: React.FC<{
  gameId: string;
  accent: string;
  className?: string;
}> = ({ gameId, accent, className = 'w-10 h-10' }) => {
  switch (gameId) {
    case 'block':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="6" y="6" width="11" height="11" rx="2.5" fill={accent} stroke="#130a2b" strokeWidth="1.5" />
          <rect x="19" y="6" width="11" height="11" rx="2.5" fill="#38bdf8" stroke="#130a2b" strokeWidth="1.5" />
          <rect x="6" y="19" width="11" height="11" rx="2.5" fill="#f59e0b" stroke="#130a2b" strokeWidth="1.5" />
          <rect x="19" y="19" width="11" height="11" rx="2.5" fill="#f59e0b" stroke="#130a2b" strokeWidth="1.5" />
          <rect x="32" y="19" width="11" height="11" rx="2.5" fill="#10b981" stroke="#130a2b" strokeWidth="1.5" />
          <rect x="19" y="32" width="11" height="11" rx="2.5" fill="#ec4899" stroke="#130a2b" strokeWidth="1.5" />
        </svg>
      );
    case 'sudoku':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="6" y="6" width="36" height="36" rx="5" fill="#0f2547" stroke={accent} strokeWidth="2.5" />
          <line x1="18" y1="6" x2="18" y2="42" stroke={accent} strokeOpacity="0.6" strokeWidth="1.5" />
          <line x1="30" y1="6" x2="30" y2="42" stroke={accent} strokeOpacity="0.6" strokeWidth="1.5" />
          <line x1="6" y1="18" x2="42" y2="18" stroke={accent} strokeOpacity="0.6" strokeWidth="1.5" />
          <line x1="6" y1="30" x2="42" y2="30" stroke={accent} strokeOpacity="0.6" strokeWidth="1.5" />
          <text x="12" y="15" textAnchor="middle" fill="#e0f2fe" fontSize="10" fontWeight="700">9</text>
          <text x="24" y="27" textAnchor="middle" fill="#38bdf8" fontSize="10" fontWeight="700">5</text>
          <text x="36" y="39" textAnchor="middle" fill="#fde047" fontSize="10" fontWeight="700">2</text>
        </svg>
      );
    case '2048':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="5" y="5" width="38" height="38" rx="7" fill="#d97706" stroke="#fde047" strokeWidth="2" />
          <text x="24" y="29" textAnchor="middle" fill="#fffbeb" fontSize="13" fontWeight="800" fontFamily="Outfit, sans-serif">2048</text>
        </svg>
      );
    case 'water-sort':
    case 'color-sort':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="9" y="8" width="11" height="32" rx="5.5" fill="rgba(255,255,255,0.12)" stroke="#e0f2fe" strokeWidth="2" />
          <rect x="11" y="24" width="7" height="14" rx="3" fill="#22d3ee" />
          <rect x="11" y="16" width="7" height="8" fill="#a855f7" />
          <rect x="28" y="8" width="11" height="32" rx="5.5" fill="rgba(255,255,255,0.12)" stroke="#e0f2fe" strokeWidth="2" />
          <rect x="30" y="26" width="7" height="12" rx="3" fill="#f59e0b" />
          <rect x="30" y="18" width="7" height="8" fill="#10b981" />
        </svg>
      );
    case 'match-3':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <polygon points="14,8 22,16 14,24 6,16" fill="#f43f5e" stroke="#fff" strokeOpacity="0.4" strokeWidth="1.2" />
          <polygon points="32,8 40,16 32,24 24,16" fill="#38bdf8" stroke="#fff" strokeOpacity="0.4" strokeWidth="1.2" />
          <circle cx="24" cy="34" r="9" fill="#fbbf24" stroke="#78350f" strokeWidth="1.5" />
        </svg>
      );
    case 'hexa-puzzle':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <polygon points="24,6 34,12 34,24 24,30 14,24 14,12" fill="#f59e0b" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.4" />
          <polygon points="15,23 25,29 25,40 15,45 6,40 6,29" fill="#38bdf8" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.2" />
          <polygon points="33,23 42,29 42,40 33,45 23,40 23,29" fill="#f43f5e" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.2" />
        </svg>
      );
    case 'pattern-master':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="6" y="6" width="16" height="16" rx="5" fill="#22c55e" stroke="#ecfdf5" strokeOpacity="0.5" strokeWidth="1.2" />
          <rect x="26" y="6" width="16" height="16" rx="5" fill="#ef4444" stroke="#fef2f2" strokeOpacity="0.5" strokeWidth="1.2" />
          <rect x="6" y="26" width="16" height="16" rx="5" fill="#eab308" stroke="#fefce8" strokeOpacity="0.5" strokeWidth="1.2" />
          <rect x="26" y="26" width="16" height="16" rx="5" fill="#38bdf8" stroke="#f0f9ff" strokeOpacity="0.5" strokeWidth="1.2" />
        </svg>
      );
    case 'tile-match':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="6" y="10" width="18" height="24" rx="4" fill="#a855f7" stroke="#f5d0fe" strokeWidth="1.5" />
          <rect x="16" y="13" width="18" height="24" rx="4" fill="#ec4899" stroke="#fbcfe8" strokeWidth="1.5" />
          <rect x="25" y="7" width="17" height="24" rx="4" fill="#fbbf24" stroke="#fef08a" strokeWidth="1.5" />
          <circle cx="33.5" cy="19" r="4" fill="#fff" fillOpacity="0.85" />
        </svg>
      );
    case 'number-connect':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <line x1="12" y1="14" x2="36" y2="14" stroke="#34d399" strokeWidth="4" strokeLinecap="round" />
          <line x1="36" y1="14" x2="24" y2="36" stroke="#34d399" strokeWidth="4" strokeLinecap="round" />
          <circle cx="12" cy="14" r="7" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="1.5" />
          <circle cx="36" cy="14" r="7" fill="#10b981" stroke="#d1fae5" strokeWidth="1.5" />
          <circle cx="24" cy="36" r="7" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.5" />
          <text x="12" y="17.5" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="800">1</text>
          <text x="36" y="17.5" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="800">2</text>
          <text x="24" y="39.5" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="800">3</text>
        </svg>
      );
    case 'arrow-puzzle':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="4" y="4" width="18" height="18" rx="5" fill="#22d3ee" stroke="#082f49" strokeWidth="1.5" />
          <path d="M9 13h10M15 9l4 4-4 4" stroke="#082f49" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="26" y="4" width="18" height="18" rx="5" fill="#a855f7" stroke="#2e1065" strokeWidth="1.5" />
          <path d="M35 18V8M31 12l4-4 4 4" stroke="#faf5ff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="4" y="26" width="18" height="18" rx="5" fill="#f59e0b" stroke="#451a03" strokeWidth="1.5" />
          <path d="M13 30v10M9 36l4 4 4-4" stroke="#451a03" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x="26" y="26" width="18" height="18" rx="5" fill="#10b981" stroke="#022c22" strokeWidth="1.5" />
          <path d="M40 35H30M34 31l-4 4 4 4" stroke="#022c22" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="7" y="7" width="34" height="34" rx="8" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="2" />
          <polygon points="24,13 33,24 24,35 15,24" fill={accent} />
          <circle cx="24" cy="24" r="4" fill="#ffffff" fillOpacity="0.85" />
        </svg>
      );
  }
};
