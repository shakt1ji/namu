import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { birthdayConfig } from '../../config/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';
import { InteractiveTiltCard } from '../InteractiveTiltCard';

interface SceneUniverseProps {
  onComplete: () => void;
}

export function SceneUniverse({ onComplete }: SceneUniverseProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const { equationLeft, equationRight, subtitle, caption, imageUrl } =
    birthdayConfig.universeCard;

  return (
    <motion.section
      className="relative w-full min-h-[100dvh] flex flex-col items-center justify-between px-5 pt-14 pb-10 select-none"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Radiant Cosmic Equation Header */}
      <div className="relative z-10 text-center max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85 }}
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-4"
        >
          <span className="font-hand text-4xl sm:text-6xl text-pink-200 text-glow-pink">
            {equationLeft}
          </span>
          <span className="font-display italic text-3xl sm:text-5xl text-amber-200 text-glow-gold">
            =
          </span>
          <span className="font-hand text-4xl sm:text-6xl text-amber-100 text-glow-gold">
            {equationRight}
          </span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.8 }}
          className="mt-3 font-display italic text-base sm:text-xl text-pink-100/90 text-balance"
        >
          {subtitle}
        </motion.p>
      </div>

      {/* Interactive 3D Finger-Tilt Cosmic Universe Card */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.25, duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-lg my-6 flex flex-col items-center"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-8 rounded-full animate-pulse-aura"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 140, 205, 0.3) 0%, rgba(255, 212, 138, 0.14) 48%, transparent 72%)',
          }}
        />

        <InteractiveTiltCard
          maxTilt={15}
          className="w-full max-w-[440px] rounded-2xl overflow-hidden magical-glass p-2.5 sm:p-3 shadow-[0_28px_70px_rgba(6,2,16,0.82),0_0_45px_rgba(255,155,210,0.28)]"
        >
          <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#120726]">
            {!imgFailed ? (
              <img
                src={imageUrl}
                alt={`${equationLeft} equals ${equationRight}`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#1b0b38] via-[#4a1c63] to-[#230c3d] flex items-center justify-center p-6 text-center">
                <p className="font-hand text-3xl text-amber-100 text-glow-gold">
                  {equationLeft} = {equationRight}
                </p>
              </div>
            )}

            {/* Measured bottom gradient scrim for legible cosmic caption */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0d051a]/85 via-[#0d051a]/40 to-transparent"
            />

            <div className="pointer-events-none absolute inset-x-0 bottom-3.5 px-4 text-center">
              <p className="font-hand text-2xl sm:text-3xl text-white text-glow-pink">
                {birthdayConfig.sisterName}, You Are My Whole Universe
              </p>
            </div>
          </div>
        </InteractiveTiltCard>

        <p className="mt-4 font-display italic text-sm text-pink-200/75 text-center">
          {caption}
        </p>
      </motion.div>

      {/* Continue to 21 Wishes */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 0.65 }}
        className="relative z-10 pb-2"
      >
        <button
          type="button"
          onClick={() => {
            soundEngine.playEnvelopeOpen();
            onComplete();
          }}
          className="magical-btn text-base sm:text-lg px-8 py-3"
        >
          <span>Heart-to-Heart Moments</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </motion.div>
    </motion.section>
  );
}
