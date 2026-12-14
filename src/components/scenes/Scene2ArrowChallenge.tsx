import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { birthdayConfig } from '../../config/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';

interface Scene2ArrowChallengeProps {
  onComplete: () => void;
}

type ChallengePhase = 'aiming' | 'flying' | 'slowmo' | 'darkness' | 'exploded';

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX?: number;
  targetY?: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  formHeart?: boolean;
}

interface TrailSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export function Scene2ArrowChallenge({ onComplete }: Scene2ArrowChallengeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<ChallengePhase>('aiming');
  const [missNote, setMissNote] = useState<string | null>(null);
  const [showContinue, setShowContinue] = useState(false);
  const [heartbeatPulse, setHeartbeatPulse] = useState(0);

  const phaseRef = useRef<ChallengePhase>('aiming');
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const stateRef = useRef({
    width: window.innerWidth,
    height: window.innerHeight,
    bowX: 0,
    bowY: 0,
    heartX: 0,
    heartY: 0,
    heartRadius: 56,
    isDragging: false,
    pullX: 0,
    pullY: 0,
    aimAngle: -0.55,
    pullPower: 0,
    arrowActive: false,
    arrowX: 0,
    arrowY: 0,
    arrowVx: 0,
    arrowVy: 0,
    arrowAngle: -0.55,
    cameraZoom: 1,
    slowMoEntered: false,
    impactTriggered: false,
    explosionTime: 0,
    trails: [] as TrailSpark[],
    particles: [] as BurstParticle[],
    heartOrbiters: [] as { t: number; speed: number; offset: number; size: number; gold: boolean }[],
  });

  const triggerExplosion = useCallback(() => {
    const s = stateRef.current;
    soundEngine.duckForMoment(false);
    soundEngine.playHeartExplosion();
    window.setTimeout(() => soundEngine.playChorusHighlightOnce(), 550);
    setPhase('exploded');
    s.explosionTime = performance.now();

    const cx = s.width * 0.5;
    const cy = s.height * 0.46;
    const scale = Math.min(s.width, s.height) * (s.width < 640 ? 0.0118 : 0.0145);
    const colors = ['#ff66b2', '#ff94cc', '#ffd58c', '#fff0c7', '#f472b6', '#ff4d94'];
    const particles: BurstParticle[] = [];

    // 180 heart-reconstructing particles
    const heartCount = s.width < 640 ? 140 : 210;
    for (let i = 0; i < heartCount; i++) {
      const t = (i / heartCount) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      const jitter = (Math.random() - 0.5) * 14;
      const angle = Math.random() * Math.PI * 2;
      const burstSpeed = 4 + Math.random() * 14;
      particles.push({
        x: s.heartX,
        y: s.heartY,
        vx: Math.cos(angle) * burstSpeed,
        vy: Math.sin(angle) * burstSpeed,
        targetX: cx + hx * scale + jitter,
        targetY: cy + hy * scale + jitter,
        size: 1.8 + Math.random() * 2.8,
        color: colors[i % colors.length],
        alpha: 1,
        life: 0,
        maxLife: 9999,
        formHeart: true,
      });
    }

    // 110 radial firework spark streaks
    const streakCount = s.width < 640 ? 75 : 120;
    for (let i = 0; i < streakCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 16;
      particles.push({
        x: s.heartX,
        y: s.heartY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.5 + Math.random() * 3.2,
        color: Math.random() > 0.45 ? '#ffd48a' : '#ff77bc',
        alpha: 1,
        life: 0,
        maxLife: 75 + Math.random() * 65,
        formHeart: false,
      });
    }

    s.particles = particles;

    window.setTimeout(() => {
      setShowContinue(true);
    }, 2400);
  }, []);

  const launchArrow = useCallback((vx: number, vy: number) => {
    const s = stateRef.current;
    s.arrowActive = true;
    s.arrowX = s.bowX;
    s.arrowY = s.bowY;
    s.arrowVx = vx;
    s.arrowVy = vy;
    s.arrowAngle = Math.atan2(vy, vx);
    s.slowMoEntered = false;
    s.impactTriggered = false;
    setMissNote(null);
    setPhase('flying');
    soundEngine.playArrowWhoosh();
  }, []);

  // Accessible quick-shoot fallback for keyboard / one-tap users
  const handleAutoAimLaunch = () => {
    if (phaseRef.current !== 'aiming') return;
    const s = stateRef.current;
    const dx = s.heartX - s.bowX;
    const dy = s.heartY - s.bowY;
    const flightFrames = 38;
    const gravity = 0.24;
    const vx = dx / flightFrames;
    const vy = (dy - 0.5 * gravity * flightFrames * flightFrames) / flightFrames;
    launchArrow(vx, vy);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const layout = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const s = stateRef.current;
      s.width = w;
      s.height = h;
      const isPortrait = h > w;
      s.bowX = isPortrait ? w * 0.26 : w * 0.22;
      s.bowY = isPortrait ? h * 0.74 : h * 0.68;
      s.heartX = isPortrait ? w * 0.68 : w * 0.7;
      s.heartY = isPortrait ? h * 0.37 : h * 0.42;
      s.heartRadius = isPortrait ? 48 : 62;
      s.aimAngle = Math.atan2(s.heartY - s.bowY, s.heartX - s.bowX);
    };
    layout();

    // Populate glowing particles orbiting the target heart
    stateRef.current.heartOrbiters = Array.from({ length: 78 }, (_, i) => ({
      t: (i / 78) * Math.PI * 2,
      speed: 0.004 + Math.random() * 0.008,
      offset: (Math.random() - 0.5) * 18,
      size: 1.2 + Math.random() * 2.1,
      gold: i % 3 === 0,
    }));

    window.addEventListener('resize', layout);

    const getPos = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const onPointerDown = (e: PointerEvent) => {
      if (phaseRef.current !== 'aiming') return;
      const { x, y } = getPos(e);
      const s = stateRef.current;
      // Allow grabbing anywhere in the lower-left/bottom area or near the bow
      const dist = Math.hypot(x - s.bowX, y - s.bowY);
      if (dist < Math.max(190, s.width * 0.35)) {
        canvas.setPointerCapture(e.pointerId);
        s.isDragging = true;
        s.pullX = x;
        s.pullY = y;
        setMissNote(null);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const s = stateRef.current;
      if (!s.isDragging || phaseRef.current !== 'aiming') return;
      const { x, y } = getPos(e);
      s.pullX = x;
      s.pullY = y;
      const dx = s.bowX - x;
      const dy = s.bowY - y;
      const pullDist = Math.min(130, Math.hypot(dx, dy));
      s.pullPower = pullDist / 130;
      if (pullDist > 8) {
        s.aimAngle = Math.atan2(dy, dx);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const s = stateRef.current;
      if (!s.isDragging) return;
      s.isDragging = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      if (phaseRef.current !== 'aiming') return;

      if (s.pullPower < 0.16) {
        s.pullPower = 0;
        return;
      }

      const speed = 12 + s.pullPower * 16;
      const vx = Math.cos(s.aimAngle) * speed;
      const vy = Math.sin(s.aimAngle) * speed;
      s.pullPower = 0;
      launchArrow(vx, vy);
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    let frameId = 0;
    let tick = 0;
    const gravity = 0.24;

    const drawHeartOutline = (cx: number, cy: number, scale: number, pulse: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale * pulse, scale * pulse);

      // Multi-layer neon pink + golden glow inspired by reference image
      const layers = [
        { width: 10, color: 'rgba(255, 80, 165, 0.22)', blur: 28 },
        { width: 5.5, color: 'rgba(255, 118, 188, 0.58)', blur: 18 },
        { width: 2.2, color: '#ffe5f2', blur: 10 },
      ];

      for (const layer of layers) {
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) {
          const t = (i / 80) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          if (i === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.strokeStyle = layer.color;
        ctx.lineWidth = layer.width;
        ctx.shadowColor = '#ff5ea8';
        ctx.shadowBlur = layer.blur;
        ctx.stroke();
      }

      // Soft glowing inner aura
      const innerGrad = ctx.createRadialGradient(0, -2, 2, 0, 0, 20);
      innerGrad.addColorStop(0, 'rgba(255, 195, 228, 0.35)');
      innerGrad.addColorStop(1, 'rgba(255, 90, 165, 0)');
      ctx.fillStyle = innerGrad;
      ctx.fill();
      ctx.restore();
    };

    const drawBowAndArrow = (s: typeof stateRef.current) => {
      const pullOffset = s.isDragging ? s.pullPower * 44 : 0;

      ctx.save();
      ctx.translate(s.bowX, s.bowY);
      ctx.rotate(s.aimAngle);

      // Bowstring
      ctx.strokeStyle = 'rgba(255, 232, 200, 0.85)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(4, -52);
      ctx.lineTo(-14 - pullOffset, 0);
      ctx.lineTo(4, 52);
      ctx.stroke();

      // Ornate Rose-Gold Bow Arc
      const bowGrad = ctx.createLinearGradient(-10, -54, 24, 54);
      bowGrad.addColorStop(0, '#ffd48a');
      bowGrad.addColorStop(0.5, '#ff8fc4');
      bowGrad.addColorStop(1, '#ffd48a');
      ctx.strokeStyle = bowGrad;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(255, 170, 210, 0.7)';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(4, -52);
      ctx.bezierCurveTo(32, -26, 32, 26, 4, 52);
      ctx.stroke();

      // Draw loaded arrow when aiming
      if (!s.arrowActive && phaseRef.current === 'aiming') {
        const ax = -12 - pullOffset;
        ctx.strokeStyle = '#ffe9bf';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(ax, 0);
        ctx.lineTo(ax + 68, 0);
        ctx.stroke();

        // Glowing Heart Arrowhead
        ctx.fillStyle = '#ff7ab8';
        ctx.shadowColor = '#ff7ab8';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(ax + 76, 0);
        ctx.lineTo(ax + 62, -7);
        ctx.lineTo(ax + 66, 0);
        ctx.lineTo(ax + 62, 7);
        ctx.closePath();
        ctx.fill();

        // Feather fletching
        ctx.strokeStyle = '#ffb5d8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ax, 0);
        ctx.lineTo(ax - 8, -6);
        ctx.moveTo(ax + 6, 0);
        ctx.lineTo(ax - 2, -6);
        ctx.moveTo(ax, 0);
        ctx.lineTo(ax - 8, 6);
        ctx.moveTo(ax + 6, 0);
        ctx.lineTo(ax - 2, 6);
        ctx.stroke();
      }

      ctx.restore();

      // Dotted glowing trajectory preview while dragging
      if (s.isDragging && s.pullPower > 0.14) {
        const speed = 12 + s.pullPower * 16;
        let px = s.bowX;
        let py = s.bowY;
        let pvx = Math.cos(s.aimAngle) * speed;
        let pvy = Math.sin(s.aimAngle) * speed;

        for (let step = 0; step < 34; step++) {
          px += pvx;
          py += pvy;
          pvy += gravity;
          if (step % 2 === 0) {
            const alpha = Math.max(0.08, 0.78 - step * 0.02);
            ctx.fillStyle = step % 4 === 0 ? `rgba(255, 212, 138, ${alpha})` : `rgba(255, 148, 204, ${alpha})`;
            ctx.beginPath();
            ctx.arc(px, py, Math.max(1.4, 3.3 - step * 0.06), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    const render = () => {
      tick += 1;
      const s = stateRef.current;
      ctx.clearRect(0, 0, s.width, s.height);

      const currentPhase = phaseRef.current;
      const heartBobY = s.heartY + Math.sin(tick * 0.035) * 9;
      const heartPulse = 1 + Math.sin(tick * 0.06) * 0.045;

      // Smooth cinematic zoom during slow-mo impact
      const targetZoom = currentPhase === 'slowmo' ? 1.24 : 1;
      s.cameraZoom += (targetZoom - s.cameraZoom) * 0.07;

      ctx.save();
      if (s.cameraZoom > 1.001) {
        ctx.translate(s.heartX, heartBobY);
        ctx.scale(s.cameraZoom, s.cameraZoom);
        ctx.translate(-s.heartX, -heartBobY);
      }

      // Draw target heart & orbiting golden dust prior to explosion
      if (currentPhase === 'aiming' || currentPhase === 'flying' || currentPhase === 'slowmo') {
        const scale = s.heartRadius / 18;
        drawHeartOutline(s.heartX, heartBobY, scale, heartPulse);

        for (const o of s.heartOrbiters) {
          o.t += o.speed * (currentPhase === 'slowmo' ? 0.25 : 1);
          const hx = 16 * Math.pow(Math.sin(o.t), 3) * scale * heartPulse;
          const hy = -(13 * Math.cos(o.t) - 5 * Math.cos(2 * o.t) - 2 * Math.cos(3 * o.t) - Math.cos(4 * o.t)) * scale * heartPulse;
          const ox = s.heartX + hx + Math.cos(o.t * 3) * o.offset;
          const oy = heartBobY + hy + Math.sin(o.t * 3) * o.offset;
          ctx.fillStyle = o.gold ? 'rgba(255, 222, 150, 0.85)' : 'rgba(255, 138, 200, 0.78)';
          ctx.beginPath();
          ctx.arc(ox, oy, o.size, 0, Math.PI * 2);
          ctx.fill();
        }

        drawBowAndArrow(s);

        // Update & draw flying arrow
        if (s.arrowActive) {
          const distToHeart = Math.hypot(s.arrowX - s.heartX, s.arrowY - heartBobY);

          // Gentle magnetic homing if aimed reasonably close
          if (distToHeart < s.heartRadius * 3.4 && distToHeart > s.heartRadius * 0.3) {
            const desiredAngle = Math.atan2(heartBobY - s.arrowY, s.heartX - s.arrowX);
            const speed = Math.hypot(s.arrowVx, s.arrowVy);
            const currAngle = Math.atan2(s.arrowVy, s.arrowVx);
            let diff = desiredAngle - currAngle;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            if (Math.abs(diff) < 0.72) {
              const newAngle = currAngle + diff * 0.085;
              s.arrowVx = Math.cos(newAngle) * speed;
              s.arrowVy = Math.sin(newAngle) * speed;
            }
          }

          // Enter cinematic slow-motion right before impact!
          if (
            birthdayConfig.sceneSettings.enableSlowMotionImpact &&
            !s.slowMoEntered &&
            distToHeart < s.heartRadius * 2.25
          ) {
            s.slowMoEntered = true;
            setPhase('slowmo');
          }

          const timeScale = currentPhase === 'slowmo' ? 0.19 : 1;
          s.arrowX += s.arrowVx * timeScale;
          s.arrowY += s.arrowVy * timeScale;
          s.arrowVy += gravity * timeScale;
          s.arrowAngle = Math.atan2(s.arrowVy, s.arrowVx);

          // Emit golden arrow sparks
          if (tick % 1 === 0) {
            s.trails.push({
              x: s.arrowX - Math.cos(s.arrowAngle) * 28,
              y: s.arrowY - Math.sin(s.arrowAngle) * 28,
              vx: (Math.random() - 0.5) * 1.2,
              vy: (Math.random() - 0.5) * 1.2,
              size: 1.5 + Math.random() * 2.2,
              alpha: 0.9,
            });
          }

          // Draw arrow in flight
          ctx.save();
          ctx.translate(s.arrowX, s.arrowY);
          ctx.rotate(s.arrowAngle);
          ctx.strokeStyle = '#fff0cc';
          ctx.lineWidth = 3;
          ctx.shadowColor = '#ffd48a';
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.moveTo(-36, 0);
          ctx.lineTo(24, 0);
          ctx.stroke();

          ctx.fillStyle = '#ff72b6';
          ctx.beginPath();
          ctx.moveTo(32, 0);
          ctx.lineTo(18, -7);
          ctx.lineTo(22, 0);
          ctx.lineTo(18, 7);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          // Check hit!
          if (!s.impactTriggered && distToHeart < s.heartRadius * 0.72) {
            s.impactTriggered = true;
            s.arrowActive = false;
            setPhase('darkness');
            soundEngine.duckForMoment(true);

            // Dramatic darkness + double heartbeat before particle explosion
            window.setTimeout(() => {
              setHeartbeatPulse(1);
              soundEngine.playHeartbeat();
            }, 340);
            window.setTimeout(() => {
              setHeartbeatPulse(2);
              soundEngine.playHeartbeat();
            }, 1020);
            window.setTimeout(() => {
              setHeartbeatPulse(0);
              triggerExplosion();
            }, 1680);
          }

          // Missed off-screen check
          if (
            s.arrowX > s.width + 90 ||
            s.arrowX < -90 ||
            s.arrowY > s.height + 90 ||
            s.arrowY < -260
          ) {
            s.arrowActive = false;
            setPhase('aiming');
            setMissNote('Almost! Pull the bow back and aim for the glowing heart.');
          }
        }
      }

      // Draw fading arrow spark trails
      for (let i = s.trails.length - 1; i >= 0; i--) {
        const t = s.trails[i];
        t.x += t.vx;
        t.y += t.vy;
        t.alpha -= 0.032;
        if (t.alpha <= 0) {
          s.trails.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(255, 215, 145, ${t.alpha})`;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();

      // Exploded particle reconstruction into giant luminous heart
      if (currentPhase === 'exploded') {
        const elapsed = (performance.now() - s.explosionTime) / 1000;
        for (let i = s.particles.length - 1; i >= 0; i--) {
          const p = s.particles[i];
          p.life += 1;
          if (p.formHeart && p.targetX !== undefined && p.targetY !== undefined) {
            if (elapsed < 0.72) {
              // Initial dramatic outward burst
              p.x += p.vx;
              p.y += p.vy;
              p.vx *= 0.95;
              p.vy *= 0.95;
            } else {
              // Magnetic swirl into glowing heart reconstruction
              const wobbleX = Math.sin(tick * 0.035 + i) * 3.5;
              const wobbleY = Math.cos(tick * 0.03 + i) * 3.5;
              p.x += (p.targetX + wobbleX - p.x) * 0.07;
              p.y += (p.targetY + wobbleY - p.y) * 0.07;
            }
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 12;
            ctx.globalAlpha = 0.9;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          } else {
            p.x += p.vx;
            p.y += p.vy;
            p.vx *= 0.96;
            p.vy *= 0.96;
            p.vy += 0.04;
            p.alpha = Math.max(0, 1 - p.life / p.maxLife);
            if (p.alpha <= 0) {
              s.particles.splice(i, 1);
              continue;
            }
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.alpha;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      }

      frameId = window.requestAnimationFrame(render);
    };

    frameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', layout);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [launchArrow, triggerExplosion]);

  return (
    <motion.section
      className="relative w-full h-[100dvh] overflow-hidden select-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      {/* Interactive Physics & Particle Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full touch-none cursor-crosshair"
        aria-label="Interactive bow and arrow heart challenge"
      />

      {/* Top Poetic Prompts (Aiming Phase) */}
      <AnimatePresence>
        {(phase === 'aiming' || phase === 'flying') && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.7 }}
            className="pointer-events-none absolute top-10 sm:top-12 inset-x-0 px-6 text-center z-10"
          >
            <p className="font-display italic text-lg sm:text-2xl text-pink-100/90 max-w-2xl mx-auto text-balance">
              {birthdayConfig.arrowOpeningLine}
            </p>
            <h2 className="mt-2 font-hand text-3xl sm:text-5xl text-pink-200 text-glow-pink">
              {birthdayConfig.arrowPromptLine}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-pink-200/75 tracking-wide">
              {missNote ?? 'Drag back on the bow to aim, then release'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Accessible tap-to-shoot helper in bottom right during aiming */}
      <AnimatePresence>
        {phase === 'aiming' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 1.8, duration: 0.6 }}
            className="absolute bottom-7 right-6 z-20"
          >
            <button
              type="button"
              onClick={handleAutoAimLaunch}
              className="magical-btn-subtle text-sm px-4 py-2"
            >
              Tap to Shoot
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Suspenseful Darkness + Heartbeat Pulse Overlay */}
      <AnimatePresence>
        {phase === 'darkness' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.96 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 bg-[#05010a] z-30 flex items-center justify-center pointer-events-none"
          >
            <motion.div
              animate={{
                scale: heartbeatPulse > 0 ? [1, 1.42, 1.05, 1.28, 1] : 1,
                opacity: heartbeatPulse > 0 ? [0.2, 0.85, 0.35, 0.72, 0.15] : 0,
              }}
              transition={{ duration: 0.62, ease: 'easeOut' }}
              className="w-40 h-40 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(255, 86, 160, 0.65) 0%, rgba(255, 180, 120, 0.18) 50%, transparent 72%)',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reconstructed Message Inside the Glowing Particle Heart */}
      <AnimatePresence>
        {phase === 'exploded' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.86 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.65, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center z-20"
          >
            <div className="max-w-lg -mt-10 sm:-mt-8">
              <p className="font-display italic text-lg sm:text-2xl text-pink-100/90 tracking-wide">
                And one of those people is...
              </p>
              <h2 className="mt-2 font-hand text-5xl sm:text-7xl text-white text-glow-pink tracking-wide">
                YOU, {birthdayConfig.sisterName.toUpperCase()}
              </h2>
              <p className="mt-2 font-display text-sm sm:text-base tracking-widest text-amber-200/90 text-glow-gold">
                {birthdayConfig.arrowRevealLine}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Continue Button */}
      <AnimatePresence>
        {showContinue && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="absolute bottom-10 inset-x-0 flex justify-center z-30"
          >
            <button
              type="button"
              onClick={() => {
                soundEngine.playSparkle();
                onComplete();
              }}
              className="magical-btn text-base sm:text-lg px-8 py-3"
            >
              <span>Enter the Garden</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
