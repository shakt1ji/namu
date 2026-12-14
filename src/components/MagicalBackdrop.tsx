import { useEffect, useRef } from 'react';
import { birthdayConfig } from '../config/birthdayConfig';
import { soundEngine } from '../utils/soundEngine';

export type SceneMood =
  | 'envelope'
  | 'arrow'
  | 'garden'
  | 'minigames'
  | 'memories'
  | 'universe'
  | 'wishes'
  | 'letter'
  | 'celebration';

interface MagicalBackdropProps {
  mood: SceneMood;
  dimmed?: boolean;
}

interface Star {
  x: number;
  y: number;
  r: number;
  baseAlpha: number;
  twinkleSpeed: number;
  phase: number;
  tint: string;
}

interface Petal {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  swayPhase: number;
  color: string;
  alpha: number;
}

interface Firefly {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  gold: boolean;
}

interface Butterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  wingPhase: number;
  wingSpeed: number;
  hue: string;
  glow: string;
  /** Ambient butterflies persist; touch-spawned butterflies glide away and gently fade */
  ephemeral?: boolean;
  life?: number;
  maxLife?: number;
}

interface TouchSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

const MOOD_GRADIENTS: Record<SceneMood, [string, string, string]> = {
  envelope: ['#11061e', '#230d3b', '#381546'],
  arrow: ['#0c0416', '#1e0a33', '#34113f'],
  garden: ['#130824', '#291142', '#471a4c'],
  minigames: ['#140826', '#251042', '#3d1752'],
  memories: ['#14091f', '#2a1338', '#461f3d'],
  universe: ['#080417', '#1a0b38', '#33124c'],
  wishes: ['#0b061a', '#180d36', '#2c1444'],
  letter: ['#15081e', '#271030', '#3a1834'],
  celebration: ['#130722', '#2b1145', '#4c1a4e'],
};

const BUTTERFLY_PALETTE = [
  { hue: '#ff9ad0', glow: 'rgba(255, 130, 195, 0.65)' },
  { hue: '#ffd699', glow: 'rgba(255, 212, 138, 0.65)' },
  { hue: '#d8b4fe', glow: 'rgba(216, 180, 254, 0.65)' },
  { hue: '#ffc2e2', glow: 'rgba(255, 170, 215, 0.65)' },
];

export function MagicalBackdrop({ mood, dimmed = false }: MagicalBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const moodRef = useRef<SceneMood>(mood);
  const pointerRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const isMobile = width < 768;
    const densityFactor =
      birthdayConfig.sceneSettings.particleDensity === 'low'
        ? 0.55
        : birthdayConfig.sceneSettings.particleDensity === 'medium'
          ? 0.8
          : 1;
    const mobileScale = isMobile ? 0.65 : 1;
    const scale = densityFactor * mobileScale;

    const starCount = Math.round(95 * scale);
    const petalCount = prefersReduced ? 6 : Math.round(20 * scale);
    const fireflyCount = prefersReduced ? 10 : Math.round(30 * scale);
    const butterflyCount = prefersReduced ? 0 : isMobile ? 3 : 5;

    const stars: Star[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.85,
      r: 0.6 + Math.random() * 1.7,
      baseAlpha: 0.25 + Math.random() * 0.65,
      twinkleSpeed: 0.008 + Math.random() * 0.025,
      phase: Math.random() * Math.PI * 2,
      tint: Math.random() > 0.72 ? '#ffd9a0' : Math.random() > 0.5 ? '#ffc7e6' : '#f4ebff',
    }));

    const petalColors = ['#ff85bc', '#ffa6cf', '#f7b2d9', '#f5c2d7', '#e79fd6'];
    const petals: Petal[] = Array.from({ length: petalCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 5 + Math.random() * 6,
      vx: -0.22 + Math.random() * 0.45,
      vy: 0.28 + Math.random() * 0.45,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.02,
      swayPhase: Math.random() * Math.PI * 2,
      color: petalColors[Math.floor(Math.random() * petalColors.length)],
      alpha: 0.28 + Math.random() * 0.42,
    }));

    const fireflies: Firefly[] = Array.from({ length: fireflyCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.4,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.12 - Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2,
      gold: Math.random() > 0.42,
    }));

    const ambientButterflies: Butterfly[] = Array.from({ length: butterflyCount }, (_, i) => {
      const pal = BUTTERFLY_PALETTE[i % BUTTERFLY_PALETTE.length];
      return {
        x: Math.random() * width,
        y: height * (0.2 + Math.random() * 0.55),
        vx: (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.3),
        vy: (Math.random() - 0.5) * 0.25,
        scale: 0.65 + Math.random() * 0.45,
        wingPhase: Math.random() * Math.PI * 2,
        wingSpeed: 0.13 + Math.random() * 0.04,
        hue: pal.hue,
        glow: pal.glow,
      };
    });

    const spawnedButterflies: Butterfly[] = [];
    const touchSparks: TouchSpark[] = [];

    const spawnTouchButterfly = (x: number, y: number, smaller = false) => {
      if (prefersReduced) return;
      const pal = BUTTERFLY_PALETTE[Math.floor(Math.random() * BUTTERFLY_PALETTE.length)];
      const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.45;
      const speed = 0.85 + Math.random() * 0.85;
      spawnedButterflies.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.25,
        scale: smaller ? 0.52 + Math.random() * 0.3 : 0.72 + Math.random() * 0.35,
        wingPhase: Math.random() * Math.PI * 2,
        wingSpeed: 0.18 + Math.random() * 0.05,
        hue: pal.hue,
        glow: pal.glow,
        ephemeral: true,
        life: 0,
        maxLife: 240 + Math.random() * 110,
      });

      // Keep spawned count capped smoothly for 60 FPS mobile performance
      while (spawnedButterflies.length > 26) {
        spawnedButterflies.shift();
      }

      // Delicate golden sparkle dust right where finger touched
      const sparkCount = smaller ? 3 : 6;
      for (let i = 0; i < sparkCount; i++) {
        const sa = Math.random() * Math.PI * 2;
        const ss = 0.4 + Math.random() * 1.5;
        touchSparks.push({
          x,
          y,
          vx: Math.cos(sa) * ss,
          vy: Math.sin(sa) * ss - 0.3,
          size: 1.3 + Math.random() * 1.9,
          alpha: 0.95,
          color: i % 2 === 0 ? '#ffd48a' : '#ff9ad0',
        });
      }
    };

    let isPointerDown = false;
    let lastSpawnAt = 0;
    let lastSpawnX = 0;
    let lastSpawnY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isPointerDown = true;
      lastSpawnAt = performance.now();
      lastSpawnX = e.clientX;
      lastSpawnY = e.clientY;

      // Global delicate "jhun-jhun" chime on every tap/click
      soundEngine.playJhunJhun();
      spawnTouchButterfly(e.clientX, e.clientY, false);
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.targetX = (e.clientX / width - 0.5) * 20;
      pointerRef.current.targetY = (e.clientY / height - 0.5) * 14;

      if (!isPointerDown) return;
      const now = performance.now();
      const dist = Math.hypot(e.clientX - lastSpawnX, e.clientY - lastSpawnY);
      if (now - lastSpawnAt > 125 && dist > 32) {
        lastSpawnAt = now;
        lastSpawnX = e.clientX;
        lastSpawnY = e.clientY;
        spawnTouchButterfly(e.clientX, e.clientY, true);
      }
    };

    const onPointerUp = () => {
      isPointerDown = false;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });

    let frameId = 0;
    let tick = 0;

    const drawButterfly = (b: Butterfly, opacity = 0.78) => {
      const flap = Math.abs(Math.sin(b.wingPhase));
      const wingSpread = 0.28 + flap * 0.85;
      const facing = b.vx >= 0 ? 1 : -1;

      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.scale(b.scale * facing, b.scale);
      ctx.rotate(Math.max(-0.35, Math.min(0.35, b.vy * 0.3)));

      ctx.shadowColor = b.glow;
      ctx.shadowBlur = 14;
      ctx.fillStyle = b.hue;
      ctx.globalAlpha = opacity;

      ctx.beginPath();
      ctx.ellipse(-6 * wingSpread, -5, 10 * wingSpread, 6.5, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-5 * wingSpread, 4, 7 * wingSpread, 5, 0.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.ellipse(6 * wingSpread, -5, 10 * wingSpread, 6.5, 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(5 * wingSpread, 4, 7 * wingSpread, 5, -0.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff5fa';
      ctx.globalAlpha = Math.min(1, opacity + 0.15);
      ctx.beginPath();
      ctx.ellipse(0, 0, 1.4, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const render = () => {
      tick += 1;
      pointerRef.current.x += (pointerRef.current.targetX - pointerRef.current.x) * 0.04;
      pointerRef.current.y += (pointerRef.current.targetY - pointerRef.current.y) * 0.04;

      const [c0, c1, c2] = MOOD_GRADIENTS[moodRef.current];
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, c0);
      bgGrad.addColorStop(0.55, c1);
      bgGrad.addColorStop(1, c2);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const px = pointerRef.current.x;
      const py = pointerRef.current.y;

      const nebula1 = ctx.createRadialGradient(
        width * 0.22 - px * 0.7,
        height * 0.26 - py * 0.7,
        10,
        width * 0.22 - px * 0.7,
        height * 0.26 - py * 0.7,
        Math.max(width, height) * 0.48
      );
      nebula1.addColorStop(0, 'rgba(232, 110, 178, 0.14)');
      nebula1.addColorStop(0.5, 'rgba(139, 76, 184, 0.08)');
      nebula1.addColorStop(1, 'rgba(18, 7, 30, 0)');
      ctx.fillStyle = nebula1;
      ctx.fillRect(0, 0, width, height);

      const nebula2 = ctx.createRadialGradient(
        width * 0.8 + px * 0.5,
        height * 0.72 + py * 0.5,
        10,
        width * 0.8 + px * 0.5,
        height * 0.72 + py * 0.5,
        Math.max(width, height) * 0.45
      );
      nebula2.addColorStop(0, 'rgba(255, 196, 138, 0.12)');
      nebula2.addColorStop(0.5, 'rgba(210, 95, 165, 0.07)');
      nebula2.addColorStop(1, 'rgba(18, 7, 30, 0)');
      ctx.fillStyle = nebula2;
      ctx.fillRect(0, 0, width, height);

      // Soft moon halo
      const moonX = width * 0.84 - px * 0.35;
      const moonY = height * 0.17 - py * 0.35;
      const moonHalo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, isMobile ? 110 : 185);
      moonHalo.addColorStop(0, 'rgba(255, 240, 248, 0.22)');
      moonHalo.addColorStop(0.35, 'rgba(255, 196, 226, 0.11)');
      moonHalo.addColorStop(1, 'rgba(255, 180, 220, 0)');
      ctx.fillStyle = moonHalo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, isMobile ? 110 : 185, 0, Math.PI * 2);
      ctx.fill();

      // Twinkling stars
      for (const s of stars) {
        const twinkle = prefersReduced ? 1 : 0.62 + 0.38 * Math.sin(tick * s.twinkleSpeed + s.phase);
        ctx.fillStyle = s.tint;
        ctx.globalAlpha = s.baseAlpha * twinkle;
        ctx.beginPath();
        ctx.arc(s.x - px * 0.25, s.y - py * 0.25, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const slowFactor = moodRef.current === 'letter' ? 0.5 : 1;

      // Floating fireflies
      for (const f of fireflies) {
        if (!prefersReduced) {
          f.x += f.vx * slowFactor + Math.sin(tick * 0.015 + f.phase) * 0.18;
          f.y += f.vy * slowFactor;
          if (f.y < -20) {
            f.y = height + 20;
            f.x = Math.random() * width;
          }
          if (f.x < -20) f.x = width + 20;
          if (f.x > width + 20) f.x = -20;
        }
        const glowAlpha = 0.25 + 0.5 * Math.abs(Math.sin(tick * 0.02 + f.phase));
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 5);
        g.addColorStop(0, f.gold ? `rgba(255, 224, 150, ${glowAlpha})` : `rgba(255, 150, 205, ${glowAlpha})`);
        g.addColorStop(1, 'rgba(255, 180, 215, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Drifting rose petals
      for (const p of petals) {
        if (!prefersReduced) {
          p.x += (p.vx + Math.sin(tick * 0.018 + p.swayPhase) * 0.4) * slowFactor;
          p.y += p.vy * slowFactor;
          p.angle += p.spin * slowFactor;
          if (p.y > height + 25) {
            p.y = -25;
            p.x = Math.random() * width;
          }
          if (p.x < -25) p.x = width + 25;
          if (p.x > width + 25) p.x = -25;
        }
        ctx.save();
        ctx.translate(p.x + px * 0.4, p.y + py * 0.4);
        ctx.rotate(p.angle);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Calm ambient butterflies with strictly bounded vertical velocity (no runaway bounce!)
      for (const b of ambientButterflies) {
        b.wingPhase += b.wingSpeed * slowFactor;
        b.x += b.vx * slowFactor;
        b.y += (b.vy + Math.sin(tick * 0.022 + b.wingPhase * 0.15) * 0.28) * slowFactor;

        if (b.x < -40) {
          b.x = -36;
          b.vx = Math.abs(b.vx);
        } else if (b.x > width + 40) {
          b.x = width + 36;
          b.vx = -Math.abs(b.vx);
        }

        // Smooth gentle steering back inside vertical comfort band (clamped!)
        if (b.y < height * 0.14) {
          b.vy = Math.min(0.42, b.vy + 0.012);
        } else if (b.y > height * 0.8) {
          b.vy = Math.max(-0.42, b.vy - 0.012);
        }
        b.vy = Math.max(-0.45, Math.min(0.45, b.vy * 0.995));

        drawButterfly(b, 0.74);
      }

      // Touch/drag spawned glowing butterflies
      for (let i = spawnedButterflies.length - 1; i >= 0; i--) {
        const b = spawnedButterflies[i];
        b.life = (b.life ?? 0) + 1;
        const maxLife = b.maxLife ?? 260;
        if (b.life >= maxLife) {
          spawnedButterflies.splice(i, 1);
          continue;
        }
        b.wingPhase += b.wingSpeed;
        b.x += b.vx + Math.sin(b.life * 0.055 + i) * 0.55;
        b.y += b.vy + Math.cos(b.life * 0.04 + i) * 0.25;
        // Gently float upward with calm speed limit
        b.vy = Math.max(-1.35, b.vy * 0.992 - 0.004);
        b.vx *= 0.994;

        const fadeIn = Math.min(1, b.life / 16);
        const fadeOut = Math.min(1, (maxLife - b.life) / 55);
        drawButterfly(b, 0.86 * fadeIn * fadeOut);
      }

      // Touch stardust sparkles
      for (let i = touchSparks.length - 1; i >= 0; i--) {
        const sp = touchSparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.alpha -= 0.028;
        if (sp.alpha <= 0) {
          touchSparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = sp.alpha;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!prefersReduced) {
        frameId = window.requestAnimationFrame(render);
      }
    };

    const handleResize = () => {
      resize();
      if (prefersReduced) {
        render();
      }
    };
    window.removeEventListener('resize', resize);
    window.addEventListener('resize', handleResize);

    if (prefersReduced) {
      render();
    } else {
      frameId = window.requestAnimationFrame(render);
    }

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
      <canvas ref={canvasRef} className="block w-full h-full" />
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, transparent 45%, rgba(8, 2, 18, 0.52) 100%)',
        }}
      />
      <div
        className={`absolute inset-0 bg-[#07020f] transition-opacity duration-700 ${
          dimmed ? 'opacity-85' : 'opacity-0'
        }`}
      />
    </div>
  );
}
