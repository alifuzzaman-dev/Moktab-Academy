import React from 'react';
import { VideoOff } from 'lucide-react';
import { StudentParticipant } from '../types/classroom';

interface AudioWaveform3DProps {
  active: boolean;
  variant?: 'gold' | 'emerald' | 'light';
  size?: 'sm' | 'md';
}

export const AudioWaveform3D: React.FC<AudioWaveform3DProps> = ({
  active,
  variant = 'emerald',
  size = 'md',
}) => {
  const heightClass = size === 'sm' ? 'h-3.5' : 'h-5';
  const widthClass = size === 'sm' ? 'w-[3px]' : 'w-1';

  const barGradient =
    variant === 'gold'
      ? 'bg-gradient-to-t from-amber-600 via-amber-400 to-yellow-200 shadow-[0_0_8px_rgba(245,158,11,0.45)]'
      : variant === 'light'
      ? 'bg-gradient-to-t from-emerald-300 via-white to-white shadow-[0_0_8px_rgba(255,255,255,0.45)]'
      : 'bg-gradient-to-t from-emerald-700 via-emerald-500 to-emerald-300 shadow-[0_0_8px_rgba(16,185,129,0.4)]';

  const animClasses = [
    'animate-eq-1',
    'animate-eq-2',
    'animate-eq-3',
    'animate-eq-4',
    'animate-eq-5',
  ];

  return (
    <div
      className={`flex items-end gap-[3px] ${heightClass}`}
      aria-label={active ? 'Active voice audio wave' : 'Audio muted'}
    >
      {animClasses.map((anim, idx) => (
        <span
          key={idx}
          className={`${widthClass} rounded-full transition-opacity duration-200 ${
            active ? `${barGradient} ${anim} h-full opacity-100` : 'bg-slate-400/50 h-[28%] opacity-60'
          }`}
        />
      ))}
    </div>
  );
};

export const OpenMushafIcon3D: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="mushafCover" x1="8" y1="48" x2="56" y2="58" gradientUnits="userSpaceOnUse">
        <stop stopColor="#064E3B" />
        <stop offset="0.5" stopColor="#047857" />
        <stop offset="1" stopColor="#022C22" />
      </linearGradient>
      <linearGradient id="pageLeft" x1="10" y1="14" x2="32" y2="48" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FFFDF8" />
        <stop offset="1" stopColor="#EAE0CE" />
      </linearGradient>
      <linearGradient id="pageRight" x1="32" y1="14" x2="54" y2="48" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F5EFE4" />
        <stop offset="1" stopColor="#FAF8F5" />
      </linearGradient>
      <linearGradient id="goldTrim" x1="16" y1="8" x2="48" y2="54" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FBBF24" />
        <stop offset="0.5" stopColor="#D97706" />
        <stop offset="1" stopColor="#B45309" />
      </linearGradient>
    </defs>
    {/* Rehal Stand Base */}
    <path d="M12 50L32 42L52 50L48 55H16L12 50Z" fill="url(#mushafCover)" />
    {/* Gold Spine Ornament */}
    <rect x="30.5" y="16" width="3" height="32" rx="1.5" fill="url(#goldTrim)" />
    {/* Left Page */}
    <path
      d="M9 17C9 14.5 14 13 21 13C26.5 13 30.5 15.2 32 17.5V46.5C30 44.3 25.8 43 20.5 43C14.5 43 10.5 44.5 9 46V17Z"
      fill="url(#pageLeft)"
      stroke="#C9B99B"
      strokeWidth="1.2"
    />
    {/* Right Page */}
    <path
      d="M55 17C55 14.5 50 13 43 13C37.5 13 33.5 15.2 32 17.5V46.5C34 44.3 38.2 43 43.5 43C49.5 43 53.5 44.5 55 46V17Z"
      fill="url(#pageRight)"
      stroke="#C9B99B"
      strokeWidth="1.2"
    />
    {/* Calligraphic Lines Left */}
    <path d="M14 21H27M14 26H27M14 31H25M14 36H27" stroke="#064E3B" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
    {/* Calligraphic Lines Right */}
    <path d="M37 21H50M37 26H50M39 31H50M37 36H50" stroke="#064E3B" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
    {/* Glowing Crescent Accent */}
    <circle cx="32" cy="11" r="4.5" fill="url(#goldTrim)" opacity="0.22" />
    <path
      d="M32.8 7.5C30.8 7.7 29.3 9.4 29.5 11.4C29.7 13.4 31.4 14.9 33.4 14.7C34.3 14.6 35.1 14.2 35.6 13.6C34.2 13.8 32.8 12.9 32.6 11.5C32.4 10 33.3 8.6 34.7 8.3C34.1 7.8 33.5 7.5 32.8 7.5Z"
      fill="url(#goldTrim)"
    />
  </svg>
);

export const SignalBars: React.FC<{ strength: 1 | 2 | 3 | 4 }> = ({ strength }) => (
  <div className="flex items-end gap-[2px] h-3" title={`Connection: ${strength}/4`}>
    {[1, 2, 3, 4].map((level) => (
      <span
        key={level}
        className={`w-[2.5px] rounded-xs ${
          level <= strength ? 'bg-emerald-400' : 'bg-white/25'
        }`}
        style={{ height: `${level * 25}%` }}
      />
    ))}
  </div>
);

interface StudentAvatarProps {
  student: StudentParticipant;
  className?: string;
}

export const StudentAvatar: React.FC<StudentAvatarProps> = ({ student, className = '' }) => {
  if (!student.isCameraOn) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-emerald-950 text-slate-300 ${className}`}
      >
        <div className="w-11 h-11 rounded-full bg-white/10 border border-white/15 flex items-center justify-center mb-1.5 shadow-inner">
          <VideoOff className="w-5 h-5 text-slate-300" />
        </div>
        <span className="text-[11px] font-medium text-slate-300/90">Camera Off</span>
      </div>
    );
  }

  if (student.avatarUrl) {
    return (
      <img
        src={student.avatarUrl}
        alt={`${student.fullName} live video feed`}
        referrerPolicy="no-referrer"
        className={`w-full h-full object-cover object-top ${className}`}
      />
    );
  }

  // Bespoke volumetric SVG video feed portrait for Bilal & Zainab
  const isBilal = student.avatarVariant === 'bilal';
  return (
    <div
      className={`w-full h-full relative overflow-hidden flex items-end justify-center ${
        isBilal
          ? 'bg-gradient-to-b from-[#E8ECE9] via-[#D8E1DC] to-[#C2D1C9]'
          : 'bg-gradient-to-b from-[#F4EFE6] via-[#E9E0D1] to-[#D8CBB8]'
      } ${className}`}
    >
      {/* Soft study background shelves */}
      <div className="absolute inset-x-3 top-3 h-14 rounded-lg bg-white/35 border border-white/40 backdrop-blur-[2px]" />
      <div className="absolute right-4 top-4 w-6 h-6 rounded-full bg-amber-300/40 blur-md" />
      <svg viewBox="0 0 160 160" className="w-[88%] h-[88%] relative z-10" aria-label={student.fullName}>
        <defs>
          <linearGradient id={`skin-${student.id}`} x1="80" y1="32" x2="80" y2="96" gradientUnits="userSpaceOnUse">
            <stop stopColor={isBilal ? '#C68B59' : '#E2AD86'} />
            <stop offset="1" stopColor={isBilal ? '#A96E3E' : '#C98E66'} />
          </linearGradient>
          <linearGradient id={`cloth-${student.id}`} x1="40" y1="104" x2="120" y2="160" gradientUnits="userSpaceOnUse">
            <stop stopColor={isBilal ? '#065F46' : '#1E3A5F'} />
            <stop offset="1" stopColor={isBilal ? '#022C22' : '#0F172A'} />
          </linearGradient>
        </defs>
        {/* Shoulders / Attire */}
        <path
          d="M22 160C24 126 48 110 80 110C112 110 136 126 138 160H22Z"
          fill={`url(#cloth-${student.id})`}
        />
        {!isBilal && (
          /* Zainab Hijab Drape */
          <path
            d="M42 64C42 36 58 24 80 24C102 24 118 36 118 64L124 128C110 140 96 144 80 144C64 144 50 140 36 128L42 64Z"
            fill="#064E3B"
          />
        )}
        {/* Neck */}
        <rect x="69" y="92" width="22" height="24" rx="10" fill={`url(#skin-${student.id})`} />
        {/* Head */}
        <ellipse cx="80" cy="68" rx="25" ry="30" fill={`url(#skin-${student.id})`} />
        {isBilal ? (
          <>
            {/* Hair & Kufi / Short Trim */}
            <path d="M54 58C54 38 65 30 80 30C95 30 106 38 106 58C100 48 92 44 80 44C68 44 60 48 54 58Z" fill="#1E293B" />
            {/* Neat beard */}
            <path d="M56 72C57 89 67 99 80 99C93 99 103 89 104 72C98 81 91 85 80 85C69 85 62 81 56 72Z" fill="#1E293B" opacity="0.88" />
          </>
        ) : (
          /* Hijab Face Framing */
          <path
            d="M54 66C54 44 65 34 80 34C95 34 106 44 106 66C106 54 96 46 80 46C64 46 54 54 54 66Z"
            fill="#047857"
          />
        )}
        {/* Eyes & Gentle Smile */}
        <circle cx="70" cy="66" r="2.3" fill="#1E293B" />
        <circle cx="90" cy="66" r="2.3" fill="#1E293B" />
        <path d="M73 79C76 82 84 82 87 79" stroke="#7C2D12" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </svg>
    </div>
  );
};
