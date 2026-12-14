import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { birthdayConfig } from '../../config/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';

interface Scene3MagicalGardenProps {
  onComplete: () => void;
}

interface Branch {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  thickness: number;
  depth: number;
  startAt: number;
  duration: number;
}

interface HeartBlossom {
  x: number;
  y: number;
  size: number;
  color: string;
  rotation: number;
  appearAt: number;
}

interface GardenButterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  wing: number;
  color: string;
  scale: number;
}

interface FallingPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  size: number;
  color: string;
  alpha: number;
}

export function Scene3MagicalGarden({ onComplete }: Scene3MagicalGardenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [touched, setTouched] = useState(false);
  const [fullyBloomed, setFullyBloomed] = useState(false);

  const touchedRef = useRef(false);
  const startTimeRef = useRef(0);

  const handleTouchFlower = () => {
    if (touchedRef.current) return;
    touchedRef.current = true;
    startTimeRef.current = performance.now();
    setTouched(true);
    soundEngine.playFlowerBloom();

    window.setTimeout(() => {
      soundEngine.playSparkle();
    }, 1500);

    window.setTimeout(() => {
      setFullyBloomed(true);
    }, 3400);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let branches: Branch[] = [];
    let blossoms: HeartBlossom[] = [];
    const butterflies: GardenButterfly[] = [];
    const fallingPetals: FallingPetal[] = [];
    let butterfliesSpawned = false;

    const buildTreeGeometry = () => {
      branches = [];
      blossoms = [];

      const baseX = width * 0.5;
      const baseY = height * 0.84;
      const trunkHeight = Math.min(height * 0.34, width * 0.42, 235);

      const addBranch = (
        x: number,
        y: number,
        length: number,
        angle: number,
        thickness: number,
        depth: number,
        delay: number
      ) => {
        const x2 = x + Math.cos(angle) * length;
        const y2 = y + Math.sin(angle) * length;
        const duration = 0.42;
        branches.push({
          x1: x,
          y1: y,
          x2,
          y2,
          thickness,
          depth,
          startAt: delay,
          duration,
        });

        if (depth <= 0) return;

        const spread = depth === 4 ? 0.48 : 0.42;
        const nextDelay = delay + duration * 0.65;
        addBranch(x2, y2, length * 0.72, angle - spread + (Math.random() - 0.5) * 0.1, thickness * 0.68, depth - 1, nextDelay);
        addBranch(x2, y2, length * 0.72, angle + spread + (Math.random() - 0.5) * 0.1, thickness * 0.68, depth - 1, nextDelay + 0.06);
        if (depth >= 3) {
          addBranch(x2, y2, length * 0.62, angle + (Math.random() - 0.5) * 0.16, thickness * 0.58, depth - 2, nextDelay + 0.1);
        }
      };

      // Trunk + 4 branching levels
      addBranch(baseX, baseY, trunkHeight * 0.56, -Math.PI / 2, Math.max(10, trunkHeight * 0.068), 4, 0.35);

      // Heart-shaped lush blossom canopy centered above the upper branches
      const canopyCenterX = baseX;
      const canopyCenterY = baseY - trunkHeight * 1.08;
      const heartScale = Math.min(width * 0.0115, height * 0.0128, 10.2);
      const colors = ['#ff6ba8', '#ff8cc3', '#ffb3d9', '#ffd1e8', '#ffd699', '#f071b2', '#fff0f7'];

      const count = width < 640 ? 220 : 320;
      for (let i = 0; i < count; i++) {
        // Fill interior + contour of a plump heart shape
        const t = Math.random() * Math.PI * 2;
        const rFactor = Math.sqrt(Math.random());
        const hx = 16 * Math.pow(Math.sin(t), 3) * rFactor;
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * rFactor;

        blossoms.push({
          x: canopyCenterX + hx * heartScale + (Math.random() - 0.5) * 8,
          y: canopyCenterY + hy * heartScale + (Math.random() - 0.5) * 8,
          size: (6 + Math.random() * 10) * (width < 640 ? 0.82 : 1),
          color: colors[Math.floor(Math.random() * colors.length)],
          rotation: (Math.random() - 0.5) * 0.9,
          appearAt: 1.45 + Math.random() * 1.9,
        });
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildTreeGeometry();
    };
    resize();
    window.addEventListener('resize', resize);

    const drawMiniHeart = (x: number, y: number, size: number, rot: number, color: string, scale: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(scale, scale);
      ctx.fillStyle = color;
      ctx.beginPath();
      const s = size * 0.5;
      ctx.moveTo(0, s * 0.4);
      ctx.bezierCurveTo(-s, -s * 0.4, -s * 1.1, s * 0.9, 0, s * 1.5);
      ctx.bezierCurveTo(s * 1.1, s * 0.9, s, -s * 0.4, 0, s * 0.4);
      ctx.fill();
      ctx.restore();
    };

    let frameId = 0;
    let tick = 0;

    const render = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      const baseX = width * 0.5;
      const baseY = height * 0.84;

      // Enchanted twilight garden floor glow
      const groundGlow = ctx.createRadialGradient(baseX, baseY + 10, 12, baseX, baseY + 10, Math.min(width * 0.5, 360));
      groundGlow.addColorStop(0, touchedRef.current ? 'rgba(255, 195, 145, 0.34)' : 'rgba(255, 130, 195, 0.24)');
      groundGlow.addColorStop(0.55, 'rgba(180, 70, 140, 0.12)');
      groundGlow.addColorStop(1, 'rgba(18, 7, 30, 0)');
      ctx.fillStyle = groundGlow;
      ctx.beginPath();
      ctx.ellipse(baseX, baseY + 12, Math.min(width * 0.48, 340), 58, 0, 0, Math.PI * 2);
      ctx.fill();

      if (touchedRef.current) {
        const elapsed = (performance.now() - startTimeRef.current) / 1000;

        // Draw unfolding golden-pink energy blossom at base
        const flowerOpen = Math.min(1, elapsed / 0.7);
        for (let p = 0; p < 7; p++) {
          const ang = (p / 7) * Math.PI * 2 + tick * 0.008;
          ctx.save();
          ctx.translate(baseX, baseY);
          ctx.rotate(ang);
          ctx.fillStyle = 'rgba(255, 170, 215, 0.55)';
          ctx.beginPath();
          ctx.ellipse(16 * flowerOpen, 0, 15 * flowerOpen, 7 * flowerOpen, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Draw growing trunk & branches
        ctx.lineCap = 'round';
        for (const b of branches) {
          if (elapsed < b.startAt) continue;
          const t = Math.min(1, (elapsed - b.startAt) / b.duration);
          const ease = 1 - Math.pow(1 - t, 3);
          const cx = b.x1 + (b.x2 - b.x1) * ease;
          const cy = b.y1 + (b.y2 - b.y1) * ease;

          const grad = ctx.createLinearGradient(b.x1, b.y1, b.x2, b.y2);
          grad.addColorStop(0, '#5a2b46');
          grad.addColorStop(1, '#9c5274');
          ctx.strokeStyle = grad;
          ctx.lineWidth = b.thickness;
          ctx.shadowColor = 'rgba(255, 165, 195, 0.28)';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.moveTo(b.x1, b.y1);
          ctx.lineTo(cx, cy);
          ctx.stroke();
        }
        ctx.shadowBlur = 0;

        // Spawn glowing butterflies as canopy begins to bloom
        if (elapsed > 1.35 && !butterfliesSpawned) {
          butterfliesSpawned = true;
          for (let i = 0; i < 12; i++) {
            const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
            butterflies.push({
              x: baseX + (Math.random() - 0.5) * 70,
              y: baseY - height * 0.28 + (Math.random() - 0.5) * 40,
              vx: Math.cos(angle) * (0.9 + Math.random() * 1.4),
              vy: Math.sin(angle) * (0.8 + Math.random() * 1.2),
              wing: Math.random() * Math.PI * 2,
              color: i % 2 === 0 ? '#ffa6d8' : '#ffd599',
              scale: 0.65 + Math.random() * 0.5,
            });
          }
        }

        // Soft canopy halo glow
        if (elapsed > 1.6) {
          const haloAlpha = Math.min(0.32, (elapsed - 1.6) * 0.18);
          const canopyY = baseY - Math.min(height * 0.34, width * 0.42, 235) * 1.08;
          const halo = ctx.createRadialGradient(baseX, canopyY, 15, baseX, canopyY, 210);
          halo.addColorStop(0, `rgba(255, 130, 195, ${haloAlpha})`);
          halo.addColorStop(0.6, `rgba(255, 185, 220, ${haloAlpha * 0.45})`);
          halo.addColorStop(1, 'rgba(255, 130, 195, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(baseX, canopyY, 210, 0, Math.PI * 2);
          ctx.fill();
        }

        // Progressive blooming heart blossoms
        for (const bl of blossoms) {
          if (elapsed < bl.appearAt) continue;
          const p = Math.min(1, (elapsed - bl.appearAt) / 0.55);
          // Springy bloom pop
          const scale = p < 0.75 ? (p / 0.75) * 1.12 : 1.12 - ((p - 0.75) / 0.25) * 0.12;
          const sway = Math.sin(tick * 0.025 + bl.x * 0.04) * 1.6;
          drawMiniHeart(bl.x + sway, bl.y, bl.size, bl.rotation, bl.color, scale);
        }

        // Gently shed petals once canopy is blooming
        if (elapsed > 2.4 && tick % 8 === 0 && fallingPetals.length < 36) {
          const source = blossoms[Math.floor(Math.random() * blossoms.length)];
          if (source) {
            fallingPetals.push({
              x: source.x,
              y: source.y,
              vx: -0.6 + Math.random() * 1.2,
              vy: 0.65 + Math.random() * 0.8,
              rot: Math.random() * Math.PI * 2,
              size: 4 + Math.random() * 4.5,
              color: source.color,
              alpha: 0.85,
            });
          }
        }

        for (let i = fallingPetals.length - 1; i >= 0; i--) {
          const fp = fallingPetals[i];
          fp.x += fp.vx + Math.sin(tick * 0.04 + i) * 0.4;
          fp.y += fp.vy;
          fp.rot += 0.03;
          if (fp.y > baseY + 30) fp.alpha -= 0.04;
          if (fp.alpha <= 0) {
            fallingPetals.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = fp.alpha;
          drawMiniHeart(fp.x, fp.y, fp.size, fp.rot, fp.color, 1);
        }
        ctx.globalAlpha = 1;

        // Draw emerging glowing butterflies
        for (const b of butterflies) {
          b.wing += 0.22;
          b.x += b.vx + Math.sin(tick * 0.04 + b.wing) * 0.4;
          b.y += b.vy + Math.cos(tick * 0.03 + b.wing) * 0.3;
          b.vx *= 0.996;
          b.vy *= 0.996;
          const flap = 0.25 + Math.abs(Math.sin(b.wing)) * 0.85;
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.scale(b.scale, b.scale);
          ctx.fillStyle = b.color;
          ctx.shadowColor = b.color;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.ellipse(-6 * flap, -3, 9 * flap, 5.5, -0.4, 0, Math.PI * 2);
          ctx.ellipse(6 * flap, -3, 9 * flap, 5.5, 0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      frameId = window.requestAnimationFrame(render);
    };

    frameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <motion.section
      className="relative w-full h-[100dvh] overflow-hidden select-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.85 }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Top Poetic Text */}
      <div className="relative z-10 pt-10 sm:pt-12 px-6 text-center max-w-2xl mx-auto">
        <AnimatePresence mode="wait">
          {!fullyBloomed ? (
            <motion.div
              key="garden-intro"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.7 }}
            >
              <h2 className="font-hand text-3xl sm:text-5xl text-pink-100 text-glow-pink text-balance">
                {birthdayConfig.gardenIntroLine}
              </h2>
              {!touched && (
                <p className="mt-2 font-display italic text-base sm:text-lg text-pink-200/80">
                  Touch the glowing flower to awaken the garden
                </p>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="garden-bloomed"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="font-hand text-3xl sm:text-5xl text-pink-100 text-glow-pink text-balance">
                {birthdayConfig.gardenBloomLine}
              </h2>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Interactive Glowing Seed Flower before touch */}
      <AnimatePresence>
        {!touched && (
          <motion.button
            type="button"
            onClick={handleTouchFlower}
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.5 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Touch the glowing flower to bloom the heart tree"
            className="absolute left-1/2 bottom-[13%] -translate-x-1/2 z-20 group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd48a] rounded-full p-5"
          >
            {/* Pulsing Aura */}
            <span
              className="absolute inset-0 rounded-full animate-pulse-aura"
              style={{
                background:
                  'radial-gradient(circle, rgba(255, 130, 198, 0.55) 0%, rgba(255, 212, 138, 0.22) 55%, transparent 75%)',
              }}
            />
            {/* Crafted Glowing Flower SVG */}
            <svg
              viewBox="0 0 96 96"
              className="relative w-20 h-20 sm:w-24 sm:h-24 transition-transform duration-300 group-hover:scale-110"
            >
              <defs>
                <radialGradient id="bud-petal" cx="50%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#fff5fa" />
                  <stop offset="48%" stopColor="#ff94c8" />
                  <stop offset="100%" stopColor="#c93b7e" />
                </radialGradient>
              </defs>
              {/* Delicate stem */}
              <path d="M48 86 Q46 68 48 54" stroke="#9be3b4" strokeWidth="3" fill="none" strokeLinecap="round" />
              <ellipse cx="40" cy="72" rx="9" ry="4" transform="rotate(-24 40 72)" fill="#78c99a" opacity="0.85" />
              <ellipse cx="56" cy="70" rx="9" ry="4" transform="rotate(24 56 70)" fill="#78c99a" opacity="0.85" />
              {/* Petals */}
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <ellipse
                  key={deg}
                  cx="48"
                  cy="31"
                  rx="10"
                  ry="18"
                  transform={`rotate(${deg} 48 44)`}
                  fill="url(#bud-petal)"
                  opacity="0.92"
                />
              ))}
              <circle cx="48" cy="44" r="8" fill="#ffe29a" />
            </svg>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Continue Button after Tree Blooms */}
      <AnimatePresence>
        {fullyBloomed && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="absolute bottom-8 inset-x-0 flex justify-center z-20"
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playSparkle();
                onComplete();
              }}
              className="magical-btn text-base sm:text-lg px-8 py-3"
            >
              <span>Play a Little Magic</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
