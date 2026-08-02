import React, { useState, useEffect } from 'react';
import { TENNIS_PLAYERS, TennisPlayer } from './tennisPlayersData';

// --- COLOR CONSTANTS ---
export const PROFILE_COLORS = {
  bgStart: '#000000',
  bgEnd: '#0a0d14',
  accent: '#CCFF00',
  textSecondary: '#8892a4',
  border: 'rgba(255, 255, 255, 0.2)',
  glassBg: 'rgba(255, 255, 255, 0.05)',
};

// --- LIQUID GLASS CARD WRAPPER (iOS 26 3D STYLE) ---
export const LiquidGlassCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  glowOnHover?: boolean;
}> = ({ children, className = '', glowOnHover = true }) => {
  return (
    <div
      className={`relative backdrop-blur-2xl bg-white/[0.05] border border-white/20 rounded-3xl p-6 
      shadow-[0_20px_60px_rgba(0,0,0,0.6)] overflow-hidden transition-all duration-300 ease-out
      ${glowOnHover ? 'hover:scale-[1.03] hover:border-[#CCFF00]/50 hover:shadow-[0_20px_50px_rgba(204,255,0,0.22)]' : ''}
      ${className}`}
      style={{
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
      }}
    >
      {/* Glossy Top Glass Edge Highlight (תחושת עובי זכוכית) */}
      <div className="absolute top-0 inset-x-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/60 to-transparent pointer-events-none" />
      <div className="absolute top-0 inset-x-0 h-4 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />

      {/* Subtle Bottom Reflection Overlay (אפקט reflection עדין בתחתית) */}
      <div className="absolute bottom-0 inset-x-0 h-10 bg-gradient-to-t from-white/[0.05] to-transparent pointer-events-none" />

      {/* Inner Card Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
};

// --- COUNT-UP NUMBER ANIMATION ---
export const CountUpNumber: React.FC<{
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}> = ({ value, decimals = 0, prefix = '', suffix = '', className = '' }) => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let animationFrameId: number;
    let startTime: number | null = null;
    const duration = 1400; // ms

    const animate = (now: number) => {
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(eased * value);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [value]);

  return (
    <span className={className}>
      {prefix}
      {current.toFixed(decimals)}
      {suffix}
    </span>
  );
};

// --- TENNIS COURT BACKGROUND TEXTURE ---
export const TennisCourtTexture: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
      {/* Subtle diagonal lines texture */}
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage: `repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.04) 0px, rgba(255, 255, 255, 0.04) 1px, transparent 1px, transparent 16px)`,
        }}
      />

      {/* Very thin Tennis Court Lines overlay */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.08] stroke-white"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 800 500"
        preserveAspectRatio="none"
        fill="none"
        strokeWidth="1.2"
      >
        {/* Court outer boundary */}
        <rect x="50" y="40" width="700" height="420" rx="4" />
        {/* Singles sidelines */}
        <line x1="50" y1="90" x2="750" y2="90" />
        <line x1="50" y1="410" x2="750" y2="410" />
        {/* Service lines */}
        <line x1="200" y1="90" x2="200" y2="410" />
        <line x1="600" y1="90" x2="600" y2="410" />
        {/* Center service line */}
        <line x1="200" y1="250" x2="600" y2="250" />
        {/* Net line */}
        <line x1="400" y1="30" x2="400" y2="470" strokeWidth="2.5" strokeDasharray="6 4" />
        {/* Center mark */}
        <line x1="50" y1="250" x2="70" y2="250" />
        <line x1="730" y1="250" x2="750" y2="250" />
      </svg>
    </div>
  );
};

// --- ROTATING AVATAR BORDER (iOS 26 GLOSS GLASS + #CCFF00) ---
export const RotatingAvatarBorder: React.FC<{
  src: string;
  alt: string;
  className?: string;
}> = ({ src, alt, className = '' }) => {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Outer spinning border ring */}
      <div className="absolute inset-[-6px] rounded-full p-[3px] overflow-hidden">
        <div
          className="w-full h-full rounded-full animate-[spin_9s_linear_infinite]"
          style={{
            background: 'conic-gradient(from 0deg, #CCFF00 0%, transparent 30%, rgba(255,255,255,0.8) 50%, transparent 80%, #CCFF00 100%)',
          }}
        />
      </div>

      {/* Outer Liquid Glass Glow */}
      <div className="absolute inset-0 rounded-full shadow-[0_0_35px_rgba(204,255,0,0.35)]" />

      {/* Avatar Glass Frame Container */}
      <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full p-1.5 bg-white/10 backdrop-blur-2xl border-2 border-white/40 z-10 overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.8)]">
        {/* Top Gloss Arc */}
        <div className="absolute top-0 inset-x-0 h-10 bg-gradient-to-b from-white/30 to-transparent z-20 pointer-events-none" />
        <img
          src={src}
          alt={alt}
          className="w-full h-full rounded-full object-cover bg-black"
        />
      </div>
    </div>
  );
};

// --- SHIMMER PLAYER NAME ---
export const ShimmerPlayerName: React.FC<{ name: string }> = ({ name }) => {
  return (
    <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white relative inline-block">
      <span
        className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#CCFF00] to-white bg-[length:200%_auto] animate-[shimmer_4s_easeInOut_infinite]"
        style={{
          backgroundImage: 'linear-gradient(110deg, #ffffff 30%, #CCFF00 50%, #ffffff 70%)',
          backgroundSize: '200% 100%',
        }}
      >
        {name}
      </span>
    </h2>
  );
};

// --- LIQUID GLASS PULSING LEVEL BADGE (#CCFF00) ---
export const PulsingLevelBadge: React.FC<{
  level: number;
  badgeText: string;
}> = ({ level, badgeText }) => {
  return (
    <div className="relative inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-xl border border-white/30 text-[#CCFF00] font-black text-xs sm:text-sm shadow-[0_10px_25px_rgba(204,255,0,0.25)]">
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-white/60 to-transparent" />
      <span className="relative flex h-2.5 w-2.5">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#CCFF00] opacity-80" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#CCFF00]" />
      </span>
      <span>רמה {level}</span>
      <span className="text-[10px] bg-[#CCFF00] text-slate-950 px-2 py-0.5 rounded-full font-black shadow-sm">
        NTRP {badgeText}
      </span>
    </div>
  );
};

// --- SPEEDOMETER GAUGE FOR PLAYING LEVEL (LIQUID GLASS 3D) ---
export const SpeedometerGauge: React.FC<{
  level: number; // 1 to 10
  title: string;
  badge: string;
}> = ({ level, title, badge }) => {
  const normalizedLevel = Math.min(Math.max(level, 1), 10);
  const angle = -100 + ((normalizedLevel - 1) / 9) * 200;

  return (
    <LiquidGlassCard className="flex flex-col items-center text-center">
      <div className="w-full flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-[#8892a4] uppercase tracking-wider flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#CCFF00] shadow-[0_0_8px_#CCFF00]" />
          רמת משחק במגרש
        </span>
        <span className="text-xs font-black text-[#CCFF00] bg-white/10 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-white/20 shadow-sm">
          NTRP {badge}
        </span>
      </div>

      {/* SVG Speedometer Dial */}
      <div className="relative w-44 h-28 my-1 flex items-center justify-center">
        <svg className="w-full h-full overflow-visible" viewBox="0 0 160 100">
          <defs>
            <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="80%" stopColor="#a3e635" />
              <stop offset="100%" stopColor="#CCFF00" />
            </linearGradient>
            <filter id="glowNeedle" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Background Arc */}
          <path
            d="M 15,90 A 65,65 0 0,1 145,90"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="12"
            strokeLinecap="round"
          />

          {/* Colored Active Arc */}
          <path
            d="M 15,90 A 65,65 0 0,1 145,90"
            fill="none"
            stroke="url(#gaugeGrad)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray="205"
            strokeDashoffset={205 - (normalizedLevel / 10) * 205}
            className="transition-all duration-1000 ease-out"
          />

          {/* Tick Marks around Dial */}
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((t) => {
            const tickAngle = (-100 + ((t - 1) / 9) * 200) * (Math.PI / 180);
            const x1 = 80 + 52 * Math.sin(tickAngle);
            const y1 = 90 - 52 * Math.cos(tickAngle);
            const x2 = 80 + 60 * Math.sin(tickAngle);
            const y2 = 90 - 60 * Math.cos(tickAngle);
            return (
              <line
                key={t}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={t <= normalizedLevel ? '#CCFF00' : 'rgba(255,255,255,0.2)'}
                strokeWidth={t % 2 === 0 ? '2' : '1'}
              />
            );
          })}

          {/* Needle Dial pivot cap */}
          <circle cx="80" cy="90" r="9" fill="#000000" stroke="#CCFF00" strokeWidth="3" />
          <circle cx="80" cy="90" r="3" fill="#CCFF00" />

          {/* Rotating Speedometer Needle */}
          <g
            style={{
              transform: `rotate(${angle}deg)`,
              transformOrigin: '80px 90px',
              transition: 'transform 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
            filter="url(#glowNeedle)"
          >
            <line x1="80" y1="90" x2="80" y2="30" stroke="#CCFF00" strokeWidth="3.5" strokeLinecap="round" />
            <polygon points="76,85 84,85 80,24" fill="#CCFF00" />
          </g>
        </svg>

        {/* Center Current Numeric Indicator */}
        <div className="absolute bottom-0 text-center">
          <span className="text-2xl font-black text-white tracking-tight">
            <CountUpNumber value={level} decimals={1} />
          </span>
          <span className="text-[10px] text-[#8892a4] block -mt-1 font-bold">מתוך 10</span>
        </div>
      </div>

      <p className="text-xs font-bold text-white mt-1">{title}</p>
      <span className="text-[11px] text-[#8892a4] mt-0.5">מד מהירות ביצוע ומיומנות טקטית</span>
    </LiquidGlassCard>
  );
};

// --- FAVORITE SHOT WITH LARGE RACQUET ICON (LIQUID GLASS 3D) ---
export const FavoriteShotRacquet: React.FC<{
  favoriteShot: string;
}> = ({ favoriteShot }) => {
  return (
    <LiquidGlassCard className="flex flex-col justify-between">
      {/* Background Racquet Glow Effect */}
      <div className="absolute -left-6 -bottom-6 w-32 h-32 bg-[#CCFF00]/15 rounded-full blur-2xl pointer-events-none group-hover:bg-[#CCFF00]/25 transition-all duration-500" />

      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-[#8892a4] uppercase tracking-wider flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#CCFF00] shadow-[0_0_8px_#CCFF00]" />
          חבטה אהובה
        </span>
        <span className="text-[10px] bg-white/10 backdrop-blur-md text-[#CCFF00] font-bold px-2.5 py-0.5 rounded-full border border-white/20">
          חבטת מחץ
        </span>
      </div>

      <div className="flex items-center gap-4 my-2 relative z-10">
        {/* Large Detailed Racquet Icon (#CCFF00) */}
        <div className="relative p-3.5 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/30 flex items-center justify-center shadow-[0_10px_25px_rgba(204,255,0,0.25)] shrink-0 group-hover:scale-105 transition-transform duration-300">
          <svg
            className="w-12 h-12 text-[#CCFF00]"
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Racquet Frame */}
            <ellipse cx="32" cy="22" rx="16" ry="20" stroke="#CCFF00" strokeWidth="2.8" />
            {/* String Pattern */}
            <line x1="22" y1="12" x2="42" y2="12" stroke="#CCFF00" strokeWidth="1" strokeOpacity="0.8" />
            <line x1="18" y1="18" x2="46" y2="18" stroke="#CCFF00" strokeWidth="1" strokeOpacity="0.8" />
            <line x1="17" y1="24" x2="47" y2="24" stroke="#CCFF00" strokeWidth="1" strokeOpacity="0.8" />
            <line x1="19" y1="30" x2="45" y2="30" stroke="#CCFF00" strokeWidth="1" strokeOpacity="0.8" />
            <line x1="24" y1="8" x2="24" y2="36" stroke="#CCFF00" strokeWidth="1" strokeOpacity="0.8" />
            <line x1="32" y1="4" x2="32" y2="40" stroke="#CCFF00" strokeWidth="1" strokeOpacity="0.8" />
            <line x1="40" y1="8" x2="40" y2="36" stroke="#CCFF00" strokeWidth="1" strokeOpacity="0.8" />
            {/* Throat */}
            <path d="M24 40 L28 48 H36 L40 40" stroke="#CCFF00" strokeWidth="2.5" fill="none" />
            {/* Handle */}
            <rect x="29" y="48" width="6" height="13" rx="1.5" fill="#CCFF00" />
            <line x1="29" y1="51" x2="35" y2="51" stroke="#000000" strokeWidth="1" />
            <line x1="29" y1="54" x2="35" y2="54" stroke="#000000" strokeWidth="1" />
            <line x1="29" y1="57" x2="35" y2="57" stroke="#000000" strokeWidth="1" />
            {/* Tennis Ball impact spark */}
            <circle cx="36" cy="18" r="4" fill="#CCFF00" />
            <circle cx="36" cy="18" r="7" stroke="#CCFF00" strokeWidth="1" strokeDasharray="2 2" />
          </svg>
        </div>

        <div>
          <h3 className="text-2xl font-black text-white tracking-wide">
            {favoriteShot}
          </h3>
          <p className="text-xs text-[#8892a4] mt-1">
            החבטה המרכזית שיוצרת יתרון ומנצחת נקודות
          </p>
        </div>
      </div>
    </LiquidGlassCard>
  );
};

// --- FAVORITE PLAYER WITH WIKIPEDIA API PHOTO & FLAG (LIQUID GLASS 3D) ---
const WIKI_PLAYER_FALLBACKS: Record<string, string> = {
  "novak djokovic": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Novak_Djokovic_at_the_2023_US_Open_%28cropped%29.jpg/440px-Novak_Djokovic_at_the_2023_US_Open_%28cropped%29.jpg",
  "carlos alcaraz": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Carlos_Alcaraz_2023.jpg/440px-Carlos_Alcaraz_2023.jpg",
  "jannik sinner": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Jannik_Sinner_2023.jpg/440px-Jannik_Sinner_2023.jpg",
  "rafael nadal": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Rafael_Nadal_2022.jpg/440px-Rafael_Nadal_2022.jpg",
  "roger federer": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Roger_Federer_2019.jpg/440px-Roger_Federer_2019.jpg",
  "iga swiatek": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Iga_Swiatek_2023.jpg/440px-Iga_Swiatek_2023.jpg",
  "aryna sabalenka": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Aryna_Sabalenka_2023.jpg/440px-Aryna_Sabalenka_2023.jpg",
  "coco gauff": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/Coco_Gauff_2023.jpg/440px-Coco_Gauff_2023.jpg",
};

export const FavoritePlayerWiki: React.FC<{
  favoritePlayerName: string;
}> = ({ favoritePlayerName }) => {
  const flagMatch = favoritePlayerName.match(/[\uD83C-\uDBFF\uDC00-\uDFFF]{2}/);
  const flag = flagMatch ? flagMatch[0] : '🎾';

  const playerEntry = TENNIS_PLAYERS.find(
    (p) =>
      favoritePlayerName.includes(p.nameHebrew) ||
      favoritePlayerName.includes(p.nameEnglish)
  );

  return (
    <LiquidGlassCard className="flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-[#8892a4] uppercase tracking-wider flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#CCFF00] shadow-[0_0_8px_#CCFF00]" />
          שחקן אהוב
        </span>
        <span className="text-xs text-white bg-white/10 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-white/20 font-bold flex items-center gap-1">
          <span>{flag}</span>
          <span>{playerEntry?.countryCode || 'ATP'}</span>
        </span>
      </div>

      <div className="my-1.5">
        <h3 className="text-lg sm:text-xl font-black text-white tracking-tight flex items-center gap-2">
          <span>{favoritePlayerName || 'רוג\'ר פדרר 🇨🇭'}</span>
        </h3>
        <p className="text-xs text-[#8892a4] mt-1 font-medium">
          {playerEntry?.nameEnglish || 'Tennis Legend'} • {playerEntry?.tour || 'ATP/WTA'} Tour
        </p>
      </div>

      <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-[#8892a4]">
        <span>ההשראה המקצועית למגרש</span>
        <span className="text-[#CCFF00] font-bold">⭐ Pro Inspiration</span>
      </div>
    </LiquidGlassCard>
  );
};

// --- PLAYING STYLE TAG WITH GLOW ANIMATION (LIQUID GLASS 3D) ---
export const PlayingStyleGlow: React.FC<{
  styleName: string;
}> = ({ styleName }) => {
  return (
    <LiquidGlassCard className="flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-[#8892a4] uppercase tracking-wider flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#CCFF00] shadow-[0_0_8px_#CCFF00]" />
          סגנון משחק
        </span>
        <span className="text-[10px] text-[#CCFF00] bg-white/10 backdrop-blur-md px-2.5 py-0.5 rounded-full font-bold border border-white/20">
          אסטרטגיית מגרש
        </span>
      </div>

      <div className="my-3 flex flex-col items-start gap-3">
        <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#CCFF00]/15 border-2 border-[#CCFF00] text-[#CCFF00] font-black text-lg tracking-wide">
          <span className="text-xl">⚡</span>
          <span>{styleName}</span>
        </div>

        <p className="text-xs text-[#8892a4]">
          סגנון המשחק המאפיין את בניית הנקודות והתנועה בקו האחורי/רשת.
        </p>
      </div>
    </LiquidGlassCard>
  );
};

// --- PREFERRED SURFACE BADGE WITH COLORFUL SURFACE ICON (LIQUID GLASS 3D) ---
export const PreferredSurfaceBadge: React.FC<{
  surface: string; // קשה | חימר | דשא
}> = ({ surface }) => {
  const getSurfaceDetails = (s: string) => {
    switch (s) {
      case 'חימר':
        return {
          title: 'משטח חימר (Clay)',
          bg: 'from-[#ea580c] to-[#9a3412]',
          borderColor: '#f97316',
          iconColor: '#ffedd5',
          icon: '🧱',
          courtName: 'Roland Garros Style',
          speed: 'איטי עם קפיצה גבוהה',
        };
      case 'דשא':
        return {
          title: 'משטח דשא (Grass)',
          bg: 'from-[#15803d] to-[#14532d]',
          borderColor: '#22c55e',
          iconColor: '#dcfce7',
          icon: '🌱',
          courtName: 'Wimbledon Style',
          speed: 'מהיר עם קפיצה נמוכה',
        };
      case 'קשה':
      default:
        return {
          title: 'משטח קשה (Hard Court)',
          bg: 'from-[#0284c7] to-[#0369a1]',
          borderColor: '#38bdf8',
          iconColor: '#e0f2fe',
          icon: '🎾',
          courtName: '',
          speed: '',
        };
    }
  };

  const details = getSurfaceDetails(surface);

  return (
    <LiquidGlassCard className="flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-[#8892a4] uppercase tracking-wider flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#CCFF00] shadow-[0_0_8px_#CCFF00]" />
          משטח מועדף
        </span>
        <span className="text-[10px] text-white bg-white/10 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-white/20 font-bold">
          תנאי מגרש
        </span>
      </div>

      <div className="my-2 flex items-center gap-4">
        {/* Colorful Surface Icon Box */}
        <div
          className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${details.bg} flex flex-col items-center justify-center text-2xl shadow-[0_10px_25px_rgba(0,0,0,0.5)] border-2 shrink-0 group-hover:scale-105 transition-transform duration-300`}
          style={{ borderColor: details.borderColor }}
        >
          <span>{details.icon}</span>
        </div>

        <div>
          <h3 className="text-xl font-black text-white">{details.title}</h3>
          {details.courtName && <p className="text-xs font-bold text-[#CCFF00] mt-0.5">{details.courtName}</p>}
          {details.speed && <p className="text-[11px] text-[#8892a4] mt-1">{details.speed}</p>}
        </div>
      </div>
    </LiquidGlassCard>
  );
};

// --- HORIZONTAL STATS ROW (LIQUID GLASS 3D) ---
export const HorizontalStatsBar: React.FC<{
  stats: Array<{
    label: string;
    numericValue: number;
    suffix?: string;
    prefix?: string;
    decimals?: number;
    subLabel: string;
  }>;
}> = ({ stats }) => {
  return (
    <LiquidGlassCard className="w-full my-6 p-4 sm:p-6" glowOnHover={false}>
      {/* Horizontal Stats List */}
      <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-white/15 gap-4 md:gap-0">
        {stats.map((stat, idx) => (
          <div
            key={idx}
            className="flex flex-col items-center justify-center p-3 sm:p-4 text-center group hover:bg-white/[0.06] transition-colors rounded-2xl"
          >
            {/* Big Number on Top */}
            <div className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-[#CCFF00] to-white tracking-tight">
              <CountUpNumber
                value={stat.numericValue}
                decimals={stat.decimals || 0}
                prefix={stat.prefix || ''}
                suffix={stat.suffix || ''}
              />
            </div>

            {/* Title & Small Label Underneath */}
            <span className="text-xs sm:text-sm font-bold text-white mt-1">
              {stat.label}
            </span>
            <span className="text-[11px] text-[#8892a4] mt-0.5 font-medium">
              {stat.subLabel}
            </span>
          </div>
        ))}
      </div>
    </LiquidGlassCard>
  );
};

