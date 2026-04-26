// Hand-drawn SVG illustrations for sourdough baking tools

export function BreadLoaf({ size = 80, style = {} }) {
  return (
    <svg width={size} height={size * 0.72} viewBox="0 0 120 86" fill="none" xmlns="http://www.w3.org/2000/svg" style={style}>
      <ellipse cx="60" cy="60" rx="56" ry="24" fill="#c17f24" opacity="0.15"/>
      <path d="M8 58 Q10 30 60 22 Q110 30 112 58 Q110 72 60 76 Q10 72 8 58Z" fill="#d4901a"/>
      <path d="M8 58 Q10 30 60 22 Q110 30 112 58 Q110 72 60 76 Q10 72 8 58Z" fill="url(#breadGrad)"/>
      <path d="M20 42 Q60 18 100 42" stroke="#8b5a10" strokeWidth="1.5" fill="none" opacity="0.4"/>
      {/* Score lines */}
      <path d="M38 28 Q42 50 40 65" stroke="#7a3f10" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.6"/>
      <path d="M55 24 Q59 48 57 66" stroke="#7a3f10" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.6"/>
      <path d="M72 26 Q76 50 74 65" stroke="#7a3f10" strokeWidth="1.8" fill="none" strokeLinecap="round" opacity="0.6"/>
      {/* Flour dusting */}
      <circle cx="45" cy="32" r="2" fill="white" opacity="0.5"/>
      <circle cx="70" cy="28" r="1.5" fill="white" opacity="0.4"/>
      <circle cx="85" cy="38" r="1" fill="white" opacity="0.35"/>
      <defs>
        <radialGradient id="breadGrad" cx="40%" cy="30%" r="65%">
          <stop offset="0%"   stopColor="#e8a040"/>
          <stop offset="50%"  stopColor="#c17f24"/>
          <stop offset="100%" stopColor="#8b5010"/>
        </radialGradient>
      </defs>
    </svg>
  );
}

export function Banneton({ size = 80, style = {} }) {
  return (
    <svg width={size} height={size * 0.9} viewBox="0 0 100 90" fill="none" xmlns="http://www.w3.org/2000/svg" style={style}>
      {/* Shadow */}
      <ellipse cx="50" cy="84" rx="36" ry="5" fill="rgba(0,0,0,0.10)"/>
      {/* Body */}
      <path d="M14 40 Q12 72 50 78 Q88 72 86 40 Q84 16 50 14 Q16 16 14 40Z" fill="#c4935a"/>
      <path d="M14 40 Q12 72 50 78 Q88 72 86 40 Q84 16 50 14 Q16 16 14 40Z" fill="url(#bannetonGrad)"/>
      {/* Rings */}
      {[0,1,2,3,4,5].map(i => (
        <ellipse key={i} cx="50" cy={22 + i * 10} rx={32 - i * 1.5} ry={5 - i * 0.3}
          stroke="#9a6030" strokeWidth="1.2" fill="none" opacity="0.5"/>
      ))}
      {/* Rim */}
      <ellipse cx="50" cy="40" rx="36" ry="7" fill="#b07838" stroke="#8a5820" strokeWidth="1"/>
      {/* Inner */}
      <ellipse cx="50" cy="39" rx="30" ry="5.5" fill="#d4a870" opacity="0.6"/>
      <defs>
        <linearGradient id="bannetonGrad" x1="14" y1="14" x2="86" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#d4a060"/>
          <stop offset="100%" stopColor="#a06830"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

export function DutchOven({ size = 80, style = {} }) {
  return (
    <svg width={size} height={size * 0.85} viewBox="0 0 120 102" fill="none" xmlns="http://www.w3.org/2000/svg" style={style}>
      {/* Shadow */}
      <ellipse cx="60" cy="98" rx="44" ry="4" fill="rgba(0,0,0,0.12)"/>
      {/* Body */}
      <path d="M14 50 Q14 88 60 92 Q106 88 106 50 L102 36 Q90 28 60 28 Q30 28 18 36Z" fill="#2a2a2a"/>
      <path d="M14 50 Q14 88 60 92 Q106 88 106 50 L102 36 Q90 28 60 28 Q30 28 18 36Z" fill="url(#ovenBodyGrad)"/>
      {/* Lid */}
      <ellipse cx="60" cy="36" rx="44" ry="12" fill="#333"/>
      <ellipse cx="60" cy="36" rx="44" ry="12" fill="url(#lidGrad)"/>
      <ellipse cx="60" cy="34" rx="38" ry="9" fill="#444" opacity="0.7"/>
      {/* Handle on lid */}
      <rect x="52" y="22" width="16" height="7" rx="3.5" fill="#555"/>
      <rect x="54" y="24" width="12" height="3" rx="1.5" fill="#777"/>
      {/* Handles sides */}
      <path d="M14 46 Q4 44 4 50 Q4 56 14 54" stroke="#333" strokeWidth="4" fill="none" strokeLinecap="round"/>
      <path d="M106 46 Q116 44 116 50 Q116 56 106 54" stroke="#333" strokeWidth="4" fill="none" strokeLinecap="round"/>
      {/* Shine */}
      <ellipse cx="42" cy="38" rx="8" ry="3" fill="white" opacity="0.08" transform="rotate(-20 42 38)"/>
      <defs>
        <linearGradient id="ovenBodyGrad" x1="14" y1="28" x2="106" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#4a4a4a"/>
          <stop offset="100%" stopColor="#1a1a1a"/>
        </linearGradient>
        <linearGradient id="lidGrad" x1="16" y1="24" x2="104" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#555"/>
          <stop offset="100%" stopColor="#222"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

export function BreadLame({ size = 60, style = {} }) {
  return (
    <svg width={size * 0.5} height={size} viewBox="0 0 40 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={style}>
      {/* Handle */}
      <rect x="14" y="55" width="12" height="38" rx="6" fill="#8b5a10"/>
      <rect x="15" y="56" width="10" height="36" rx="5" fill="#c17f24" opacity="0.5"/>
      {/* Metal rod */}
      <rect x="18" y="18" width="4" height="42" rx="2" fill="#aaa"/>
      <rect x="19" y="18" width="2" height="42" rx="1" fill="#ddd" opacity="0.7"/>
      {/* Blade */}
      <path d="M20 6 Q28 10 26 18 L18 18 Q16 12 20 6Z" fill="#c8c8c8"/>
      <path d="M20 6 Q28 10 26 18 L22 18 Q20 12 20 6Z" fill="#e8e8e8"/>
      {/* Blade shine */}
      <path d="M21 8 Q26 12 24 17" stroke="white" strokeWidth="0.8" opacity="0.6"/>
    </svg>
  );
}

export function ScaleIcon({ size = 60, style = {} }) {
  return (
    <svg width={size} height={size * 0.85} viewBox="0 0 80 68" fill="none" xmlns="http://www.w3.org/2000/svg" style={style}>
      <rect x="8"  y="52" width="64" height="10" rx="5" fill="#c17f24" opacity="0.3"/>
      <rect x="10" y="54" width="60" height="6"  rx="3" fill="#c17f24" opacity="0.6"/>
      <rect x="28" y="44" width="24" height="12" rx="3" fill="#d4901a" opacity="0.4"/>
      <rect x="14" y="16" width="52" height="32" rx="8" fill="#f5ede0" stroke="#c17f24" strokeWidth="1.5"/>
      <rect x="16" y="18" width="48" height="28" rx="7" fill="url(#scaleGrad)"/>
      <text x="40" y="37" textAnchor="middle" fontFamily="'DM Sans',sans-serif" fontSize="12" fontWeight="600" fill="#8b5a10">0.0 g</text>
      <rect x="34" y="8" width="12" height="10" rx="2" fill="#c17f24" opacity="0.5"/>
      <defs>
        <linearGradient id="scaleGrad" x1="14" y1="16" x2="66" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#fffdf6"/>
          <stop offset="100%" stopColor="#f0e4d0"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

export function StarterJarIllustration({ size = 90, style = {} }) {
  return (
    <svg width={size * 0.7} height={size} viewBox="0 0 70 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={style}>
      {/* Lid */}
      <rect x="18" y="4"  width="34" height="10" rx="4" fill="#c17f24" opacity="0.8"/>
      <rect x="14" y="11" width="42" height="6"  rx="3" fill="#d4901a"/>
      {/* Jar body */}
      <rect x="10" y="17" width="50" height="72" rx="6" fill="#e8f4f0" stroke="#a0c4b8" strokeWidth="1.2"/>
      <rect x="12" y="19" width="46" height="68" rx="5" fill="url(#jarGrad)"/>
      {/* Fill */}
      <rect x="12" y="52" width="46" height="35" rx="0 0 5 5" fill="url(#fillGrad)" opacity="0.85"/>
      {/* Bubbles */}
      <circle cx="28" cy="58" r="3.5" fill="white" opacity="0.5"/>
      <circle cx="42" cy="62" r="2.5" fill="white" opacity="0.4"/>
      <circle cx="34" cy="54" r="2"   fill="white" opacity="0.45"/>
      <circle cx="50" cy="57" r="1.8" fill="white" opacity="0.35"/>
      <circle cx="22" cy="65" r="1.5" fill="white" opacity="0.4"/>
      {/* Level line */}
      <line x1="12" y1="52" x2="58" y2="52" stroke="#7ab8a8" strokeWidth="1" opacity="0.6"/>
      {/* Glass shine */}
      <rect x="14" y="20" width="5" height="60" rx="2.5" fill="white" opacity="0.15"/>
      {/* Rubber band marker */}
      <line x1="10" y1="52" x2="60" y2="52" stroke="#c17f24" strokeWidth="1.5" opacity="0.5" strokeDasharray="3 2"/>
      <defs>
        <linearGradient id="jarGrad" x1="12" y1="17" x2="58" y2="87" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#f0faf8"/>
          <stop offset="100%" stopColor="#d8ede8"/>
        </linearGradient>
        <linearGradient id="fillGrad" x1="12" y1="52" x2="58" y2="87" gradientUnits="userSpaceOnUse">
          <stop offset="0%"   stopColor="#a8d8c8"/>
          <stop offset="100%" stopColor="#78b8a0"/>
        </linearGradient>
      </defs>
    </svg>
  );
}
