import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { birthdayConfig } from '../../config/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';

interface Scene6WishesProps {
  onComplete: () => void;
}

interface LanternData {
  id: number;
  wish: string;
  startX: number; // 0..100 %
  startY: number; // 0..100 %
  heartX: number; // 0..100 % final giant heart constellation coord
  heartY: number; // 0..100 %
  swayDelay: number;
  scale: number;
}

export function Scene6Wishes({ onComplete }: Scene6WishesProps) {
  const [releasedIds, setReleasedIds] = useState<number[]>([]);
  const [activeWish, setActiveWish] = useState<{ num: number; text: string } | null>(null);
  const [heartConnected, setHeartConnected] = useState(false);

  const lanterns: LanternData[] = useMemo(() => {
    const count = 21;
    return Array.from({ length: count }, (_, i) => {
      // Parametric heart points across the upper/mid night sky
      const t = (i / count) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      const heartX = 50 + hx * 2.15;
      const heartY = 47 + hy * 1.95;

      // Natural organic scattered grid in lower/mid sky before release
      const col = i % 7;
      const row = Math.floor(i / 7);
      const startX = 11 + col * 13 + (row % 2 === 1 ? 4 : -2);
      const startY = 34 + row * 19 + ((i * 7) % 5) - 2;

      return {
        id: i,
        wish: birthdayConfig.wishes[i] ?? `May wish #${i + 1} bloom beautifully for you, ${birthdayConfig.sisterName}.`,
        startX: Math.max(8, Math.min(92, startX)),
        startY: Math.max(28, Math.min(79, startY)),
        heartX,
        heartY,
        swayDelay: (i % 6) * 0.45,
        scale: 0.88 + (i % 3) * 0.1,
      };
    });
  }, []);

  const handleReleaseLantern = (lantern: LanternData) => {
    if (releasedIds.includes(lantern.id)) return;
    const next = [...releasedIds, lantern.id];
    setReleasedIds(next);
    setActiveWish({ num: lantern.id + 1, text: lantern.wish });
    soundEngine.playLanternRelease(lantern.id);
  };

  const handleReleaseAllRemaining = () => {
    const remaining = lanterns.filter((l) => !releasedIds.includes(l.id));
    if (remaining.length === 0) return;

    remaining.forEach((lantern, idx) => {
      window.setTimeout(() => {
        setReleasedIds((prev) => (prev.includes(lantern.id) ? prev : [...prev, lantern.id]));
        if (idx % 3 === 0 || idx === remaining.length - 1) {
          soundEngine.playLanternRelease(lantern.id);
        }
        if (idx === remaining.length - 1) {
          setActiveWish({ num: lantern.id + 1, text: lantern.wish });
        }
      }, idx * 85);
    });
  };

  useEffect(() => {
    if (releasedIds.length === 21 && !heartConnected) {
      const t = window.setTimeout(() => {
        setHeartConnected(true);
        soundEngine.playSparkle();
      }, 650);
      return () => window.clearTimeout(t);
    }
  }, [releasedIds.length, heartConnected]);

  // Build SVG connecting path for all 21 lanterns forming the giant glowing heart
  const heartPathD = useMemo(() => {
    return (
      lanterns
        .map((l, idx) => `${idx === 0 ? 'M' : 'L'} ${l.heartX.toFixed(2)} ${l.heartY.toFixed(2)}`)
        .join(' ') + ' Z'
    );
  }, [lanterns]);

  return (
    <motion.section
      className="relative w-full min-h-[100dvh] flex flex-col items-center justify-between px-4 pt-14 pb-10 select-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.85 }}
    >
      {/* Header */}
      <div className="relative z-20 text-center max-w-2xl px-2">
        <h2 className="font-hand text-3xl sm:text-5xl text-amber-100 text-glow-gold">
          {heartConnected ? `21 Wishes for ${birthdayConfig.displayName}` : 'The 21 Wishes'}
        </h2>
        <p className="mt-1 font-display italic text-sm sm:text-lg text-pink-100/80 tabular-nums">
          {heartConnected
            ? 'Every wish is now glowing in the sky for you'
            : `Tap a lantern to release a wish into the night sky · ${releasedIds.length} / 21`}
        </p>
      </div>

      {/* Floating Wish Toast (never obscures lanterns) */}
      <div className="relative z-20 min-h-[52px] max-w-xl px-4 flex items-center justify-center text-center pointer-events-none">
        <AnimatePresence mode="wait">
          {activeWish && (
            <motion.p
              key={activeWish.num}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35 }}
              className="font-hand text-xl sm:text-3xl text-amber-100 text-glow-gold leading-snug"
            >
              “{activeWish.text}”
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Interactive Sky Stage with 21 Lanterns */}
      <div className="relative flex-1 w-full max-w-5xl min-h-[380px] sm:min-h-[460px]">
        {/* Giant Connecting Heart Trail when all 21 are released */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full"
        >
          <defs>
            <filter id="wish-heart-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="1.3" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {heartConnected && (
            <motion.path
              d={heartPathD}
              fill="rgba(255, 130, 195, 0.08)"
              stroke="#ffd48a"
              strokeWidth="0.45"
              filter="url(#wish-heart-glow)"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.92 }}
              transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
            />
          )}
        </svg>

        {lanterns.map((lantern) => {
          const isReleased = releasedIds.includes(lantern.id);
          const targetLeft = isReleased ? lantern.heartX : lantern.startX;
          const targetTop = isReleased ? lantern.heartY : lantern.startY;

          return (
            <motion.button
              key={lantern.id}
              type="button"
              onClick={() => handleReleaseLantern(lantern)}
              aria-label={`Release wish lantern ${lantern.id + 1}`}
              initial={{ left: `${lantern.startX}%`, top: `${lantern.startY}%`, opacity: 0, scale: 0.7 }}
              animate={{
                left: `${targetLeft}%`,
                top: `${targetTop}%`,
                opacity: 1,
                scale: isReleased ? (heartConnected ? 0.76 : 0.85) : lantern.scale,
                y: isReleased ? [0, -5, 0] : [0, -8, 0],
              }}
              transition={{
                left: { duration: 1.35, ease: [0.16, 1, 0.3, 1] },
                top: { duration: 1.35, ease: [0.16, 1, 0.3, 1] },
                scale: { duration: 0.6 },
                y: {
                  duration: 3.4 + lantern.swayDelay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: lantern.swayDelay,
                },
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 p-1.5 rounded-full focus-visible:outline-2 focus-visible:outline-[#ffd48a] ${
                isReleased ? 'cursor-default' : 'cursor-pointer hover:scale-115'
              }`}
            >
              {/* Soft golden ember aura */}
              <span
                className="pointer-events-none absolute -inset-2 rounded-full transition-opacity duration-500"
                style={{
                  background: isReleased
                    ? 'radial-gradient(circle, rgba(255, 215, 130, 0.55) 0%, rgba(255, 130, 180, 0.18) 55%, transparent 74%)'
                    : 'radial-gradient(circle, rgba(255, 185, 120, 0.32) 0%, transparent 70%)',
                }}
              />

              {/* Paper Sky Lantern SVG */}
              <svg viewBox="0 0 42 54" className="relative w-8 h-11 sm:w-10 sm:h-13 overflow-visible">
                <defs>
                  <radialGradient id={`lan-${lantern.id}`} cx="50%" cy="62%" r="60%">
                    <stop offset="0%" stopColor="#fff9d6" />
                    <stop offset="52%" stopColor={isReleased ? '#ffb86c' : '#f79c6e'} />
                    <stop offset="100%" stopColor={isReleased ? '#e85d87' : '#a83c63'} />
                  </radialGradient>
                </defs>
                <path
                  d="M9,8 Q21,2 33,8 L36,34 Q21,42 6,34 Z"
                  fill={`url(#lan-${lantern.id})`}
                  stroke="rgba(255, 238, 198, 0.55)"
                  strokeWidth="1"
                />
                <ellipse cx="21" cy="36" rx="9" ry="3.2" fill="#ffe7a6" opacity="0.85" />
                <circle cx="21" cy="36" r="2.8" fill="#ffffff" />
                {!isReleased && (
                  <text
                    x="21"
                    y="24"
                    textAnchor="middle"
                    fill="#3a0d22"
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="Cormorant Garamond, serif"
                  >
                    {lantern.id + 1}
                  </text>
                )}
              </svg>
            </motion.button>
          );
        })}
      </div>

      {/* Bottom Actions */}
      <div className="relative z-20 min-h-[54px] flex items-center justify-center gap-3">
        {!heartConnected && releasedIds.length < 21 && (
          <button
            type="button"
            onClick={handleReleaseAllRemaining}
            className="magical-btn-subtle text-sm sm:text-base px-6 py-2.5"
          >
            <Sparkles className="w-4 h-4 text-amber-200" aria-hidden="true" />
            <span>
              {releasedIds.length === 0 ? 'Release All 21 Wishes' : 'Release Remaining Together'}
            </span>
          </button>
        )}

        {heartConnected && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => {
              soundEngine.playSparkle();
              onComplete();
            }}
            className="magical-btn text-base sm:text-lg px-8 py-3"
          >
            <span>One Last Thing</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </motion.button>
        )}
      </div>
    </motion.section>
  );
}
