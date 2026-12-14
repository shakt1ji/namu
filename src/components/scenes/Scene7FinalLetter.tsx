import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { birthdayConfig } from '../../config/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';
import { KeepsakePhoto } from '../KeepsakePhoto';
import { InteractiveTiltCard } from '../InteractiveTiltCard';

interface Scene7FinalLetterProps {
  onComplete: () => void;
}

export function Scene7FinalLetter({ onComplete }: Scene7FinalLetterProps) {
  const [opened, setOpened] = useState(false);
  const [revealedChars, setRevealedChars] = useState(0);

  const lines = useMemo(() => {
    const l = birthdayConfig.personalLetter;
    return [l.salutation, ...l.paragraphs, `${l.closing}\n${l.signature}`];
  }, []);

  const totalChars = useMemo(
    () => lines.reduce((sum, line) => sum + line.length, 0),
    [lines]
  );

  const isTypingComplete = revealedChars >= totalChars;

  useEffect(() => {
    return () => {
      soundEngine.setLetterPianoMode(false);
    };
  }, []);

  useEffect(() => {
    if (!opened || isTypingComplete) return;
    const speed = Math.max(12, birthdayConfig.sceneSettings.letterTypingSpeedMs);
    const step = totalChars > 650 ? 2 : 1;
    const id = window.setInterval(() => {
      setRevealedChars((prev) => {
        if (prev + step >= totalChars) {
          window.clearInterval(id);
          return totalChars;
        }
        return prev + step;
      });
    }, speed);
    return () => window.clearInterval(id);
  }, [opened, isTypingComplete, totalChars]);

  const handleOpenLetter = () => {
    if (opened) return;
    soundEngine.playEnvelopeOpen();
    soundEngine.setLetterPianoMode(true);
    setOpened(true);
  };

  // Compute how much of each paragraph is currently revealed
  let remaining = revealedChars;
  const visibleLines = lines.map((line) => {
    if (remaining <= 0) return '';
    const slice = line.slice(0, remaining);
    remaining -= line.length;
    return slice;
  });

  return (
    <motion.section
      className="relative w-full min-h-[100dvh] flex flex-col items-center justify-center px-5 pt-14 pb-12 select-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.95 }}
    >
      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.div
            key="sealed-letter"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.06, transition: { duration: 0.35 } }}
            transition={{ duration: 0.65 }}
            className="flex flex-col items-center text-center max-w-xl"
          >
            <p className="font-display italic text-xl sm:text-3xl text-pink-100/90 text-glow-pink text-balance mb-10">
              {birthdayConfig.finalLetterTeaser}
            </p>

            <button
              type="button"
              onClick={handleOpenLetter}
              aria-label="Open the final letter"
              className="relative group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd48a] rounded-2xl"
            >
              <div
                className="absolute -inset-9 rounded-full animate-pulse-aura pointer-events-none"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255, 210, 150, 0.34) 0%, rgba(255, 130, 185, 0.16) 55%, transparent 74%)',
                }}
              />

              {/* Warm Ivory & Blush Sealed Envelope */}
              <div className="relative w-[280px] h-[186px] sm:w-[348px] sm:h-[228px] rounded-xl parchment-paper border border-amber-200/70 overflow-hidden transition-transform duration-300 group-hover:scale-105 animate-float-slow">
                <svg viewBox="0 0 348 228" className="w-full h-full">
                  <polygon points="0,0 174,126 348,0" fill="rgba(232, 182, 180, 0.42)" />
                  <path
                    d="M0,0 L174,126 L348,0"
                    fill="none"
                    stroke="rgba(180, 108, 122, 0.36)"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M0,228 L174,110 L348,228"
                    fill="none"
                    stroke="rgba(180, 108, 122, 0.28)"
                    strokeWidth="1.3"
                  />
                </svg>

                {/* Glowing Heart Seal */}
                <div
                  className="absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full flex items-center justify-center"
                  style={{
                    background:
                      'radial-gradient(circle at 35% 30%, #f8a77e 0%, #c83358 50%, #7d1532 100%)',
                    boxShadow:
                      '0 6px 18px rgba(45, 4, 20, 0.45), 0 0 24px rgba(255, 180, 140, 0.65)',
                  }}
                >
                  <svg viewBox="0 0 32 32" className="w-7 h-7 fill-amber-100">
                    <path d="M16 27.2l-1.4-1.3C8.4 20.3 4.5 16.8 4.5 12.2 4.5 8.6 7.3 5.8 10.9 5.8c2 0 4 1 5.1 2.5 1.1-1.5 3.1-2.5 5.1-2.5 3.6 0 6.4 2.8 6.4 6.4 0 4.6-3.9 8.1-10.1 13.7L16 27.2z" />
                  </svg>
                </div>
              </div>
            </button>

            <p className="mt-8 font-display italic text-sm sm:text-base text-pink-200/75">
              Tap the seal to read
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="open-letter"
            initial={{ opacity: 0, y: 26, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-4xl flex flex-col items-center"
          >
            <div className="w-full flex flex-col lg:flex-row items-center lg:items-start justify-center gap-6 lg:gap-8 px-1 py-2">
              {/* Handwritten Parchment Letter */}
              <article className="relative w-full max-w-2xl rounded-2xl parchment-paper border border-amber-200/75 px-6 sm:px-10 py-7 sm:py-9 text-rose-950">
                <div className="space-y-4">
                  <h2 className="font-hand text-3xl sm:text-4xl font-semibold text-rose-900 min-h-[2.4rem]">
                    {visibleLines[0]}
                  </h2>

                  {visibleLines.slice(1, -1).map((text, idx) =>
                    text ? (
                      <p
                        key={idx}
                        className="font-hand text-xl sm:text-2xl leading-relaxed text-rose-950/90"
                      >
                        {text}
                      </p>
                    ) : null
                  )}

                  {visibleLines[visibleLines.length - 1] && (
                    <p className="pt-2 font-hand text-2xl sm:text-3xl font-semibold text-rose-900 whitespace-pre-line">
                      {visibleLines[visibleLines.length - 1]}
                    </p>
                  )}
                </div>

                {!isTypingComplete && (
                  <div className="mt-5 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setRevealedChars(totalChars)}
                      className="px-3.5 py-1.5 rounded-full bg-rose-900/10 hover:bg-rose-900/18 border border-rose-900/25 text-xs font-display font-semibold tracking-wider text-rose-900 transition-colors cursor-pointer"
                    >
                      Reveal full letter
                    </button>
                  </div>
                )}
              </article>

              {/* Personal Keepsake Photograph with Finger 3D Tilt */}
              <motion.figure
                initial={{ opacity: 0, rotate: 4, y: 14 }}
                animate={{ opacity: 1, rotate: 2, y: 0 }}
                transition={{ delay: 0.2, duration: 0.65 }}
                className="shrink-0 w-[232px] sm:w-[258px] lg:sticky lg:top-20"
              >
                <InteractiveTiltCard
                  maxTilt={14}
                  className="w-full rounded-xl bg-[#fff8f4] p-3 pb-5 shadow-[0_20px_50px_rgba(8,2,18,0.65)]"
                >
                  <div className="w-full aspect-[4/5] rounded-md overflow-hidden bg-[#230e38]">
                    <KeepsakePhoto
                      photoUrl={birthdayConfig.personalLetter.photoUrl}
                      alt={birthdayConfig.personalLetter.photoCaption}
                      objectPositionClass={birthdayConfig.personalLetter.photoPositionClass}
                      variant="sunset"
                    />
                  </div>
                  <figcaption className="mt-3 text-center font-hand text-xl text-rose-900">
                    {birthdayConfig.personalLetter.photoCaption}
                  </figcaption>
                </InteractiveTiltCard>
              </motion.figure>
            </div>

            {/* Transition to Grand Finale */}
            <div className="mt-5 min-h-[52px] flex items-center justify-center">
              {isTypingComplete && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6 }}
                  onClick={() => {
                    soundEngine.setLetterPianoMode(false);
                    soundEngine.playSparkle();
                    onComplete();
                  }}
                  className="magical-btn text-base sm:text-lg px-8 py-3"
                >
                  <span>Light the Birthday Candles</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
