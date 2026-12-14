import { useState } from 'react';
import type { MemoryItem } from '../config/birthdayConfig';

interface KeepsakePhotoProps {
  photoUrl?: string;
  alt: string;
  variant?: MemoryItem['artworkVariant'];
  className?: string;
  objectPositionClass?: string;
}

export function KeepsakePhoto({
  photoUrl,
  alt,
  variant = 'sunset',
  className = '',
  objectPositionClass = 'object-center',
}: KeepsakePhotoProps) {
  const [failed, setFailed] = useState(false);

  if (photoUrl && !failed) {
    return (
      <img
        src={photoUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${objectPositionClass} ${className}`}
      />
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`} role="img" aria-label={alt}>
      {variant === 'sunset' && (
        <svg viewBox="0 0 360 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="ks-sunset-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2c1347" />
              <stop offset="45%" stopColor="#8c3b6b" />
              <stop offset="76%" stopColor="#f08982" />
              <stop offset="100%" stopColor="#ffd39a" />
            </linearGradient>
            <radialGradient id="ks-sunset-sun" cx="50%" cy="66%" r="34%">
              <stop offset="0%" stopColor="#fff4d6" />
              <stop offset="55%" stopColor="#ffba85" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#ff88a2" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="360" height="280" fill="url(#ks-sunset-bg)" />
          <circle cx="180" cy="184" r="95" fill="url(#ks-sunset-sun)" />
          <circle cx="180" cy="184" r="34" fill="#fff3d1" opacity="0.92" />
          {/* Soft horizon shimmer */}
          <rect x="0" y="198" width="360" height="82" fill="#2b123d" opacity="0.65" />
          <ellipse cx="180" cy="216" rx="75" ry="6" fill="#ffd9a8" opacity="0.5" />
          <ellipse cx="180" cy="232" rx="46" ry="4" fill="#ffb899" opacity="0.38" />
          {/* Two silhouettes watching the sunset */}
          <g fill="#1c0a2b">
            <circle cx="152" cy="182" r="11" />
            <path d="M134 260 C134 218 140 198 152 198 C164 198 170 218 170 260 Z" />
            <circle cx="192" cy="188" r="10" />
            <path d="M176 260 C176 222 182 203 192 203 C202 203 208 222 208 260 Z" />
          </g>
          {/* Floating twilight sparkles */}
          <circle cx="72" cy="54" r="1.6" fill="#fff2d6" opacity="0.85" />
          <circle cx="292" cy="48" r="1.8" fill="#ffd9f0" opacity="0.9" />
          <circle cx="255" cy="92" r="1.3" fill="#fff2d6" opacity="0.7" />
        </svg>
      )}

      {variant === 'blossoms' && (
        <svg viewBox="0 0 360 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="ks-blossom-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1f0e38" />
              <stop offset="55%" stopColor="#5d235f" />
              <stop offset="100%" stopColor="#b84a85" />
            </linearGradient>
          </defs>
          <rect width="360" height="280" fill="url(#ks-blossom-bg)" />
          <circle cx="275" cy="68" r="38" fill="#ffe6f2" opacity="0.22" />
          <circle cx="275" cy="68" r="22" fill="#fff4fa" opacity="0.85" />
          {/* Flowering bough */}
          <path d="M-10 110 Q110 85 210 148 Q265 178 330 154" stroke="#3a1639" strokeWidth="6" fill="none" />
          <path d="M115 104 Q158 64 218 60" stroke="#3a1639" strokeWidth="3.5" fill="none" />
          {[
            [64, 96, 16], [108, 86, 18], [156, 114, 21], [204, 144, 19],
            [248, 162, 16], [182, 68, 15], [218, 62, 14], [122, 118, 13],
          ].map(([cx, cy, r], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r={r} fill={idx % 2 === 0 ? '#ff9ec8' : '#ffc2df'} opacity="0.88" />
              <circle cx={cx} cy={cy} r={r * 0.35} fill="#ffe49e" opacity="0.95" />
            </g>
          ))}
          {[
            [82, 185], [148, 212], [235, 224], [295, 198], [52, 238], [186, 178],
          ].map(([x, y], i) => (
            <ellipse
              key={i}
              cx={x}
              cy={y}
              rx="6"
              ry="3.5"
              transform={`rotate(${i * 35} ${x} ${y})`}
              fill="#ffb5d8"
              opacity="0.72"
            />
          ))}
        </svg>
      )}

      {variant === 'lanterns' && (
        <svg viewBox="0 0 360 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="ks-lantern-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#120926" />
              <stop offset="65%" stopColor="#2c154a" />
              <stop offset="100%" stopColor="#5c2459" />
            </linearGradient>
            <radialGradient id="ks-lan-glow" cx="50%" cy="55%" r="55%">
              <stop offset="0%" stopColor="#fff2b5" />
              <stop offset="60%" stopColor="#ff9c5e" />
              <stop offset="100%" stopColor="#d94e67" />
            </radialGradient>
          </defs>
          <rect width="360" height="280" fill="url(#ks-lantern-bg)" />
          {[
            [92, 118, 1], [186, 86, 1.35], [274, 134, 0.92],
            [140, 188, 0.72], [238, 202, 0.65], [64, 192, 0.56],
          ].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
              <circle cx="0" cy="0" r="28" fill="#ffb86c" opacity="0.22" />
              <rect x="-12" y="-17" width="24" height="31" rx="7" fill="url(#ks-lan-glow)" />
              <ellipse cx="0" cy="13" rx="7" ry="2.5" fill="#fff7d6" />
            </g>
          ))}
          <circle cx="52" cy="44" r="1.4" fill="#fff" opacity="0.8" />
          <circle cx="310" cy="54" r="1.7" fill="#ffd9a0" opacity="0.9" />
          <circle cx="222" cy="36" r="1.2" fill="#ffc4e1" opacity="0.8" />
        </svg>
      )}

      {(variant === 'starlight' || variant === 'garden') && (
        <svg viewBox="0 0 360 280" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="ks-star-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#120724" />
              <stop offset="58%" stopColor="#2c124c" />
              <stop offset="100%" stopColor="#581d5c" />
            </linearGradient>
          </defs>
          <rect width="360" height="280" fill="url(#ks-star-bg)" />
          {/* Constellation heart in the sky */}
          <path
            d="M180 175 L122 122 L134 78 L180 104 L226 78 L238 122 Z"
            fill="none"
            stroke="#ffd499"
            strokeWidth="1.4"
            strokeDasharray="3 3"
            opacity="0.72"
          />
          {[
            [180, 175], [122, 122], [134, 78], [180, 104], [226, 78], [238, 122],
          ].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="9" fill="#ff96cc" opacity="0.24" />
              <circle cx={x} cy={y} r="3.2" fill="#fff6d9" />
            </g>
          ))}
          {/* Rolling twilight hills */}
          <path d="M0 245 Q110 205 220 236 T360 226 L360 280 L0 280 Z" fill="#180828" />
          <circle cx="62" cy="58" r="1.5" fill="#fff" opacity="0.75" />
          <circle cx="304" cy="76" r="1.8" fill="#ffd9a0" opacity="0.85" />
          <circle cx="288" cy="166" r="1.4" fill="#ffc4e1" opacity="0.75" />
        </svg>
      )}
    </div>
  );
}
