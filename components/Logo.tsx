
import React, { useState, useEffect } from 'react';

const DEFAULT_LOGO_URL = 'https://res.cloudinary.com/dgajzjnvr/image/upload/v1784542399/%D7%9C%D7%95%D7%92%D7%95_%D7%98%D7%A0%D7%99%D7%A1_wz44xs.png';

const Logo: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className, style }) => {
  const [customLogo, setCustomLogo] = useState(() => {
    return localStorage.getItem('arik_custom_logo') || DEFAULT_LOGO_URL;
  });
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const updateLogo = () => {
      setCustomLogo(localStorage.getItem('arik_custom_logo') || DEFAULT_LOGO_URL);
      setImgError(false);
    };
    window.addEventListener('logo-updated', updateLogo);
    return () => window.removeEventListener('logo-updated', updateLogo);
  }, []);

  if (customLogo && !imgError) {
    return (
      <img
        src={customLogo}
        alt="Arik Mandelbaum Tennis Logo"
        className={className}
        style={{ ...style, objectFit: 'contain' }}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 400 460"
      className={className}
      style={{ ...style, filter: 'drop-shadow(0 0 8px rgba(255, 255, 255, 0.2))' }}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Arik Mandelbaum Tennis Logo"
    >
      <defs>
        <linearGradient id="logoGlow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#FFFFFF', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#F0F0F0', stopOpacity: 0.9 }} />
        </linearGradient>
      </defs>
      
      {/* The AM Hexagonal Monogram */}
      <path
        fill="currentColor"
        d="M200 0L373.2 100V300L200 400L26.8 300V100L200 0ZM200 40L61.4 120V280L200 360L338.6 280V120L200 40Z"
        opacity="0.1"
      />
      
      <path
        fill="currentColor"
        d="M200 20L380 123.9V336.1L200 440L20 336.1V123.9L20 20ZM200 70.8L82.1 138.9V301.1L200 369.2L317.9 301.1V138.9L200 70.8Z"
        style={{ display: 'none' }} /* Reference path for construction */
      />

      {/* Main Stylized AM Structure */}
      <path
        fill="currentColor"
        d="M200 40L373 140V320L200 420L27 320V140L200 40ZM285 200L200 151L115 200V300L145 320V218L200 186L255 218V320L285 300V200ZM185 220V355L215 355V220L200 211L185 220ZM100 160L55 186V300L85 318V200L100 192L115 200V170L100 160ZM300 160L285 170V200L300 192L315 200V318L345 300V186L300 160Z"
      />
      
      {/* Precision Geometric Paths for the 'AM' Symbol */}
      <g fill="currentColor">
        {/* Left Side (A part) */}
        <path d="M47 151L200 63V115L81 183V312L47 293V151Z" />
        {/* Right Side (M part) */}
        <path d="M353 151V293L319 312V183L200 115V63L353 151Z" />
        {/* Center M-Structure */}
        <path d="M200 170L280 216V345L246 325V235L200 208L154 235V325L120 345V216L200 170Z" />
        {/* Bottom Connectors */}
        <path d="M183 250V380L200 390L217 380V250L200 240L183 250Z" />
      </g>
    </svg>
  );
};

export default Logo;
