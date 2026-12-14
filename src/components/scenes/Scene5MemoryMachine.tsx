import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { birthdayConfig } from '../../config/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';
import { KeepsakePhoto } from '../KeepsakePhoto';
import { InteractiveTiltCard } from '../InteractiveTiltCard';

interface Scene5MemoryMachineProps {
  onComplete: () => void;
}

type MachinePhase = 'hourglass' | 'flipping' | 'memories';

export function Scene5MemoryMachine({ onComplete }: Scene5MemoryMachineProps) {
  const [phase, setPhase] = useState<MachinePhase>('hourglass');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [direction, setDirection] = useState(1);

  const memories = birthdayConfig.memories;

  const handleTapHourglass = () => {
    if (phase !== 'hourglass') return;
    soundEngine.playHourglassFlip();
    setPhase('flipping');
    window.setTimeout(() => {
      soundEngine.playEnvelopeOpen();
      setPhase('memories');
    }, 1500);
  };

  const goNext = () => {
    setDirection(1);
    setCurrentIdx((prev) => (prev + 1) % memories.length);
    soundEngine.playSparkle();
  };

  const goPrev = () => {
    setDirection(-1);
    setCurrentIdx((prev) => (prev - 1 + memories.length) % memories.length);
    soundEngine.playSparkle();
  };

  useEffect(() => {
    if (phase !== 'memories') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  const activeMemory = memories[currentIdx];

  return (
    <motion.section
      className="relative w-full min-h-[100dvh] flex flex-col items-center justify-between px-4 sm:px-6 pt-14 pb-10 select-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      {/* Top Poetic Text */}
      <div className="relative z-10 text-center max-w-xl">
        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-hand text-3xl sm:text-5xl text-amber-100 text-glow-gold text-balance"
        >
          {phase === 'memories' ? 'Our Moments... Forever' : birthdayConfig.hourglassIntroLine}
        </motion.h2>
        <p className="mt-1.5 font-display italic text-base sm:text-lg text-pink-200/80">
          {phase === 'hourglass'
            ? 'Tap the golden hourglass to turn back time'
            : phase === 'flipping'
              ? 'Opening a world of keepsakes...'
              : `${currentIdx + 1} of ${memories.length} · ${activeMemory.yearLabel}`}
        </p>
      </div>

      {/* Center Stage: Hourglass OR Interactive 3D Floating Polaroid Memory World */}
      <div className="relative z-10 flex-1 w-full max-w-4xl flex items-center justify-center my-4">
        <AnimatePresence mode="wait">
          {(phase === 'hourglass' || phase === 'flipping') && (
            <motion.div
              key="hourglass-stage"
              initial={{ opacity: 0, scale: 0.88 }}
              animate={
                phase === 'flipping'
                  ? { rotate: 180, scale: [1, 1.15, 2.2], opacity: [1, 1, 0] }
                  : { rotate: 0, scale: 1, opacity: 1 }
              }
              exit={{ opacity: 0, scale: 1.6 }}
              transition={{
                duration: phase === 'flipping' ? 1.5 : 0.85,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="relative flex items-center justify-center"
            >
              <div
                className="absolute -inset-12 rounded-full animate-pulse-aura pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255, 212, 138, 0.38) 0%, rgba(255, 135, 195, 0.16) 52%, transparent 74%)',
                }}
              />

              {phase === 'flipping' && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  {Array.from({ length: 20 }).map((_, i) => {
                    const ang = (i / 20) * Math.PI * 2;
                    const r = 90 + (i % 4) * 35;
                    return (
                      <motion.span
                        key={i}
                        initial={{ x: 0, y: 0, opacity: 1, scale: 0.8 }}
                        animate={{
                          x: Math.cos(ang) * r,
                          y: Math.sin(ang) * r,
                          opacity: 0,
                          scale: 1.4,
                        }}
                        transition={{ duration: 1.25, ease: 'easeOut' }}
                        className="absolute w-2.5 h-2.5 rounded-full bg-amber-200 shadow-[0_0_12px_#ffd48a]"
                      />
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={handleTapHourglass}
                aria-label="Tap the magical golden hourglass"
                className="relative group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd48a] rounded-3xl p-4"
              >
                <svg
                  viewBox="0 0 180 260"
                  className="w-40 h-58 sm:w-52 sm:h-76 drop-shadow-[0_0_28px_rgba(255,204,128,0.45)] transition-transform duration-300 group-hover:scale-105"
                >
                  <defs>
                    <linearGradient id="hg-gold" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#fff2c2" />
                      <stop offset="45%" stopColor="#e8ae5b" />
                      <stop offset="100%" stopColor="#9c5c26" />
                    </linearGradient>
                    <linearGradient id="hg-glass" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="rgba(255, 240, 250, 0.38)" />
                      <stop offset="50%" stopColor="rgba(255, 195, 228, 0.12)" />
                      <stop offset="100%" stopColor="rgba(255, 224, 175, 0.32)" />
                    </linearGradient>
                    <radialGradient id="hg-sand" cx="50%" cy="40%" r="60%">
                      <stop offset="0%" stopColor="#fff6d1" />
                      <stop offset="60%" stopColor="#ffd07a" />
                      <stop offset="100%" stopColor="#f08fb8" />
                    </radialGradient>
                  </defs>

                  <rect x="24" y="16" width="132" height="14" rx="7" fill="url(#hg-gold)" />
                  <rect x="34" y="30" width="112" height="7" rx="3.5" fill="url(#hg-gold)" opacity="0.88" />
                  <rect x="24" y="230" width="132" height="14" rx="7" fill="url(#hg-gold)" />
                  <rect x="34" y="223" width="112" height="7" rx="3.5" fill="url(#hg-gold)" opacity="0.88" />
                  <rect x="35" y="34" width="6" height="192" rx="3" fill="url(#hg-gold)" opacity="0.85" />
                  <rect x="139" y="34" width="6" height="192" rx="3" fill="url(#hg-gold)" opacity="0.85" />

                  <path
                    d="M48,37 L132,37 C132,96 102,118 93,130 C102,142 132,164 132,223 L48,223 C48,164 78,142 87,130 C78,118 48,96 48,37 Z"
                    fill="url(#hg-glass)"
                    stroke="rgba(255, 232, 198, 0.65)"
                    strokeWidth="2"
                  />
                  <path d="M58,64 L122,64 C118,98 98,116 90,126 C82,116 62,98 58,64 Z" fill="url(#hg-sand)" opacity="0.88" />
                  <line x1="90" y1="126" x2="90" y2="216" stroke="#ffe7a6" strokeWidth="2.5" strokeDasharray="4 4">
                    <animate attributeName="stroke-dashoffset" from="16" to="0" dur="0.7s" repeatCount="indefinite" />
                  </line>
                  <path d="M56,220 C68,188 82,178 90,178 C98,178 112,188 124,220 Z" fill="url(#hg-sand)" opacity="0.92" />
                  <circle cx="76" cy="82" r="2.2" fill="#fff8e0" opacity="0.9" />
                  <circle cx="105" cy="76" r="1.8" fill="#ffd1e8" opacity="0.9" />
                  <circle cx="90" cy="156" r="2" fill="#fff3c4" opacity="0.95" />
                </svg>
              </button>
            </motion.div>
          )}

          {phase === 'memories' && (
            <motion.div
              key="memory-world"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full flex flex-col items-center gap-3"
            >
              <div className="relative w-full flex items-center justify-center gap-2 sm:gap-8">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous memory"
                  className="shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-full magical-glass flex items-center justify-center text-pink-100 hover:border-amber-200/60 hover:scale-105 transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd48a]"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                {/* Finger-Reactive 3D Polaroid Showcase */}
                <div className="relative w-[244px] sm:w-[308px] min-h-[388px] sm:min-h-[466px] flex items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-3 top-4 bottom-4 rounded-xl bg-white/10 border border-pink-200/20 -rotate-6 pointer-events-none"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-3 top-4 bottom-4 rounded-xl bg-white/10 border border-amber-200/20 rotate-5 pointer-events-none"
                  />

                  <AnimatePresence mode="wait" custom={direction}>
                    <motion.div
                      key={activeMemory.id}
                      custom={direction}
                      initial={{ opacity: 0, x: direction * 54, rotate: direction * 4, scale: 0.94 }}
                      animate={{ opacity: 1, x: 0, rotate: -1, scale: 1 }}
                      exit={{ opacity: 0, x: -direction * 54, rotate: -direction * 4, scale: 0.94 }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className="relative w-full"
                    >
                      <InteractiveTiltCard
                        maxTilt={14}
                        className="w-full rounded-xl bg-[#fff8f4] p-3 sm:p-3.5 pb-5 shadow-[0_24px_60px_rgba(8,2,18,0.72),0_0_38px_rgba(255,180,210,0.3)]"
                      >
                        <div className="w-full aspect-[4/5] rounded-md overflow-hidden bg-[#1e0d33] shadow-inner">
                          <KeepsakePhoto
                            photoUrl={activeMemory.photoUrl}
                            alt={activeMemory.title}
                            objectPositionClass={activeMemory.objectPositionClass}
                            variant={activeMemory.artworkVariant}
                          />
                        </div>
                        <div className="mt-3.5 px-1 text-center">
                          <h3 className="font-hand text-2xl sm:text-3xl text-rose-950 leading-none">
                            {activeMemory.title}
                          </h3>
                          <p className="mt-1.5 font-display italic text-sm sm:text-base text-rose-900/80 leading-snug">
                            {activeMemory.caption}
                          </p>
                        </div>
                      </InteractiveTiltCard>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next memory"
                  className="shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-full magical-glass flex items-center justify-center text-pink-100 hover:border-amber-200/60 hover:scale-105 transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd48a]"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Memory Selector Dots */}
              <div className="flex items-center justify-center gap-2 mt-1" role="tablist" aria-label="Memory photos">
                {memories.map((mem, idx) => {
                  const isActive = idx === currentIdx;
                  return (
                    <button
                      key={mem.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`View memory ${idx + 1}: ${mem.title}`}
                      onClick={() => {
                        setDirection(idx >= currentIdx ? 1 : -1);
                        setCurrentIdx(idx);
                        soundEngine.playSparkle();
                      }}
                      className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd48a] ${
                        isActive
                          ? 'w-7 bg-amber-200 shadow-[0_0_12px_#ffd48a]'
                          : 'w-2.5 bg-pink-200/35 hover:bg-pink-200/65'
                      }`}
                    />
                  );
                })}
              </div>

              <p className="font-display italic text-xs sm:text-sm text-pink-200/70">
                Touch & glide your finger over the card to tilt its glow
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Action */}
      <div className="relative z-10 min-h-[54px] flex items-center justify-center pb-2">
        {phase === 'memories' && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            onClick={() => {
              soundEngine.playEnvelopeOpen();
              onComplete();
            }}
            className="magical-btn text-base sm:text-lg px-8 py-3"
          >
            <span>See What You Mean to Me</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </motion.button>
        )}
      </div>
    </motion.section>
  );
}
