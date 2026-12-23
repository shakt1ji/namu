import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Gift,
  Hand,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import { birthdayConfig } from '../../config/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';
import {
  createInitialChocolateBoxState,
  finishPickupCard,
  finishPlaceActiveCard,
  getNextUnviewedIndex,
  getRemainingCount,
  openGiftBox,
  replayGiftBox,
  startPickupCard,
  startPlaceActiveCard,
  toggleCardFlip,
  type ChocolateBoxState,
} from '../../utils/chocolateBoxState';
import { ChocolateCardBack, ChocolateCardFront } from '../chocolate/ChocolateCardFace';
import { RealisticHandBack, RealisticHandThumb } from '../chocolate/RealisticHand';
import boxBedImg from '../../assets/images/chocolate_box_bed_1798018247925.jpg';
import tableBgImg from '../../assets/images/chocolate_table_bg_1798018263116.jpg';

interface SceneChocolateBoxProps {
  onComplete: () => void;
  onActiveChange?: (active: boolean) => void;
}

const FAIRY_DOTS = [
  { top: '24%', left: '22%', delay: '0s', size: 'w-4 h-4' },
  { top: '38%', left: '72%', delay: '0.7s', size: 'w-5 h-5' },
  { top: '62%', left: '28%', delay: '1.3s', size: 'w-4 h-4' },
  { top: '74%', left: '66%', delay: '0.4s', size: 'w-5 h-5' },
  { top: '48%', left: '46%', delay: '1.9s', size: 'w-4 h-4' },
  { top: '28%', left: '54%', delay: '1.1s', size: 'w-3.5 h-3.5' },
];

export function SceneChocolateBox({ onComplete, onActiveChange }: SceneChocolateBoxProps) {
  const { title, subtitle, boxTag, finaleLine, finaleSubline, cards } = birthdayConfig.chocolateBox;
  const [boxState, setBoxState] = useState<ChocolateBoxState>(() =>
    createInitialChocolateBoxState(cards.length)
  );
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const stageTimersRef = useRef<number[]>([]);
  const clearTimers = useCallback(() => {
    stageTimersRef.current.forEach((id) => window.clearTimeout(id));
    stageTimersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    stageTimersRef.current.push(id);
    return id;
  }, []);

  // Let App style the floating soundtrack pill with warm contrast on the light cream tabletop
  useEffect(() => {
    onActiveChange?.(true);
    return () => {
      onActiveChange?.(false);
      clearTimers();
    };
  }, [onActiveChange, clearTimers]);

  const remaining = getRemainingCount(boxState);
  const nextIndex = getNextUnviewedIndex(boxState);
  const activeCard = boxState.activeCardIndex !== null ? cards[boxState.activeCardIndex] : null;
  const lastViewedCard =
    boxState.viewedIndices.length > 0
      ? cards[boxState.viewedIndices[boxState.viewedIndices.length - 1]]
      : null;

  const handleOpenBox = useCallback(
    (autoStart = false) => {
      if (boxState.boxPhase !== 'closed') return;
      soundEngine.startExperienceAudio();
      soundEngine.playBoxOpen();
      setBoxState((prev) => ({
        ...openGiftBox(prev),
        autoPlay: autoStart,
      }));
    },
    [boxState.boxPhase]
  );

  const handlePickUpCard = useCallback(
    (index: number) => {
      if (index < 0 || index >= cards.length) return;
      if (boxState.handPhase === 'reaching' || boxState.handPhase === 'placing') return;

      clearTimers();
      soundEngine.startExperienceAudio();
      soundEngine.playCardPickup();
      setTilt({ rotateX: 0, rotateY: 0 });
      setBoxState((prev) => startPickupCard(prev, index));

      schedule(() => {
        setBoxState((prev) => finishPickupCard(prev));
      }, 420);
    },
    [cards.length, boxState.handPhase, clearTimers, schedule]
  );

  const handleFlip = useCallback(() => {
    if (boxState.handPhase !== 'holding' || boxState.activeCardIndex === null) return;
    soundEngine.playCardFlip();
    setBoxState((prev) => toggleCardFlip(prev));
  }, [boxState.handPhase, boxState.activeCardIndex]);

  const handlePlaceAndNext = useCallback(
    (pickNextAfter = true) => {
      if (boxState.activeCardIndex === null || boxState.handPhase === 'placing') return;
      clearTimers();
      soundEngine.playCardPlace();
      setTilt({ rotateX: 0, rotateY: 0 });
      setBoxState((prev) => startPlaceActiveCard(prev));

      schedule(() => {
        setBoxState((prev) => {
          const placed = finishPlaceActiveCard(prev);
          if (pickNextAfter && placed.boxPhase === 'open') {
            const upcoming = getNextUnviewedIndex(placed);
            if (upcoming !== null && prev.autoPlay) {
              return placed;
            }
          }
          return placed;
        });
      }, 420);
    },
    [boxState.activeCardIndex, boxState.handPhase, clearTimers, schedule]
  );

  const handleReplay = useCallback(() => {
    clearTimers();
    soundEngine.playSparkle();
    setTilt({ rotateX: 0, rotateY: 0 });
    setBoxState(replayGiftBox(cards.length));
  }, [cards.length, clearTimers]);

  const toggleAutoPlay = useCallback(() => {
    soundEngine.startExperienceAudio();
    setBoxState((prev) => {
      const nextAuto = !prev.autoPlay;
      if (nextAuto && prev.boxPhase === 'closed') {
        soundEngine.playBoxOpen();
        return { ...openGiftBox(prev), autoPlay: true };
      }
      if (nextAuto && prev.boxPhase === 'finale') {
        const fresh = replayGiftBox(cards.length);
        soundEngine.playBoxOpen();
        return { ...openGiftBox(fresh), autoPlay: true };
      }
      return { ...prev, autoPlay: nextAuto };
    });
  }, [cards.length]);

  // Automatic real-life video-like choreography:
  // open box -> hand picks up card -> hold front -> flip to read back -> set aside -> next card!
  useEffect(() => {
    if (!boxState.autoPlay) return;
    clearTimers();

    if (boxState.boxPhase === 'open' && boxState.handPhase === 'idle') {
      const upcoming = getNextUnviewedIndex(boxState);
      if (upcoming !== null) {
        schedule(() => {
          soundEngine.playCardPickup();
          setBoxState((prev) => startPickupCard(prev, upcoming));
          schedule(() => {
            setBoxState((prev) => finishPickupCard(prev));
          }, 420);
        }, 620);
      }
    } else if (boxState.handPhase === 'holding' && !boxState.isFlipped) {
      schedule(() => {
        soundEngine.playCardFlip();
        setBoxState((prev) => toggleCardFlip(prev));
      }, 2100);
    } else if (boxState.handPhase === 'holding' && boxState.isFlipped) {
      schedule(() => {
        soundEngine.playCardPlace();
        setBoxState((prev) => startPlaceActiveCard(prev));
        schedule(() => {
          setBoxState((prev) => finishPlaceActiveCard(prev));
        }, 440);
      }, 2400);
    }

    return clearTimers;
  }, [boxState.autoPlay, boxState.boxPhase, boxState.handPhase, boxState.isFlipped, boxState.viewedIndices.length, clearTimers, schedule]);

  // Subtle realistic 3D wrist tilt when hovering/moving finger over the held card
  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (boxState.handPhase !== 'holding') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: -py * 14,
      rotateY: px * 16,
    });
  };

  const resetTilt = () => setTilt({ rotateX: 0, rotateY: 0 });

  const stackCards = cards
    .map((card, idx) => ({ card, idx }))
    .filter(({ idx }) => !boxState.viewedIndices.includes(idx) && idx !== boxState.activeCardIndex);

  return (
    <motion.section
      className="relative w-full min-h-[100dvh] flex flex-col items-center justify-between px-4 sm:px-6 pt-12 sm:pt-14 pb-5 overflow-hidden text-stone-900"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
    >
      {/* Photorealistic Cozy Unboxing Tabletop Background */}
      <img
        src={tableBgImg}
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 w-full h-full object-cover"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(255,250,242,0.12)_0%,rgba(62,38,34,0.2)_100%)]"
      />

      {/* Top Header (fades gently when camera focuses up close on a held card) */}
      <div
        className={`relative z-20 text-center max-w-2xl mt-2 transition-opacity duration-250 ${
          activeCard ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <p className="inline-block rounded-full bg-[#fffaf2]/80 px-3.5 py-0.5 text-[11px] sm:text-xs tracking-[0.18em] uppercase text-rose-900/85 font-semibold tabular-nums shadow-sm">
          {boxState.boxPhase === 'closed'
            ? 'Handmade Surprise Gift Box'
            : boxState.boxPhase === 'finale'
              ? `All ${cards.length} Cards Opened ❤️`
              : `${boxState.viewedIndices.length} of ${cards.length} Viewed · ${remaining} Left In Box`}
        </p>
        <h2 className="mt-1 font-hand text-4xl sm:text-[46px] text-rose-950 font-bold leading-[1.08] drop-shadow-[0_1px_0_rgba(255,255,255,0.65)]">
          {title}
        </h2>
        <p className="mt-0.5 font-display italic text-[15px] sm:text-[17px] text-stone-700">
          {boxState.boxPhase === 'closed'
            ? subtitle
            : boxState.handPhase === 'holding'
              ? 'Move gently to tilt · Tap card to flip & read my note'
              : boxState.boxPhase === 'finale'
                ? finaleSubline
                : 'Tap the top card inside the box — watch my hand lift it up for you'}
        </p>
      </div>

      {/* Center Unboxing Table Arena */}
      <div className="relative z-10 flex-1 w-full max-w-5xl flex items-center justify-center my-2 sm:my-3 min-h-[330px] sm:min-h-[380px]">
        {/* Side Seen Stack (desktop only — keeps mobile layout ultra clean) */}
        <AnimatePresence>
          {boxState.boxPhase !== 'closed' && lastViewedCard && (
            <motion.div
              key="seen-stack"
              initial={{ opacity: 0, x: -30, rotate: -10 }}
              animate={{ opacity: 1, x: 0, rotate: -6 }}
              exit={{ opacity: 0, x: -20 }}
              className="hidden lg:flex flex-col items-center absolute left-2 top-1/2 -translate-y-1/2 z-10"
            >
              <button
                type="button"
                onClick={() => handlePickUpCard(boxState.viewedIndices[boxState.viewedIndices.length - 1])}
                aria-label="Pick up last viewed card again"
                className="relative w-32 aspect-[3/4] cursor-pointer hover:-translate-y-1 transition-transform focus-visible:outline-2 focus-visible:outline-rose-500 rounded-md"
              >
                {boxState.viewedIndices.length > 1 && (
                  <div className="absolute inset-0 rounded-[6px] bg-white shadow-md -rotate-6 translate-x-1 translate-y-1 opacity-80" />
                )}
                <ChocolateCardFront card={lastViewedCard} compact />
              </button>
              <span className="mt-2 font-hand text-lg text-rose-900/80 font-semibold">
                Seen ({boxState.viewedIndices.length})
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* THE 3D CRAFT GIFT BOX (Centered on Table) */}
        <div
          className={`relative flex items-center justify-center transition-all duration-500 [perspective:1500px] ${
            boxState.handPhase === 'holding' || boxState.handPhase === 'reaching'
              ? 'scale-[0.84] sm:scale-[0.9] opacity-90'
              : 'scale-100 opacity-100'
          }`}
        >
          {/* Open / Base Craft Box Container */}
          <div className="relative w-[294px] sm:w-[348px] aspect-[4/3.1] rounded-[10px] shadow-[0_28px_62px_rgba(44,24,18,0.42),0_10px_22px_rgba(44,24,18,0.22)]">
            {/* Polka-dot handmade craft box rim (just like Short #1!) */}
            <div
              aria-hidden="true"
              className="absolute -inset-[8px] rounded-[12px] bg-[#261f1d] bg-[radial-gradient(#fff8ef_1.9px,transparent_2px)] bg-[length:8px_8px] shadow-md"
            />

            {/* Box Interior: Photorealistic Crinkle Paper + Glowing Fairy Lights */}
            <div className="relative w-full h-full rounded-[6px] overflow-hidden bg-[#a68352]">
              <img
                src={boxBedImg}
                alt="Golden shredded paper filler glowing with warm fairy lights inside the gift box"
                className="w-full h-full object-cover scale-[1.06]"
              />

              {/* Live Twinkling Warm LED Fairy Light Halos */}
              {boxState.boxPhase !== 'closed' &&
                FAIRY_DOTS.map((dot, idx) => (
                  <span
                    key={idx}
                    aria-hidden="true"
                    className={`pointer-events-none absolute ${dot.size} rounded-full bg-amber-200/80 blur-[6px] animate-pulse-aura`}
                    style={{
                      top: dot.top,
                      left: dot.left,
                      animationDelay: dot.delay,
                    }}
                  />
                ))}

              {/* Stack of Unopened Handmade Chocolate Cards Inside the Box */}
              {boxState.boxPhase === 'open' && stackCards.length > 0 && (
                <div className="absolute inset-0 flex items-center justify-center p-5">
                  {stackCards
                    .slice(0, 4)
                    .reverse()
                    .map(({ card, idx }, stackLayer, arr) => {
                      const isTop = stackLayer === arr.length - 1;
                      const depth = arr.length - 1 - stackLayer;
                      return (
                        <motion.button
                          key={card.id}
                          type="button"
                          disabled={!isTop || boxState.handPhase !== 'idle'}
                          onClick={() => isTop && handlePickUpCard(idx)}
                          aria-label={
                            isTop
                              ? `Pick up card ${idx + 1}: ${card.topText} ${card.chocolateName}`
                              : undefined
                          }
                          initial={false}
                          animate={{
                            rotate: card.tiltDeg + depth * 1.4,
                            y: depth * 3,
                            x: depth * 2,
                            scale: isTop ? 1 : 0.96 - depth * 0.02,
                          }}
                          whileHover={isTop && boxState.handPhase === 'idle' ? { y: -6, scale: 1.03 } : undefined}
                          className={`absolute w-[168px] sm:w-[202px] aspect-[3/3.65] rounded-[6px] focus-visible:outline-2 focus-visible:outline-rose-500 ${
                            isTop ? 'cursor-pointer z-20' : 'pointer-events-none z-10 opacity-95'
                          }`}
                        >
                          <ChocolateCardFront card={card} compact />
                          {isTop && boxState.handPhase === 'idle' && (
                            <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-rose-900/90 text-amber-50 px-2.5 py-0.5 text-[10px] font-sans font-semibold tracking-wide shadow-md whitespace-nowrap">
                              <Hand className="w-3 h-3" aria-hidden="true" />
                              Tap to pick up
                            </span>
                          )}
                        </motion.button>
                      );
                    })}
                </div>
              )}

              {/* Finale Glow Message Inside Empty Fairy-Lit Box */}
              <AnimatePresence>
                {boxState.boxPhase === 'finale' && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6 }}
                    className="absolute inset-0 bg-amber-950/28 backdrop-blur-[1px] flex items-center justify-center p-5"
                  >
                    <div className="rounded-xl bg-[#fffaf0]/94 border border-amber-200 px-5 py-4 text-center shadow-2xl max-w-[280px]">
                      <Sparkles className="w-5 h-5 text-amber-500 mx-auto mb-1.5" aria-hidden="true" />
                      <p className="font-hand text-2xl text-rose-900 font-bold leading-snug">
                        {finaleLine}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* HINGED 3D CRAFT BOX LID (with pink heart sticker inside flap like Short #1!) */}
            <motion.button
              type="button"
              disabled={boxState.boxPhase !== 'closed'}
              onClick={() => handleOpenBox(false)}
              aria-label="Open chocolate greeting card gift box"
              initial={false}
              animate={
                boxState.boxPhase === 'closed'
                  ? { rotateY: 0, x: 0 }
                  : { rotateY: -176, x: -16 }
              }
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
              className={`absolute -inset-[8px] rounded-[12px] z-30 focus-visible:outline-2 focus-visible:outline-rose-500 ${
                boxState.boxPhase === 'closed' ? 'cursor-pointer' : 'pointer-events-none'
              }`}
            >
              {/* Front Outer Lid with Polka-Dot Frame */}
              <div
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'translateZ(1px)',
                }}
                className="absolute inset-0 rounded-[12px] p-[8px] bg-[#261f1d] bg-[radial-gradient(#fff8ef_1.9px,transparent_2px)] bg-[length:8px_8px] shadow-2xl"
              >
                <div className="relative w-full h-full rounded-[6px] bg-[#c79d6c] bg-[radial-gradient(circle_at_30%_25%,rgba(255,244,225,0.34),transparent_60%),repeating-linear-gradient(45deg,rgba(120,76,42,0.06)_0,rgba(120,76,42,0.06)_2px,transparent_2px,transparent_8px)] flex flex-col items-center justify-center overflow-hidden">
                {/* Cross Satin Blush Ribbon */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 bg-gradient-to-r from-rose-300 via-pink-200 to-rose-300 shadow-sm border-x border-rose-400/35"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-10 bg-gradient-to-b from-rose-300 via-pink-200 to-rose-300 shadow-sm border-y border-rose-400/35"
                />

                {/* Handmade Tag & Gift Bow Center */}
                <div className="relative z-10 flex flex-col items-center">
                  <span className="w-16 h-16 rounded-full bg-gradient-to-br from-rose-400 to-rose-600 border-2 border-rose-100/90 shadow-lg flex items-center justify-center text-white">
                    <Gift className="w-7 h-7" aria-hidden="true" />
                  </span>
                  <div className="mt-3 rounded-md bg-[#fff8ee] border border-amber-800/25 px-4 py-1.5 shadow-md -rotate-2">
                    <p className="font-hand text-2xl sm:text-3xl font-bold text-rose-900 leading-none">
                      {boxTag}
                    </p>
                  </div>
                  <p className="mt-2.5 text-[11px] font-sans uppercase tracking-[0.2em] font-semibold text-[#3f2314] bg-white/75 px-3 py-0.5 rounded-full">
                    Tap ribbon to open
                  </p>
                </div>
                </div>
              </div>

              {/* Inner Lid Backside — Exact Round Black & Pink Heart Sticker from Short #1 */}
              <div
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg) translateZ(1px)',
                }}
                className="absolute inset-0 rounded-[12px] p-[8px] bg-[#261f1d] bg-[radial-gradient(#fff8ef_1.9px,transparent_2px)] bg-[length:8px_8px] shadow-inner"
              >
                <div className="w-full h-full rounded-[6px] bg-[#be9565] flex flex-col items-center justify-center gap-3">
                  <div className="w-20 h-20 rounded-full bg-neutral-900 ring-2 ring-white/85 flex items-center justify-center shadow-lg">
                    <span className="text-3xl text-pink-300 leading-none" aria-hidden="true">
                      ♥
                    </span>
                  </div>
                  <span className="font-hand text-2xl text-[#3f2314] font-semibold">
                    Made with love for Namuu
                  </span>
                </div>
              </div>
            </motion.button>
          </div>
        </div>

        {/* REALISTIC HAND PICKING UP & HOLDING THE ACTIVE CARD IN FRONT OF CAMERA */}
        <AnimatePresence>
          {activeCard && (
            <motion.div
              key={activeCard.id}
              className="fixed inset-0 z-40 flex flex-col items-center justify-center px-4 pt-6 pb-20 pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* Soft warm focus dim so the held chocolate card pops like real camera DOF */}
              <div className="pointer-events-auto absolute inset-0 bg-[#231210]/58" />

              {/* Animated Hand + 3D Flippable Card Rig */}
              <motion.div
                className="pointer-events-auto relative [perspective:1400px]"
                initial={{ y: 120, scale: 0.56, rotate: -10, opacity: 0.7 }}
                animate={
                  boxState.handPhase === 'placing'
                    ? { x: -320, y: 110, scale: 0.45, rotate: -22, opacity: 0 }
                    : boxState.handPhase === 'reaching'
                      ? { y: 38, scale: 0.84, rotate: -4, opacity: 1 }
                      : { x: 0, y: 4, scale: 1, rotate: activeCard.tiltDeg * 0.45, opacity: 1 }
                }
                transition={{ duration: 0.46, ease: [0.16, 1, 0.3, 1] }}
              >
                {/* Curled fingers peeking behind left edge of the cardstock */}
                <motion.div
                  animate={
                    boxState.handPhase === 'holding'
                      ? { y: [0, -3, 0] }
                      : { y: 0 }
                  }
                  transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative w-[262px] sm:w-[304px] aspect-[3/3.8]"
                  onPointerMove={handleCardPointerMove}
                  onPointerLeave={resetTilt}
                >
                  <RealisticHandBack className="absolute -left-[104px] sm:-left-[114px] -bottom-[110px] sm:-bottom-[120px] w-[186px] sm:w-[208px] z-0 opacity-95 [mask-image:linear-gradient(to_bottom,black_62%,transparent_100%)]" />

                  {/* 3D Flip + Mouse Tilt Wrapper */}
                  <motion.div
                    onClick={handleFlip}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleFlip();
                      }
                    }}
                    aria-label={
                      boxState.isFlipped
                        ? `Flip ${activeCard.chocolateName} card back to front`
                        : `Flip ${activeCard.chocolateName} card to read handwritten message on back`
                    }
                    animate={{
                      rotateY: (boxState.isFlipped ? 180 : 0) + tilt.rotateY,
                      rotateX: tilt.rotateX,
                    }}
                    transition={{
                      rotateY: { duration: 0.56, ease: [0.22, 1, 0.36, 1] },
                      rotateX: { duration: 0.18 },
                    }}
                    style={{ transformStyle: 'preserve-3d' }}
                    className="relative w-full h-full z-10 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-200 rounded-[6px]"
                  >
                    {/* FRONT FACE */}
                    <div
                      style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                      className="absolute inset-0"
                    >
                      <ChocolateCardFront
                        card={activeCard}
                        showGlossSweep={boxState.handPhase === 'holding' && !boxState.isFlipped}
                        index={boxState.activeCardIndex ?? 0}
                        total={cards.length}
                      />
                    </div>

                    {/* BACK FACE */}
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: 'rotateY(180deg)',
                      }}
                      className="absolute inset-0"
                    >
                      <ChocolateCardBack
                        card={activeCard}
                        index={boxState.activeCardIndex ?? 0}
                        total={cards.length}
                      />
                    </div>
                  </motion.div>

                  {/* Foreground Gripping Thumb (tucks cleanly behind card when reading back note!) */}
                  <motion.div
                    animate={{ opacity: boxState.isFlipped ? 0 : 1, x: boxState.isFlipped ? -18 : 0 }}
                    transition={{ duration: 0.22 }}
                    className="pointer-events-none absolute -left-[58px] sm:-left-[66px] bottom-[8px] sm:bottom-[14px] w-[108px] sm:w-[122px] z-30"
                  >
                    <RealisticHandThumb />
                  </motion.div>
                </motion.div>

                {/* Inline Action Bar Beneath Held Card */}
                {boxState.handPhase === 'holding' && (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative z-40 mt-4 flex flex-wrap items-center justify-center gap-2.5"
                  >
                    <button
                      type="button"
                      onClick={handleFlip}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/94 text-rose-950 border border-rose-200 px-4 py-2 text-xs sm:text-sm font-sans font-semibold shadow-lg hover:bg-rose-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
                    >
                      <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{boxState.isFlipped ? 'See Front' : 'Flip & Read Back'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handlePlaceAndNext(true)}
                      className="magical-btn text-xs sm:text-sm px-5 py-2"
                    >
                      <span>{remaining <= 1 && !boxState.viewedIndices.includes(boxState.activeCardIndex ?? -1) ? 'Put Aside & See Lights' : 'Put Aside & Next'}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </motion.div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Controls + Card Re-Pick Strip */}
      <div className="relative z-20 w-full max-w-3xl flex flex-col items-center gap-3">
        {/* Quick Re-Pick Thumbnail Strip Once Box Is Opened */}
        {boxState.boxPhase !== 'closed' && (
          <div className="flex items-center justify-center gap-1.5 flex-wrap" aria-label="Chocolate card checklist">
            {cards.map((card, idx) => {
              const seen = boxState.viewedIndices.includes(idx);
              const current = boxState.activeCardIndex === idx;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handlePickUpCard(idx)}
                  aria-label={`Pick up ${card.chocolateName} card`}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-sans font-semibold transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-rose-500 ${
                    current
                      ? 'bg-rose-600 text-white shadow-md scale-105'
                      : seen
                        ? 'bg-white/88 text-rose-900 border border-rose-300/80 hover:bg-white'
                        : 'bg-[#fff7ec]/72 text-stone-700 border border-stone-400/35 hover:bg-white'
                  }`}
                >
                  {seen ? '✓ ' : ''}
                  {card.chocolateName}
                </button>
              );
            })}
          </div>
        )}

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {boxState.boxPhase === 'closed' && (
            <>
              <button
                type="button"
                onClick={() => handleOpenBox(false)}
                className="magical-btn text-base sm:text-lg px-7 py-2.5"
              >
                <Gift className="w-4 h-4" aria-hidden="true" />
                <span>Open Gift Box</span>
              </button>
              <button
                type="button"
                onClick={() => handleOpenBox(true)}
                className="inline-flex items-center gap-2 rounded-full bg-white/88 text-rose-950 border border-rose-300/80 px-5 py-2.5 text-sm font-sans font-semibold shadow-md hover:bg-white cursor-pointer"
              >
                <Play className="w-4 h-4 fill-rose-600 text-rose-600" aria-hidden="true" />
                <span>Watch Auto-Unboxing</span>
              </button>
            </>
          )}

          {boxState.boxPhase === 'open' && (
            <>
              {nextIndex !== null && boxState.handPhase === 'idle' && (
                <button
                  type="button"
                  onClick={() => handlePickUpCard(nextIndex)}
                  className="magical-btn text-sm sm:text-base px-6 py-2.5"
                >
                  <Hand className="w-4 h-4" aria-hidden="true" />
                  <span>Pick Up Next Card ({nextIndex + 1}/{cards.length})</span>
                </button>
              )}

              <button
                type="button"
                onClick={toggleAutoPlay}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/88 text-rose-950 border border-rose-300/80 px-4 py-2 text-xs sm:text-sm font-sans font-semibold shadow-md hover:bg-white cursor-pointer"
              >
                {boxState.autoPlay ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
                    <span>Pause Auto</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-rose-600 text-rose-600" aria-hidden="true" />
                    <span>Auto-Pick One by One</span>
                  </>
                )}
              </button>
            </>
          )}

          {boxState.boxPhase === 'finale' && (
            <>
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/90 text-rose-950 border border-rose-300 px-5 py-2.5 text-sm font-sans font-semibold shadow-md hover:bg-white cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Replay Box</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playEnvelopeOpen();
                  onComplete();
                }}
                className="magical-btn text-base sm:text-lg px-7 py-2.5"
              >
                <span>Release 21 Birthday Wishes</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>
    </motion.section>
  );
}
