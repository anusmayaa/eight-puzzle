import React from 'react';

export function ManhattanIcon({ size, color }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <line x1="8" y1="2" x2="8" y2="22" strokeOpacity="0.25" />
      <line x1="16" y1="2" x2="16" y2="22" strokeOpacity="0.25" />
      <line x1="2" y1="8" x2="22" y2="8" strokeOpacity="0.25" />
      <line x1="2" y1="16" x2="22" y2="16" strokeOpacity="0.25" />
      <polyline points="4,18 16,18 16,6" strokeWidth="2" />
      <circle cx="4" cy="18" r="1.8" fill={color} stroke="none" />
      <circle cx="16" cy="6" r="1.8" fill={color} stroke="none" />
    </svg>
  );
}

ManhattanIcon.defaultProps = { size: 22, color: '#1b1b1b' };

export function MisplacedIcon({ size, color }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
      <line x1="15.5" y1="15.5" x2="19.5" y2="19.5" />
      <line x1="19.5" y1="15.5" x2="15.5" y2="19.5" />
    </svg>
  );
}

MisplacedIcon.defaultProps = { size: 22, color: '#1b1b1b' };
