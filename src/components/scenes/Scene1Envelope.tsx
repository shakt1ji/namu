import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles } from 'lucide-react';
import { birthdayConfig } from '../../config/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';

interface Scene1EnvelopeProps {
  onComplete: () => void;
}

type EnvelopePhase = 'idle' | 'rotating' | 'breaking' | 'opening' | 'flying';

export function Scene1Envelope({ onComplete }: Scene1EnvelopeProps) {
  const [phase, setPhase] = useState<EnvelopePhase>('idle');
  const [showSubtitle, setShowSubtitle] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setShowSubtitle(true), 1100);
    return () => window.clearTimeout(t);
  }, []);

  const handleOpen = () => {
    if (phase !== 'idle') return;
    soundEngine.startExperienceAudio();
    soundEngine.playEnvelopeOpen();

    setPhase('rotating');
    window.setTimeout(() => {
      setPhase('breaking');
      soundEngine.playSparkle();
    }, 480);
    window.setTimeout(() => {
      setPhase('opening');
    }, 980);
    window.setTimeout(() => {
      setPhase('flying');
    }, 1520);
    window.setTimeout(() => {
      onComplete();
    }, 2650);
  };

  return (
    <motion.section
      className="relative w-full min-h-[100dvh] flex flex-col items-center justify-center px-5 pt-14 pb-12 select-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.08 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Soft rose garden silhouettes in lower corners */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 240"
        className="pointer-events-none fixed bottom-0 left-0 w-full h-36 sm:h-48 opacity-75"
        preserveAspectRatio="none"
      >
        <defs>
          <radialGradient id="rose-l" cx="20%" cy="80%" r="50%">
            <stop offset="0%" stopColor="#ff7ab8" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#1b092c" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="rose-r" cx="85%" cy="80%" r="50%">
            <stop offset="0%" stopColor="#ff8fc4" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#1b092c" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1440" height="240" fill="url(#rose-l)" />
        <rect width="1440" height="240" fill="url(#rose-r)" />
        {/* Left & right blooming rose clusters */}
        <g opacity="0.88">
          <circle cx="85" cy="215" r="54" fill="#8b285c" />
          <circle cx="90" cy="205" r="38" fill="#d44d8a" />
          <circle cx="94" cy="198" r="21" fill="#ff9cc9" />
          <circle cx="178" cy="228" r="42" fill="#701f4e" />
          <circle cx="178" cy="220" r="26" fill="#e0609b" />
          <circle cx="1350" cy="212" r="58" fill="#8b285c" />
          <circle cx="1342" cy="202" r="40" fill="#d8528f" />
          <circle cx="1338" cy="195" r="22" fill="#ffa3ce" />
          <circle cx="1252" cy="228" r="40" fill="#6b1d4a" />
          <circle cx="1250" cy="220" r="24" fill="#df639c" />
        </g>
      </svg>

      {/* Poetic Header Text */}
      <div className="relative z-10 text-center max-w-2xl mb-10 sm:mb-12">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: phase === 'flying' ? 0 : 0.92, y: 0 }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="font-display italic text-lg sm:text-2xl text-pink-100/90 tracking-wide text-balance"
        >
          {birthdayConfig.openingIntroLine}
        </motion.p>

        <AnimatePresence>
          {showSubtitle && (
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: phase === 'flying' ? 0 : 1, y: 0 }}
              transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3 font-hand text-3xl sm:text-5xl text-pink-200 text-glow-pink text-balance leading-tight"
            >
              {birthdayConfig.openingSubtitle}
            </motion.h1>
          )}
        </AnimatePresence>
      </div>

      {/* 3D Glowing Floating Envelope */}
      <motion.div
        className="relative z-10 flex items-center justify-center"
        style={{ perspective: 1200 }}
        animate={
          phase === 'rotating'
            ? { rotateY: [0, -14, 12, 0], scale: 1.04 }
            : phase === 'flying'
              ? { scale: 1.16, y: 40, opacity: 0 }
              : { scale: 1, y: 0, opacity: 1 }
        }
        transition={{ duration: phase === 'flying' ? 1.05 : 0.65, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Ambient Rose-Gold Aura */}
        <div
          className="absolute -inset-10 rounded-full animate-pulse-aura pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 130, 195, 0.36) 0%, rgba(255, 200, 140, 0.14) 48%, transparent 72%)',
          }}
        />

        <div
          role="button"
          tabIndex={0}
          aria-label="Open birthday envelope"
          onClick={handleOpen}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpen();
            }
          }}
          className={`relative w-[290px] h-[196px] sm:w-[370px] sm:h-[246px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd48a] rounded-xl ${
            phase === 'idle' ? 'animate-float-slow' : ''
          }`}
        >
          {/* Glowing Letter Flying Out */}
          <motion.div
            className="absolute left-4 right-4 top-3 bottom-4 rounded-lg parchment-paper flex flex-col items-center justify-center px-5 text-center pointer-events-none"
            initial={{ y: 0, opacity: 0, scale: 0.92 }}
            animate={
              phase === 'opening'
                ? { y: -64, opacity: 1, scale: 0.98 }
                : phase === 'flying'
                  ? { y: -260, opacity: 1, scale: 1.18, rotate: -2 }
                  : { y: 0, opacity: 0, scale: 0.92 }
            }
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
            style={{ zIndex: 15 }}
          >
            <div className="w-10 h-0.5 bg-rose-300/80 rounded-full mb-3" />
            <p className="font-hand text-2xl sm:text-3xl text-rose-900">
              For {birthdayConfig.displayName}
            </p>
            <p className="font-display italic text-sm text-rose-700/80 mt-1">
              Your magic begins now...
            </p>
          </motion.div>

          {/* Envelope Back Body */}
          <div
            className="absolute inset-0 rounded-xl overflow-hidden border border-pink-200/55"
            style={{
              background:
                'linear-gradient(145deg, rgba(255, 185, 220, 0.95) 0%, rgba(235, 118, 176, 0.95) 58%, rgba(196, 86, 148, 0.96) 100%)',
              boxShadow:
                '0 24px 60px rgba(10, 2, 22, 0.65), 0 0 42px rgba(255, 128, 194, 0.42), inset 0 1px 2px rgba(255, 245, 250, 0.7)',
              zIndex: 10,
            }}
          >
            {/* Inner Warm Glow when open */}
            <motion.div
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: phase === 'opening' || phase === 'flying' ? 1 : 0 }}
              style={{
                background:
                  'radial-gradient(circle at 50% 35%, rgba(255, 240, 200, 0.85), rgba(255, 165, 210, 0.25) 65%, transparent 100%)',
              }}
            />
          </div>

          {/* Envelope Front Fold Triangles */}
          <svg
            viewBox="0 0 370 246"
            className="absolute inset-0 w-full h-full pointer-events-none rounded-xl"
            style={{ zIndex: 20 }}
          >
            <defs>
              <linearGradient id="env-side-l" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffc1e0" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#de6fa7" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id="env-side-r" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffb6db" stopOpacity="0.92" />
                <stop offset="100%" stopColor="#d4639c" stopOpacity="0.95" />
              </linearGradient>
              <linearGradient id="env-bottom" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#f598c7" />
                <stop offset="100%" stopColor="#c4508b" />
              </linearGradient>
            </defs>
            <polygon points="0,0 185,134 0,246" fill="url(#env-side-l)" />
            <polygon points="370,0 185,134 370,246" fill="url(#env-side-r)" />
            <polygon points="0,246 185,118 370,246" fill="url(#env-bottom)" />
            <path
              d="M0,246 L185,118 L370,246"
              fill="none"
              stroke="rgba(255, 232, 244, 0.55)"
              strokeWidth="1.5"
            />
          </svg>

          {/* Top Flap (opens in 3D) */}
          <motion.div
            className="absolute inset-x-0 top-0 h-[58%] origin-top pointer-events-none"
            style={{
              zIndex: phase === 'opening' || phase === 'flying' ? 12 : 25,
              transformStyle: 'preserve-3d',
            }}
            animate={{
              rotateX: phase === 'opening' || phase === 'flying' ? -172 : 0,
            }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
          >
            <svg viewBox="0 0 370 144" className="w-full h-full drop-shadow-md">
              <defs>
                <linearGradient id="env-flap" x1="0.5" y1="0" x2="0.5" y2="1">
                  <stop offset="0%" stopColor="#ffd4ea" />
                  <stop offset="100%" stopColor="#e57ab0" />
                </linearGradient>
              </defs>
              <path
                d="M0,6 Q0,0 8,0 L362,0 Q370,0 370,6 L185,136 Z"
                fill="url(#env-flap)"
                stroke="rgba(255, 235, 245, 0.65)"
                strokeWidth="1.4"
              />
            </svg>
          </motion.div>

          {/* Heart Wax Seal + Fracture Particles */}
          <div
            className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 pointer-events-none"
            style={{ zIndex: 30 }}
          >
            <AnimatePresence>
              {(phase === 'idle' || phase === 'rotating') && (
                <motion.div
                  key="seal-intact"
                  exit={{ scale: 1.25, opacity: 0 }}
                  transition={{ duration: 0.32 }}
                  className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center"
                  style={{
                    background:
                      'radial-gradient(circle at 35% 30%, #f59e72 0%, #c83358 48%, #7d1532 100%)',
                    boxShadow:
                      '0 6px 18px rgba(45, 4, 20, 0.65), 0 0 22px rgba(255, 190, 120, 0.55), inset 0 2px 3px rgba(255, 224, 195, 0.6)',
                  }}
                >
                  <svg viewBox="0 0 32 32" className="w-7 h-7 fill-amber-100/90 drop-shadow">
                    <path d="M16 27.2l-1.4-1.3C8.4 20.3 4.5 16.8 4.5 12.2 4.5 8.6 7.3 5.8 10.9 5.8c2 0 4 1 5.1 2.5 1.1-1.5 3.1-2.5 5.1-2.5 3.6 0 6.4 2.8 6.4 6.4 0 4.6-3.9 8.1-10.1 13.7L16 27.2z" />
                  </svg>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Breaking spark burst */}
            {phase === 'breaking' && (
              <div className="relative">
                {Array.from({ length: 14 }).map((_, i) => {
                  const angle = (i / 14) * Math.PI * 2;
                  const dist = 34 + (i % 3) * 18;
                  return (
                    <motion.span
                      key={i}
                      initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                      animate={{
                        x: Math.cos(angle) * dist,
                        y: Math.sin(angle) * dist,
                        scale: 0,
                        opacity: 0,
                      }}
                      transition={{ duration: 0.58, ease: 'easeOut' }}
                      className="absolute w-2 h-2 rounded-full bg-amber-200 shadow-[0_0_10px_#ffd48a]"
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Primary Action Button */}
      <motion.div
        className="relative z-10 mt-10 sm:mt-12"
        initial={{ opacity: 0, y: 18 }}
        animate={{
          opacity: phase === 'idle' && showSubtitle ? 1 : 0,
          y: phase === 'idle' && showSubtitle ? 0 : 12,
        }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <button
          type="button"
          onClick={handleOpen}
          disabled={phase !== 'idle'}
          className="magical-btn text-lg sm:text-xl px-9 py-3.5"
        >
          <span>Open It</span>
          <Sparkles className="w-4 h-4 text-amber-100" aria-hidden="true" />
        </button>
      </motion.div>
    </motion.section>
  );
}
