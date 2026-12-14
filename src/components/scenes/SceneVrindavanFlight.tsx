import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Compass,
  MousePointerClick,
  Sparkles,
  Wind,
} from 'lucide-react';
import { birthdayConfig } from '../../config/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';
import { KeepsakePhoto } from '../KeepsakePhoto';
import {
  FlightWorld,
  detectDefaultQuality,
  type FlightPhase,
  type FlightTelemetry,
} from '../flight/FlightWorld';
import type { GraphicsQuality } from '../flight/Environment';

interface SceneVrindavanFlightProps {
  onComplete: () => void;
  onFlightActiveChange?: (active: boolean) => void;
}

const PHASE_LABELS: Record<FlightPhase, string> = {
  takeoff: 'Sky Portal Takeoff',
  clouds: 'Soaring Through Clouds',
  high_altitude: 'Above the Horizon',
  photo_reveal: 'A Dream Held Close',
  vrindavan_approach: 'Approaching Vrindavan',
  arrival: 'Vrindavan, India',
};

export function SceneVrindavanFlight({
  onComplete,
  onFlightActiveChange,
}: SceneVrindavanFlightProps) {
  const [mode, setMode] = useState<'invitation' | 'flying' | 'fallback'>('invitation');
  const [quality, setQuality] = useState<GraphicsQuality>(() => detectDefaultQuality());
  const [sensitivity, setSensitivity] = useState(1.0);
  const [dockOpen, setDockOpen] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [photoImgFailed, setPhotoImgFailed] = useState(false);
  const [telemetry, setTelemetry] = useState<FlightTelemetry>({
    phase: 'takeoff',
    progress: 0,
    altitudeMeters: 340,
    speedKmh: 28,
    isPointerLocked: false,
    isBoosting: false,
    usingProceduralUnicorn: true,
  });

  const mountRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<FlightWorld | null>(null);

  // Mobile virtual joystick visual offset
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });
  const joyOriginRef = useRef<{ id: number; cx: number; cy: number } | null>(null);

  useEffect(() => {
    const touchCapable =
      'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 820;
    setIsTouchDevice(touchCapable);
  }, []);

  useEffect(() => {
    onFlightActiveChange?.(mode === 'flying');
    return () => onFlightActiveChange?.(false);
  }, [mode, onFlightActiveChange]);

  // Mount & cleanly dispose Three.js WebGL FlightWorld
  useEffect(() => {
    if (mode !== 'flying') return;
    const container = mountRef.current;
    if (!container) return;

    const world = new FlightWorld(container, quality, {
      onTelemetry: (data) => setTelemetry(data),
      onWebGLUnsupported: () => setMode('fallback'),
    });
    worldRef.current = world;

    const onKeyToggleHud = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H') {
        setDockOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyToggleHud);

    return () => {
      window.removeEventListener('keydown', onKeyToggleHud);
      world.dispose();
      worldRef.current = null;
    };
    // Initialize WebGL once when entering flight mode; quality updates hot-swap via setQuality()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const handleQualityChange = (q: GraphicsQuality) => {
    setQuality(q);
    worldRef.current?.setQuality(q);
  };

  const handleSensitivityChange = (val: number) => {
    setSensitivity(val);
    worldRef.current?.setSensitivity(val);
  };

  const handleStartFlight = () => {
    soundEngine.playEnvelopeOpen();
    setMode('flying');
  };

  const handleSkipFlight = () => {
    soundEngine.playSparkle();
    onComplete();
  };

  const {
    invitationTitle,
    invitationSubtitle,
    photoRevealLine1,
    photoRevealLine2,
    sisterPhotoUrl,
    photoPositionClass,
    arrivalHeadline,
    arrivalSubtext,
  } = birthdayConfig.vrindavanFlight;

  // --------------------------------------------------------------------------
  // STEP 1: INVITATION SCREEN (YES starts flight · MAYBE LATER skips cleanly)
  // --------------------------------------------------------------------------
  if (mode === 'invitation') {
    return (
      <motion.section
        className="relative w-full min-h-[100dvh] flex flex-col items-center justify-center px-5 pt-14 pb-12 select-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="relative z-10 max-w-xl w-full rounded-3xl magical-glass px-7 sm:px-10 py-9 sm:py-11 text-center">
          <div className="mx-auto mb-5 w-16 h-16 rounded-full flex items-center justify-center border border-amber-200/45 bg-[#2a1242]/70 shadow-[0_0_28px_rgba(255,212,138,0.3)]">
            <Sparkles className="w-7 h-7 text-amber-200" aria-hidden="true" />
          </div>

          <h2 className="font-hand text-4xl sm:text-5xl text-amber-100 text-glow-gold text-balance leading-tight">
            {invitationTitle}
          </h2>

          <p className="mt-4 font-display italic text-lg sm:text-xl text-pink-100/90 leading-relaxed text-balance">
            {invitationSubtitle}
          </p>

          <p className="mt-4 font-display text-sm text-pink-200/75">
            Look all around in 360° as we soar above the clouds toward Vrindavan.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={handleStartFlight}
              className="magical-btn text-base sm:text-lg px-9 py-3.5 w-full sm:w-auto"
            >
              <span>Yes, Let&apos;s Fly</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleSkipFlight}
              className="magical-btn-subtle text-sm sm:text-base px-7 py-3 w-full sm:w-auto"
            >
              <span>Maybe Later</span>
            </button>
          </div>
        </div>
      </motion.section>
    );
  }

  // --------------------------------------------------------------------------
  // GRACEFUL WEBGL-UNAVAILABLE FALLBACK
  // --------------------------------------------------------------------------
  if (mode === 'fallback') {
    return (
      <motion.section
        className="relative w-full min-h-[100dvh] flex flex-col items-center justify-center px-6 py-12 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="max-w-lg rounded-3xl magical-glass p-8">
          <h2 className="font-hand text-4xl sm:text-5xl text-amber-100 text-glow-gold">
            {arrivalHeadline}
          </h2>
          <p className="mt-3 font-display italic text-lg text-pink-100/90">{arrivalSubtext}</p>
          <button
            type="button"
            onClick={onComplete}
            className="mt-7 magical-btn text-base px-8 py-3"
          >
            <span>Continue to Your Letter</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </motion.section>
    );
  }

  // --------------------------------------------------------------------------
  // STEP 2: FULL-SCREEN REAL-TIME 3D FIRST-PERSON UNICORN FLIGHT
  // --------------------------------------------------------------------------
  const isPhotoPhase = telemetry.phase === 'photo_reveal';
  const isArrival = telemetry.phase === 'arrival';
  const progressPct = Math.round(telemetry.progress * 100);

  return (
    <section
      className="fixed inset-0 w-screen h-[100dvh] overflow-hidden bg-[#12071e] select-none"
      aria-label="3D First-Person Unicorn Flight to Vrindavan"
    >
      {/* Dedicated Isolated WebGL Canvas Container */}
      <div ref={mountRef} className="fixed inset-0 w-full h-full z-0" />

      {/* Minimal Top-Left Fantasy Compass Strip (Solid RGBA — zero backdrop-filter over WebGL) */}
      <div className="pointer-events-none fixed top-4 left-4 z-20 flex flex-col gap-1">
        <div className="px-4 py-2 rounded-xl bg-[#140822]/80 border border-amber-200/25 text-pink-50">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-display tracking-wide text-amber-100">
            <Compass className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">{PHASE_LABELS[telemetry.phase]}</span>
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-[11px] sm:text-xs text-pink-200/80 tabular-nums">
            <span>Alt {telemetry.altitudeMeters}m</span>
            <span aria-hidden="true">·</span>
            <span>{telemetry.speedKmh} km/h</span>
            <span aria-hidden="true">·</span>
            <span>{progressPct}%</span>
          </div>
        </div>
      </div>

      {/* Desktop Pointer-Lock Activation Prompt (Dismisses on Lock or Photo/Arrival) */}
      <AnimatePresence>
        {!isTouchDevice && !telemetry.isPointerLocked && !isPhotoPhase && !isArrival && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2"
          >
            <button
              type="button"
              onClick={() => worldRef.current?.enterPointerLock()}
              className="px-4 py-2 rounded-full bg-[#1a0a2e]/85 border border-amber-200/45 text-xs sm:text-sm font-display tracking-wide text-amber-100 hover:bg-[#2b124a] transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <MousePointerClick className="w-3.5 h-3.5 text-amber-200" aria-hidden="true" />
              <span>Enter Flight (360° Mouse Look · ESC to Release)</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PHASE 4 — EMOTIONAL PHOTO REVEAL OVERLAY */}
      <AnimatePresence>
        {isPhotoPhase && (
          <motion.div
            key="flight-photo-reveal"
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-30 flex items-center justify-center px-5 pointer-events-none"
          >
            <div className="pointer-events-auto max-w-lg w-full rounded-3xl bg-[#160824]/88 border border-amber-200/45 p-5 sm:p-7 text-center shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
              {/* Portrait Photograph in Ethereal Frame */}
              <div className="mx-auto w-[190px] sm:w-[224px] aspect-[4/5] rounded-xl overflow-hidden border-2 border-amber-200/65 bg-[#220d36] shadow-[0_0_32px_rgba(255,212,138,0.28)]">
                {sisterPhotoUrl && !photoImgFailed ? (
                  <img
                    src={sisterPhotoUrl}
                    alt={`${birthdayConfig.displayName}`}
                    referrerPolicy="no-referrer"
                    onError={() => setPhotoImgFailed(true)}
                    className={`w-full h-full object-cover ${photoPositionClass ?? 'object-center'}`}
                  />
                ) : (
                  <KeepsakePhoto
                    photoUrl={birthdayConfig.personalLetter.photoUrl}
                    alt={birthdayConfig.displayName}
                    objectPositionClass={birthdayConfig.personalLetter.photoPositionClass}
                    variant="sunset"
                  />
                )}
              </div>

              <p className="mt-5 font-display italic text-lg sm:text-xl text-pink-50 leading-relaxed text-balance">
                “{photoRevealLine1}”
              </p>

              <p className="mt-2.5 font-hand text-2xl sm:text-3xl text-amber-200 text-glow-gold">
                {photoRevealLine2}
              </p>

              <div className="mt-5">
                <button
                  type="button"
                  onClick={() => worldRef.current?.resumeFromPhotoReveal()}
                  className="magical-btn text-sm sm:text-base px-7 py-2.5"
                >
                  <span>Continue Toward Vrindavan</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PHASE 6 — ARRIVAL IN VRINDAVAN OVERLAY */}
      <AnimatePresence>
        {isArrival && (
          <motion.div
            key="flight-arrival"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-[14%] sm:top-[16%] z-30 flex flex-col items-center px-5 text-center pointer-events-none"
          >
            <div className="pointer-events-auto max-w-2xl rounded-3xl bg-[#160824]/82 border border-amber-200/45 px-7 sm:px-10 py-6 sm:py-8 shadow-[0_20px_60px_rgba(0,0,0,0.68)]">
              <h2 className="font-hand text-4xl sm:text-6xl text-amber-100 text-glow-gold text-balance leading-tight">
                {arrivalHeadline}
              </h2>
              <p className="mt-2.5 font-display italic text-base sm:text-xl text-pink-100/90 text-balance">
                {arrivalSubtext}
              </p>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playEnvelopeOpen();
                    onComplete();
                  }}
                  className="magical-btn text-base sm:text-lg px-9 py-3"
                >
                  <span>Open Your Final Letter</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MOBILE VIRTUAL JOYSTICK & BOOST/LIFT CONTROLS (Hidden during Photo/Arrival) */}
      {isTouchDevice && !isPhotoPhase && !isArrival && (
        <>
          {/* Bottom-Left Virtual Steering Joystick */}
          <div
            className="fixed bottom-16 left-5 z-20 w-24 h-24 rounded-full bg-[#160824]/70 border border-amber-200/35 flex items-center justify-center touch-none"
            onTouchStart={(e) => {
              e.stopPropagation();
              const t = e.changedTouches[0];
              if (!t) return;
              const rect = e.currentTarget.getBoundingClientRect();
              joyOriginRef.current = {
                id: t.identifier,
                cx: rect.left + rect.width / 2,
                cy: rect.top + rect.height / 2,
              };
            }}
            onTouchMove={(e) => {
              e.stopPropagation();
              const origin = joyOriginRef.current;
              if (!origin) return;
              for (let i = 0; i < e.changedTouches.length; i++) {
                const t = e.changedTouches[i];
                if (t.identifier === origin.id) {
                  const maxR = 34;
                  const dx = Math.max(-maxR, Math.min(maxR, t.clientX - origin.cx));
                  const dy = Math.max(-maxR, Math.min(maxR, t.clientY - origin.cy));
                  setJoyKnob({ x: dx, y: dy });
                  worldRef.current?.setMobileJoystick(dx / maxR, -dy / maxR);
                  break;
                }
              }
            }}
            onTouchEnd={(e) => {
              e.stopPropagation();
              joyOriginRef.current = null;
              setJoyKnob({ x: 0, y: 0 });
              worldRef.current?.setMobileJoystick(0, 0);
            }}
            onTouchCancel={() => {
              joyOriginRef.current = null;
              setJoyKnob({ x: 0, y: 0 });
              worldRef.current?.setMobileJoystick(0, 0);
            }}
          >
            <div
              style={{ transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)` }}
              className="w-10 h-10 rounded-full bg-amber-200/80 border border-white/60 shadow-md pointer-events-none"
            />
          </div>

          {/* Bottom-Right Boost & Lift Touch Pads */}
          <div className="fixed bottom-16 right-5 z-20 flex flex-col gap-2.5">
            <button
              type="button"
              onTouchStart={(e) => {
                e.stopPropagation();
                worldRef.current?.setMobileBoost(true);
              }}
              onTouchEnd={(e) => {
                e.stopPropagation();
                worldRef.current?.setMobileBoost(false);
              }}
              onTouchCancel={() => worldRef.current?.setMobileBoost(false)}
              className="w-16 h-12 rounded-full bg-[#240e3d]/82 border border-amber-200/45 text-xs font-display text-amber-100 flex items-center justify-center gap-1 touch-none"
            >
              <Wind className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Boost</span>
            </button>
            <button
              type="button"
              onTouchStart={(e) => {
                e.stopPropagation();
                worldRef.current?.setMobileLift(true);
              }}
              onTouchEnd={(e) => {
                e.stopPropagation();
                worldRef.current?.setMobileLift(false);
              }}
              onTouchCancel={() => worldRef.current?.setMobileLift(false)}
              className="w-16 h-12 rounded-full bg-[#240e3d]/82 border border-pink-200/40 text-xs font-display text-pink-100 flex items-center justify-center touch-none"
            >
              <span>Lift</span>
            </button>
          </div>
        </>
      )}

      {/* UNIFIED COLLAPSIBLE BOTTOM CONTROL DOCK (Zero Center Viewport Occlusion) */}
      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center max-w-[94vw]">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="px-4 py-1 rounded-t-xl bg-[#160824]/85 border border-b-0 border-amber-200/30 text-[11px] sm:text-xs font-display tracking-wider text-pink-100 hover:text-amber-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          {dockOpen ? (
            <>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Hide Flight Controls</span>
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Flight Controls · Quality · Skip</span>
            </>
          )}
        </button>

        {dockOpen && (
          <div className="rounded-2xl bg-[#160824]/92 border border-amber-200/35 px-4 py-3 flex flex-wrap items-center justify-center gap-3 sm:gap-5 text-xs text-pink-100 shadow-2xl">
            {/* Graphics Quality Selector */}
            <div className="flex items-center gap-1.5">
              <span className="text-pink-200/75 mr-1">Graphics:</span>
              {(['high', 'balanced', 'performance'] as GraphicsQuality[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleQualityChange(q)}
                  className={`px-2.5 py-1 rounded-md capitalize cursor-pointer transition-colors whitespace-nowrap ${
                    quality === q
                      ? 'bg-amber-200 text-[#1d0a2e] font-semibold'
                      : 'bg-white/10 text-pink-100 hover:bg-white/20'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Look Sensitivity Slider */}
            <label className="flex items-center gap-2 whitespace-nowrap">
              <span className="text-pink-200/75">Look</span>
              <input
                type="range"
                min={0.4}
                max={2.2}
                step={0.1}
                value={sensitivity}
                onChange={(e) => handleSensitivityChange(parseFloat(e.target.value))}
                className="w-20 accent-amber-300 cursor-pointer"
              />
            </label>

            {/* Quick Controls Hint & Actions */}
            <span className="hidden md:inline text-pink-200/70 whitespace-nowrap">
              WASD: Steer · Shift: Boost · Space: Lift
            </span>

            <button
              type="button"
              onClick={() => worldRef.current?.recenterView()}
              className="px-3 py-1 rounded-md bg-white/10 hover:bg-white/20 text-pink-100 cursor-pointer whitespace-nowrap"
            >
              Center View
            </button>

            <button
              type="button"
              onClick={handleSkipFlight}
              className="px-3 py-1 rounded-md bg-pink-500/25 border border-pink-300/40 hover:bg-pink-500/40 text-pink-100 cursor-pointer whitespace-nowrap"
            >
              Skip to Letter
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
