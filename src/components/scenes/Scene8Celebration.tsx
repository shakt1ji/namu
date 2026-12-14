import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { birthdayConfig } from '../../config/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';

interface Scene8CelebrationProps {
  onReplay: () => void;
}

interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  size: number;
  decay: number;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  spin: number;
  w: number;
  h: number;
  color: string;
}

interface WavyLantern {
  baseX: number;
  y: number;
  speedY: number;
  waveAmp: number;
  waveFreq: number;
  phase: number;
  scale: number;
  alpha: number;
}

const CANDLE_POSITIONS = [84, 108, 132, 156, 180, 204, 228];

export function Scene8Celebration({ onReplay }: Scene8CelebrationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [litCount, setLitCount] = useState(0);
  const [blownOut, setBlownOut] = useState(false);
  const burstTriggerRef = useRef<((x?: number, y?: number) => void) | null>(null);

  // Light candles sequentially one by one
  useEffect(() => {
    if (blownOut) return;
    if (litCount >= CANDLE_POSITIONS.length) return;

    const timer = window.setTimeout(
      () => {
        const next = litCount + 1;
        setLitCount(next);
        soundEngine.playCandleLight(litCount);
        if (next === CANDLE_POSITIONS.length) {
          window.setTimeout(() => {
            soundEngine.playFirework();
            soundEngine.playChorusHighlightOnce();
            burstTriggerRef.current?.();
          }, 300);
        }
      },
      litCount === 0 ? 550 : 320
    );

    return () => window.clearTimeout(timer);
  }, [litCount, blownOut]);

  // Wavy Rising Wish Lanterns + Fireworks + Rose-Gold Confetti Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const palette = ['#ff77bc', '#ffd48a', '#f9a8d4', '#e9d5ff', '#fda4af', '#fff3c4'];
    const particles: FireworkParticle[] = [];

    // Slowly rising wavy wish lanterns in the background behind the cake
    const lanternCount = prefersReduced ? 6 : width < 640 ? 12 : 18;
    const wavyLanterns: WavyLantern[] = Array.from({ length: lanternCount }, (_, i) => ({
      baseX: ((i + 0.5) / lanternCount) * width + (Math.random() - 0.5) * 40,
      y: height * (0.1 + Math.random() * 1.05),
      speedY: 0.34 + Math.random() * 0.38,
      waveAmp: 16 + Math.random() * 26,
      waveFreq: 0.008 + Math.random() * 0.007,
      phase: Math.random() * Math.PI * 2,
      scale: 0.45 + Math.random() * 0.55,
      alpha: 0.48 + Math.random() * 0.4,
    }));

    const confettiCount = prefersReduced ? 10 : width < 640 ? 34 : 64;
    const confetti: ConfettiPiece[] = Array.from({ length: confettiCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height - height,
      vx: (Math.random() - 0.5) * 0.8,
      vy: 0.85 + Math.random() * 1.2,
      rot: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.07,
      w: 5 + Math.random() * 5,
      h: 3 + Math.random() * 3.5,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));

    const spawnFirework = (customX?: number, customY?: number) => {
      const fx = customX ?? width * (0.16 + Math.random() * 0.68);
      const fy = customY ?? height * (0.12 + Math.random() * 0.34);
      const colorA = palette[Math.floor(Math.random() * palette.length)];
      const colorB = palette[Math.floor(Math.random() * palette.length)];
      const count = prefersReduced ? 16 : width < 640 ? 40 : 62;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
        const speed = 1.5 + Math.random() * 4.8;
        particles.push({
          x: fx,
          y: fy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: i % 2 === 0 ? colorA : colorB,
          alpha: 1,
          size: 1.5 + Math.random() * 2.1,
          decay: 0.012 + Math.random() * 0.01,
        });
      }
    };

    const drawLantern = (x: number, y: number, scale: number, alpha: number, tilt: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha;

      // Soft warm outer glow
      const halo = ctx.createRadialGradient(0, 2, 2, 0, 2, 34);
      halo.addColorStop(0, 'rgba(255, 224, 145, 0.55)');
      halo.addColorStop(0.5, 'rgba(255, 140, 175, 0.18)');
      halo.addColorStop(1, 'rgba(255, 140, 175, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 2, 34, 0, Math.PI * 2);
      ctx.fill();

      // Paper sky lantern body
      const bodyGrad = ctx.createRadialGradient(0, 6, 2, 0, 0, 22);
      bodyGrad.addColorStop(0, '#fff9d8');
      bodyGrad.addColorStop(0.55, '#ffb76b');
      bodyGrad.addColorStop(1, '#d94e76');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-10, -14);
      ctx.quadraticCurveTo(0, -19, 10, -14);
      ctx.lineTo(13, 10);
      ctx.quadraticCurveTo(0, 16, -13, 10);
      ctx.closePath();
      ctx.fill();

      // Glowing flame core at base
      ctx.fillStyle = '#fff9df';
      ctx.beginPath();
      ctx.ellipse(0, 11, 5.5, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    burstTriggerRef.current = spawnFirework;

    let frameId = 0;
    let lastAutoBurst = performance.now();

    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      // 1. Draw slowly rising wavy wish lanterns behind everything
      for (const l of wavyLanterns) {
        if (!prefersReduced) {
          l.y -= l.speedY;
          if (l.y < -55) {
            l.y = height + 45;
            l.baseX = Math.random() * width;
          }
        }
        const waveOffset = Math.sin(l.y * l.waveFreq + l.phase) * l.waveAmp;
        const slope = Math.cos(l.y * l.waveFreq + l.phase) * 0.12;
        const edgeFade = Math.min(1, Math.max(0, (l.y + 40) / 140)) * Math.min(1, Math.max(0, (height + 40 - l.y) / 120));
        drawLantern(l.baseX + waveOffset, l.y, l.scale, l.alpha * edgeFade, slope);
      }

      if (!prefersReduced && now - lastAutoBurst > 1750) {
        lastAutoBurst = now;
        spawnFirework();
      }

      // 2. Draw fireworks
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.975;
        p.vy = p.vy * 0.975 + 0.042;
        p.alpha -= p.decay;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Draw gentle confetti
      for (const c of confetti) {
        if (!prefersReduced) {
          c.x += c.vx + Math.sin(now * 0.002 + c.rot) * 0.35;
          c.y += c.vy;
          c.rot += c.spin;
          if (c.y > height + 20) {
            c.y = -20;
            c.x = Math.random() * width;
          }
        }
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.globalAlpha = 0.72;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      frameId = window.requestAnimationFrame(render);
    };

    frameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      burstTriggerRef.current = null;
    };
  }, []);

  const allLit = litCount >= CANDLE_POSITIONS.length;

  const handleCakeWishToggle = () => {
    if (!allLit) return;
    if (!blownOut) {
      setBlownOut(true);
      soundEngine.playSparkle();
      soundEngine.playFirework();
      burstTriggerRef.current?.(window.innerWidth * 0.35, window.innerHeight * 0.25);
      burstTriggerRef.current?.(window.innerWidth * 0.65, window.innerHeight * 0.22);
    } else {
      setBlownOut(false);
      setLitCount(0);
    }
  };

  return (
    <motion.section
      className="relative w-full min-h-[100dvh] flex flex-col items-center justify-between px-5 pt-14 pb-10 select-none"
      initial={{ opacity: 0, scale: 1.08 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Wavy Wish Lanterns + Fireworks + Confetti Layer */}
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 w-full h-full z-10" />

      {/* Radiant Birthday Typography */}
      <div className="relative z-20 text-center max-w-3xl">
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.95 }}
          className="font-hand text-5xl sm:text-7xl lg:text-8xl text-white text-glow-pink text-balance leading-tight"
        >
          {birthdayConfig.finalHeadline}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75, duration: 0.9 }}
          className="mt-2 sm:mt-3 font-display italic text-xl sm:text-3xl text-amber-100 text-glow-gold"
        >
          {birthdayConfig.finalSubmessage}
        </motion.p>
      </div>

      {/* Illuminated Multi-Tier Birthday Cake */}
      <motion.div
        initial={{ opacity: 0, y: 36, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.35, duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 flex flex-col items-center my-5"
      >
        <div
          className={`pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-72 h-44 rounded-full transition-opacity duration-700 ${
            litCount > 0 && !blownOut ? 'opacity-100' : 'opacity-20'
          }`}
          style={{
            background:
              'radial-gradient(circle, rgba(255, 215, 130, 0.42) 0%, rgba(255, 128, 192, 0.16) 55%, transparent 75%)',
          }}
        />

        <button
          type="button"
          onClick={handleCakeWishToggle}
          aria-label={blownOut ? 'Relight birthday candles' : 'Make a wish and blow out the candles'}
          className="relative group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd48a] rounded-3xl p-2"
        >
          <svg
            viewBox="0 0 312 275"
            className="w-[248px] h-[218px] sm:w-[320px] sm:h-[280px] drop-shadow-[0_24px_45px_rgba(8,2,18,0.65)]"
          >
            <defs>
              <linearGradient id="cake-tier-1" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#d95f97" />
                <stop offset="48%" stopColor="#ff9ec8" />
                <stop offset="100%" stopColor="#c74a85" />
              </linearGradient>
              <linearGradient id="cake-tier-2" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#e574a8" />
                <stop offset="50%" stopColor="#ffb7d8" />
                <stop offset="100%" stopColor="#d15690" />
              </linearGradient>
              <linearGradient id="cake-frosting" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fff8fa" />
                <stop offset="100%" stopColor="#ffd4e7" />
              </linearGradient>
              <linearGradient id="cake-plate" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#a86a32" />
                <stop offset="50%" stopColor="#ffe29a" />
                <stop offset="100%" stopColor="#a86a32" />
              </linearGradient>
              <radialGradient id="flame-grad" cx="50%" cy="68%" r="55%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="45%" stopColor="#ffe580" />
                <stop offset="100%" stopColor="#ff7b3b" stopOpacity="0.9" />
              </radialGradient>
            </defs>

            <ellipse cx="156" cy="248" rx="134" ry="16" fill="url(#cake-plate)" />
            <ellipse cx="156" cy="244" rx="126" ry="11" fill="#fff2cc" opacity="0.45" />

            <rect x="44" y="162" width="224" height="80" rx="16" fill="url(#cake-tier-1)" />
            <path
              d="M44,174 Q64,194 84,174 Q104,194 124,174 Q144,194 164,174 Q184,194 204,174 Q224,194 244,174 Q256,184 268,174 L268,162 Q156,154 44,162 Z"
              fill="url(#cake-frosting)"
            />
            {Array.from({ length: 13 }).map((_, i) => (
              <circle key={i} cx={58 + i * 16.4} cy="236" r="4" fill="#ffe5a3" />
            ))}

            <rect x="74" y="102" width="164" height="64" rx="14" fill="url(#cake-tier-2)" />
            <path
              d="M74,114 Q94,132 114,114 Q134,132 154,114 Q174,132 194,114 Q214,132 238,114 L238,102 Q156,94 74,102 Z"
              fill="url(#cake-frosting)"
            />

            <path
              d="M156 218 l-1.2-1.1 C149 211.8 145 208.5 145 204.2 c0-3.2 2.5-5.7 5.7-5.7 c1.8 0 3.6.9 4.7 2.2 c1.1-1.3 2.9-2.2 4.7-2.2 c3.2 0 5.7 2.5 5.7 5.7 c0 4.3-4 7.6-9.8 12.7 Z"
              fill="#fff3f8"
              opacity="0.92"
            />

            {CANDLE_POSITIONS.map((cx, idx) => {
              const isLit = idx < litCount && !blownOut;
              const candleHeight = idx === 3 ? 44 : idx === 2 || idx === 4 ? 38 : 32;
              const topY = 102 - candleHeight;
              return (
                <g key={cx}>
                  <rect
                    x={cx - 4}
                    y={topY}
                    width="8"
                    height={candleHeight}
                    rx="3"
                    fill={idx % 2 === 0 ? '#fff4fa' : '#ffe3a8'}
                    stroke="rgba(215, 95, 150, 0.35)"
                    strokeWidth="0.8"
                  />
                  <line x1={cx} y1={topY} x2={cx} y2={topY - 5} stroke="#4a2334" strokeWidth="1.5" />

                  {isLit && (
                    <g
                      className="animate-candle-flicker"
                      style={{ transformOrigin: `${cx}px ${topY - 6}px` }}
                    >
                      <circle cx={cx} cy={topY - 12} r="14" fill="#ffd48a" opacity="0.28" />
                      <path
                        d={`M ${cx} ${topY - 24} C ${cx - 6} ${topY - 14}, ${cx - 5} ${topY - 6}, ${cx} ${topY - 5} C ${cx + 5} ${topY - 6}, ${cx + 6} ${topY - 14}, ${cx} ${topY - 24} Z`}
                        fill="url(#flame-grad)"
                      />
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </button>

        <AnimatePresence mode="wait">
          {allLit && (
            <motion.p
              key={blownOut ? 'wish-made' : 'make-wish'}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-1 font-display italic text-sm sm:text-base text-pink-200/85 text-center flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-200 shrink-0" aria-hidden="true" />
              <span>
                {blownOut
                  ? `Your wish is flying to the stars, ${birthdayConfig.sisterName}. Tap cake to relight.`
                  : 'Close your eyes, make a wish, and tap the cake'}
              </span>
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Replay Action */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5, duration: 0.7 }}
        className="relative z-20 pb-2"
      >
        <button
          type="button"
          onClick={() => {
            soundEngine.playEnvelopeOpen();
            onReplay();
          }}
          className="magical-btn text-base sm:text-lg px-8 py-3"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Replay the Magic</span>
        </button>
      </motion.div>
    </motion.section>
  );
}
