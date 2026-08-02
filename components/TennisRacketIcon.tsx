import React from 'react';

const TennisRacketIcon: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="15" cy="9" r="6" />
      <line x1="9.3" y1="14.7" x2="4" y2="20" />
      <line x1="12.5" y1="6.5" x2="17.5" y2="11.5" />
      <line x1="17.5" y1="6.5" x2="12.5" y2="11.5" />
    </svg>
  );
};

export default TennisRacketIcon;