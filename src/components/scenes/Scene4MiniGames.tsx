import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { birthdayConfig } from '../../config/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';
import { KeepsakePhoto } from '../KeepsakePhoto';
import { InteractiveTiltCard } from '../InteractiveTiltCard';

interface Scene4MiniGamesProps {
  onComplete: () => void;
}

type MiniGameStage = 'worries' | 'stars' | 'scratch';

interface WorryBubble {
  id: string;
  label: string;
  xPct: number;
  yPct: number;
  size: number;
  floatDelay: number;
}

const WORRY_BUBBLES: WorryBubble[] = [
  { id: 'stress', label: 'Stress', xPct: 26, yPct: 35, size: 104, floatDelay: 0 },
  { id: 'overthinking', label: 'Overthinking', xPct: 70, yPct: 32, size: 118, floatDelay: 0.7 },
  { id: 'sadness', label: 'Sadness', xPct: 34, yPct: 68, size: 106, floatDelay: 1.3 },
  { id: 'fear', label: 'Fear', xPct: 72, yPct: 67, size: 98, floatDelay: 0.4 },
];

const HEART_STARS = [
  { id: 0, x: 50, y: 34 },
  { id: 1, x: 24, y: 20 },
  { id: 2, x: 18, y: 50 },
  { id: 3, x: 50, y: 84 },
  { id: 4, x: 82, y: 50 },
];

/**
 * Dedicated mounted ScratchCard subcomponent so the opaque rose-gold foil layer
 * is ALWAYS painted synchronously upon canvas mount (never skipped during AnimatePresence exit).
 */
function ScratchCardSurface({
  revealed,
  onProgress,
  onReveal,
  resetKey,
}: {
  revealed: boolean;
  onProgress: (pct: number) => void;
  onReveal: () => void;
  resetKey: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isScratchingRef = useRef(false);
  const lastSampleRef = useRef(0);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, w, h);

    // 100% opaque shimmering rose-gold brushed foil
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#c86c9f');
    grad.addColorStop(0.28, '#f0ba95');
    grad.addColorStop(0.55, '#d670a4');
    grad.addColorStop(0.82, '#f5c79e');
    grad.addColorStop(1, '#ba5b8e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle metallic sheen stripes
    ctx.strokeStyle = 'rgba(255, 245, 235, 0.16)';
    ctx.lineWidth = 1.5;
    for (let i = -h; i < w + h; i += 14) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i - h * 0.6, h);
      ctx.stroke();
    }

    // Glittering shimmer dust across foil
    for (let i = 0; i < 200; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 252, 240, 0.45)' : 'rgba(95, 26, 66, 0.16)';
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Delicate inner border frame on foil
    ctx.strokeStyle = 'rgba(255, 240, 224, 0.48)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    // Crisp invitation text
    ctx.fillStyle = 'rgba(64, 16, 44, 0.85)';
    ctx.font = 'italic 600 24px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Scratch gently here', w / 2, h / 2 - 12);
    ctx.font = '600 15px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = 'rgba(64, 16, 44, 0.68)';
    ctx.fillText(`a hidden promise for ${birthdayConfig.displayName}`, w / 2, h / 2 + 16);
  }, []);

  useEffect(() => {
    paintFoil();
  }, [paintFoil, resetKey]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Draw smooth continuous stroke between pointer samples so fast swipes never skip
    if (lastPointRef.current) {
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.lineWidth = 48;
      ctx.beginPath();
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(0,0,0,1)';
      ctx.beginPath();
      ctx.arc(x, y, 26, 0, Math.PI * 2);
      ctx.fill();
    }
    lastPointRef.current = { x, y };

    soundEngine.playScratchSparkle();

    const now = performance.now();
    if (now - lastSampleRef.current > 160) {
      lastSampleRef.current = now;
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      const stride = 4 * 16;
      const totalSamples = Math.floor(imgData.length / stride);
      for (let i = 3; i < imgData.length; i += stride) {
        if (imgData[i] < 100) cleared += 1;
      }
      const pct = Math.round((cleared / totalSamples) * 100);
      onProgress(pct);
      if (pct >= 42) {
        onReveal();
      }
    }
  };

  return (
    <InteractiveTiltCard maxTilt={revealed ? 12 : 4} className="w-full max-w-[368px] rounded-2xl">
      <div className="relative w-full h-[292px] sm:h-[312px] rounded-2xl overflow-hidden magical-glass shadow-2xl">
        {/* Underlying Personal Surprise Content */}
        <div className="absolute inset-0 px-5 py-5 flex flex-col items-center justify-center text-center bg-gradient-to-br from-[#2d1244] via-[#461853] to-[#260d36]">
          {birthdayConfig.scratchCard.photoUrl ? (
            <div className="w-18 h-18 sm:w-20 sm:h-20 shrink-0 rounded-full overflow-hidden border-2 border-amber-200/75 mb-2.5 shadow-lg">
              <KeepsakePhoto
                photoUrl={birthdayConfig.scratchCard.photoUrl}
                alt={birthdayConfig.scratchCard.heading}
                objectPositionClass={birthdayConfig.scratchCard.objectPositionClass}
                variant="sunset"
              />
            </div>
          ) : null}
          <p className="font-hand text-2xl sm:text-3xl text-amber-200 text-glow-gold leading-tight">
            {birthdayConfig.scratchCard.heading}
          </p>
          <p className="mt-1.5 font-display text-sm sm:text-base text-pink-50/95 leading-snug">
            {birthdayConfig.scratchCard.message}
          </p>
          <p className="mt-2 font-hand text-xl text-pink-200">
            {birthdayConfig.scratchCard.subNote}
          </p>
        </div>

        {/* Actual Opaque Canvas Scratch Foil */}
        <canvas
          ref={canvasRef}
          width={360}
          height={272}
          onPointerDown={(e) => {
            if (revealed) return;
            isScratchingRef.current = true;
            lastPointRef.current = null;
            e.currentTarget.setPointerCapture(e.pointerId);
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!isScratchingRef.current || revealed) return;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerUp={(e) => {
            isScratchingRef.current = false;
            lastPointRef.current = null;
            try {
              e.currentTarget.releasePointerCapture(e.pointerId);
            } catch {
              // ignore
            }
          }}
          onPointerCancel={() => {
            isScratchingRef.current = false;
            lastPointRef.current = null;
          }}
          className={`absolute inset-0 w-full h-full touch-none cursor-grab active:cursor-grabbing transition-opacity duration-700 ${
            revealed ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        />
      </div>
    </InteractiveTiltCard>
  );
}

export function Scene4MiniGames({ onComplete }: Scene4MiniGamesProps) {
  const [stage, setStage] = useState<MiniGameStage>('worries');

  // --- GAME A: POP THE WORRIES ---
  const [poppedIds, setPoppedIds] = useState<string[]>([]);
  const [bursts, setBursts] = useState<{ id: number; xPct: number; yPct: number }[]>([]);

  const handlePopWorry = (bubble: WorryBubble) => {
    if (poppedIds.includes(bubble.id)) return;
    soundEngine.playBubblePop();
    const next = [...poppedIds, bubble.id];
    setPoppedIds(next);
    const burstId = Date.now() + Math.random();
    setBursts((prev) => [...prev, { id: burstId, xPct: bubble.xPct, yPct: bubble.yPct }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== burstId));
    }, 1100);

    if (next.length === WORRY_BUBBLES.length) {
      window.setTimeout(() => soundEngine.playSparkle(), 320);
      window.setTimeout(() => setStage('stars'), 1700);
    }
  };

  // --- GAME B: CONNECT THE STARS ---
  const [connectedCount, setConnectedCount] = useState(0);
  const [starConstellationComplete, setStarConstellationComplete] = useState(false);

  const handleStarTap = (index: number) => {
    if (starConstellationComplete) return;
    if (index !== connectedCount) return;
    const next = connectedCount + 1;
    setConnectedCount(next);
    soundEngine.playStarConnect(index);

    if (next === HEART_STARS.length) {
      setStarConstellationComplete(true);
      window.setTimeout(() => soundEngine.playSparkle(), 360);
    }
  };

  // --- GAME C: SCRATCH THE SURPRISE ---
  const [scratchedPct, setScratchedPct] = useState(0);
  const [scratchRevealed, setScratchRevealed] = useState(false);
  const [scratchResetKey, setScratchResetKey] = useState(0);

  const handleReplayScratch = () => {
    setScratchRevealed(false);
    setScratchedPct(0);
    setScratchResetKey((k) => k + 1);
    soundEngine.playSparkle();
  };

  const stageIndex = stage === 'worries' ? 1 : stage === 'stars' ? 2 : 3;

  return (
    <motion.section
      className="relative w-full min-h-[100dvh] flex flex-col items-center justify-between px-4 sm:px-6 pt-14 pb-10 select-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.75 }}
    >
      {/* Header */}
      <div className="relative z-10 text-center max-w-xl">
        <p className="text-xs sm:text-sm tracking-[0.18em] text-pink-200/70 tabular-nums">
          Moment {stageIndex} of 3
        </p>

        <AnimatePresence mode="wait">
          {stage === 'worries' && (
            <motion.div
              key="head-worries"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <h2 className="mt-1 font-hand text-4xl sm:text-5xl text-pink-100 text-glow-pink">
                Pop the Worries
              </h2>
              <p className="mt-1 font-display italic text-base sm:text-lg text-pink-200/85">
                {poppedIds.length < WORRY_BUBBLES.length
                  ? `Tap every dark bubble to turn it into flowers · ${poppedIds.length} / ${WORRY_BUBBLES.length}`
                  : `May your year stay light and peaceful, ${birthdayConfig.displayName}.`}
              </p>
            </motion.div>
          )}

          {stage === 'stars' && (
            <motion.div
              key="head-stars"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <h2 className="mt-1 font-hand text-4xl sm:text-5xl text-amber-100 text-glow-gold">
                Connect the Stars
              </h2>
              <p className="mt-1 font-display italic text-base sm:text-lg text-pink-200/85">
                {!starConstellationComplete
                  ? `Tap glowing star ${connectedCount + 1} of 5 to trace your constellation`
                  : `Written in the stars for ${birthdayConfig.sisterName}`}
              </p>
            </motion.div>
          )}

          {stage === 'scratch' && (
            <motion.div
              key="head-scratch"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <h2 className="mt-1 font-hand text-4xl sm:text-5xl text-pink-100 text-glow-pink">
                Scratch the Surprise
              </h2>
              <p className="mt-1 font-display italic text-base sm:text-lg text-pink-200/85">
                {!scratchRevealed
                  ? 'Rub away the rose-gold foil with your finger or cursor'
                  : 'Move your finger over the card to feel its glow'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Interactive Arena */}
      <div className="relative z-10 flex-1 w-full max-w-3xl flex items-center justify-center my-4">
        <AnimatePresence mode="wait">
          {stage === 'worries' && (
            <motion.div
              key="arena-worries"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative w-full h-[330px] sm:h-[400px]"
            >
              {WORRY_BUBBLES.map((bubble) => {
                const isPopped = poppedIds.includes(bubble.id);
                return (
                  <AnimatePresence key={bubble.id}>
                    {!isPopped && (
                      <motion.button
                        type="button"
                        onClick={() => handlePopWorry(bubble)}
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{
                          scale: 1,
                          opacity: 1,
                          y: [0, -10, 0, 7, 0],
                        }}
                        exit={{ scale: 1.45, opacity: 0 }}
                        transition={{
                          y: {
                            duration: 4.5 + bubble.floatDelay,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: bubble.floatDelay,
                          },
                          scale: { duration: 0.45 },
                          opacity: { duration: 0.35 },
                        }}
                        style={{
                          left: `${bubble.xPct}%`,
                          top: `${bubble.yPct}%`,
                          width: bubble.size,
                          height: bubble.size,
                          transform: 'translate(-50%, -50%)',
                          background:
                            'radial-gradient(circle at 32% 28%, rgba(164, 118, 206, 0.35) 0%, rgba(44, 20, 72, 0.88) 58%, rgba(20, 8, 36, 0.95) 100%)',
                          boxShadow:
                            '0 0 28px rgba(138, 72, 184, 0.42), inset 0 2px 10px rgba(255, 210, 238, 0.25)',
                        }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-purple-300/35 flex items-center justify-center text-center px-3 cursor-pointer hover:border-pink-300/70 hover:scale-105 transition-colors focus-visible:outline-2 focus-visible:outline-[#ffd48a]"
                      >
                        <span className="font-display text-sm sm:text-lg text-pink-100/95 tracking-wide">
                          {bubble.label}
                        </span>
                      </motion.button>
                    )}
                  </AnimatePresence>
                );
              })}

              {bursts.map((burst) => (
                <div
                  key={burst.id}
                  style={{ left: `${burst.xPct}%`, top: `${burst.yPct}%` }}
                  className="pointer-events-none absolute"
                >
                  {Array.from({ length: 14 }).map((_, i) => {
                    const angle = (i / 14) * Math.PI * 2;
                    const dist = 48 + (i % 3) * 26;
                    const isPetal = i % 2 === 0;
                    return (
                      <motion.span
                        key={i}
                        initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
                        animate={{
                          x: Math.cos(angle) * dist,
                          y: Math.sin(angle) * dist,
                          scale: isPetal ? 1.1 : 0.7,
                          opacity: 0,
                          rotate: i * 45,
                        }}
                        transition={{ duration: 0.95, ease: 'easeOut' }}
                        className={
                          isPetal
                            ? 'absolute w-4 h-2.5 rounded-full bg-pink-300 shadow-[0_0_12px_#ff80c0]'
                            : 'absolute w-2 h-2 rounded-full bg-amber-200 shadow-[0_0_10px_#ffd48a]'
                        }
                      />
                    );
                  })}
                </div>
              ))}
            </motion.div>
          )}

          {stage === 'stars' && (
            <motion.div
              key="arena-stars"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="relative w-full max-w-lg flex flex-col items-center"
            >
              <div className="relative w-[280px] h-[250px] sm:w-[360px] sm:h-[310px]">
                <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
                  <defs>
                    <filter id="star-glow" x="-40%" y="-40%" width="180%" height="180%">
                      <feGaussianBlur stdDeviation="1.8" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  <path
                    d="M 50 34 C 38 14, 16 18, 18 50 C 20 68, 36 78, 50 84 C 64 78, 80 68, 82 50 C 84 18, 62 14, 50 34 Z"
                    fill={starConstellationComplete ? 'rgba(255, 118, 188, 0.14)' : 'none'}
                    stroke="rgba(255, 198, 228, 0.18)"
                    strokeWidth="0.7"
                    strokeDasharray="2 2.5"
                    className="transition-all duration-700"
                  />

                  {connectedCount >= 2 && (
                    <motion.path
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.55 }}
                      d={`M ${HEART_STARS[0].x} ${HEART_STARS[0].y} L ${HEART_STARS[1].x} ${HEART_STARS[1].y}`}
                      stroke="#ffd48a"
                      strokeWidth="1.2"
                      filter="url(#star-glow)"
                    />
                  )}
                  {connectedCount >= 3 && (
                    <motion.path
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.55 }}
                      d={`M ${HEART_STARS[1].x} ${HEART_STARS[1].y} L ${HEART_STARS[2].x} ${HEART_STARS[2].y}`}
                      stroke="#ff96cc"
                      strokeWidth="1.2"
                      filter="url(#star-glow)"
                    />
                  )}
                  {connectedCount >= 4 && (
                    <motion.path
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.55 }}
                      d={`M ${HEART_STARS[2].x} ${HEART_STARS[2].y} L ${HEART_STARS[3].x} ${HEART_STARS[3].y}`}
                      stroke="#ffd48a"
                      strokeWidth="1.2"
                      filter="url(#star-glow)"
                    />
                  )}
                  {connectedCount >= 5 && (
                    <>
                      <motion.path
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.55 }}
                        d={`M ${HEART_STARS[3].x} ${HEART_STARS[3].y} L ${HEART_STARS[4].x} ${HEART_STARS[4].y}`}
                        stroke="#ff96cc"
                        strokeWidth="1.2"
                        filter="url(#star-glow)"
                      />
                      <motion.path
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.75, delay: 0.15 }}
                        d="M 82 50 C 84 18, 62 14, 50 34"
                        fill="none"
                        stroke="#ffd48a"
                        strokeWidth="1.3"
                        filter="url(#star-glow)"
                      />
                    </>
                  )}
                </svg>

                {HEART_STARS.map((star, idx) => {
                  const isDone = idx < connectedCount;
                  const isNext = idx === connectedCount && !starConstellationComplete;
                  return (
                    <button
                      key={star.id}
                      type="button"
                      onClick={() => handleStarTap(idx)}
                      aria-label={`Connect star ${idx + 1}`}
                      style={{ left: `${star.x}%`, top: `${star.y}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center transition-transform duration-200 focus-visible:outline-2 focus-visible:outline-[#ffd48a] ${
                        isNext ? 'cursor-pointer hover:scale-125' : isDone ? 'cursor-default' : 'cursor-pointer opacity-60'
                      }`}
                    >
                      {isNext && (
                        <span className="absolute inset-1 rounded-full bg-amber-300/30 animate-ping" />
                      )}
                      <span
                        className={`relative w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-semibold transition-all duration-300 ${
                          isDone
                            ? 'bg-amber-200 text-rose-950 shadow-[0_0_22px_#ffd48a] scale-110'
                            : isNext
                              ? 'bg-pink-200 text-rose-950 shadow-[0_0_20px_#ff80c0] scale-110'
                              : 'bg-white/30 text-pink-100'
                        }`}
                      >
                        {idx + 1}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="min-h-[72px] flex items-center justify-center px-4 text-center mt-2">
                <AnimatePresence mode="wait">
                  {connectedCount > 0 && (
                    <motion.p
                      key={connectedCount}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="font-hand text-2xl sm:text-3xl text-amber-100 text-glow-gold max-w-md"
                    >
                      “{birthdayConfig.fiveCompliments[connectedCount - 1]}”
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {stage === 'scratch' && (
            <motion.div
              key="arena-scratch"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center w-full max-w-md"
            >
              <ScratchCardSurface
                revealed={scratchRevealed}
                resetKey={scratchResetKey}
                onProgress={setScratchedPct}
                onReveal={() => {
                  setScratchRevealed(true);
                  soundEngine.playEnvelopeOpen();
                }}
              />

              <div className="mt-4 flex items-center gap-4 text-sm text-pink-200/80">
                {!scratchRevealed ? (
                  <span className="tabular-nums">
                    {scratchedPct > 0
                      ? `${Math.min(100, Math.round(scratchedPct * 2.2))}% revealed`
                      : 'Scratch across the rose-gold foil'}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleReplayScratch}
                    className="magical-btn-subtle text-sm px-4 py-2"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Scratch Again</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Progression Action */}
      <div className="relative z-10 min-h-[54px] flex items-center justify-center pb-2">
        {stage === 'stars' && starConstellationComplete && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => {
              soundEngine.playSparkle();
              setStage('scratch');
            }}
            className="magical-btn text-base sm:text-lg px-8 py-3"
          >
            <span>Uncover a Secret</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </motion.button>
        )}

        {stage === 'scratch' && scratchRevealed && (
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
            <span>Step Into Memories</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </motion.button>
        )}
      </div>
    </motion.section>
  );
}
