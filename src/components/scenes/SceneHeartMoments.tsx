import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Bookmark,
  Check,
  Heart,
  Lock,
  MailOpen,
  MessageCircleHeart,
  Sparkles,
} from 'lucide-react';
import { birthdayConfig, type OpenWhenNote } from '../../config/birthdayConfig';
import { soundEngine } from '../../utils/soundEngine';

interface SceneHeartMomentsProps {
  onComplete: () => void;
}

type HeartStage = 'heartbeat' | 'chats' | 'openwhen' | 'promises';

export function SceneHeartMoments({ onComplete }: SceneHeartMomentsProps) {
  const [stage, setStage] = useState<HeartStage>('heartbeat');

  // --- ACTIVITY 1: HOLD MY HEARTBEAT ---
  const [holdProgress, setHoldProgress] = useState(0); // 0..100
  const [isHolding, setIsHolding] = useState(false);
  const [heartbeatDone, setHeartbeatDone] = useState(false);
  const holdTimerRef = useRef<number | null>(null);
  const lastBeatAtRef = useRef(0);

  // --- ACTIVITY 2: SAVED CHATS I STILL RE-READ ---
  const [activeChatIdx, setActiveChatIdx] = useState(0);
  const [viewedChatIds, setViewedChatIds] = useState<string[]>([
    birthdayConfig.heartMoments.savedChats[0]?.id ?? 'chat-955',
  ]);

  // --- ACTIVITY 3: OPEN WHEN YOU NEED ME ---
  const [openedNoteIds, setOpenedNoteIds] = useState<string[]>([]);
  const [selectedNote, setSelectedNote] = useState<OpenWhenNote | null>(null);

  // --- ACTIVITY 4: SEAL OUR PROMISES ---
  const [sealedIds, setSealedIds] = useState<string[]>([]);

  const {
    heartbeatWhispers,
    heartbeatRevealTitle,
    heartbeatRevealMessage,
    savedChats,
    openWhenNotes,
    promises,
    promisesCompleteLine,
  } = birthdayConfig.heartMoments;

  // Drive smooth hold-to-fill heartbeat sync
  useEffect(() => {
    if (stage !== 'heartbeat' || heartbeatDone) return;

    if (isHolding) {
      holdTimerRef.current = window.setInterval(() => {
        const now = performance.now();
        if (now - lastBeatAtRef.current > 680) {
          lastBeatAtRef.current = now;
          soundEngine.playHeartbeat();
        }
        setHoldProgress((prev) => {
          const next = Math.min(100, prev + 2.4);
          if (next >= 100) {
            if (holdTimerRef.current !== null) {
              window.clearInterval(holdTimerRef.current);
              holdTimerRef.current = null;
            }
            setIsHolding(false);
            setHeartbeatDone(true);
            soundEngine.playHeartExplosion();
          }
          return next;
        });
      }, 55);
    } else {
      if (holdTimerRef.current !== null) {
        window.clearInterval(holdTimerRef.current);
        holdTimerRef.current = null;
      }
      if (holdProgress > 0 && holdProgress < 100) {
        holdTimerRef.current = window.setInterval(() => {
          setHoldProgress((prev) => {
            const next = Math.max(0, prev - 3.2);
            if (next <= 0 && holdTimerRef.current !== null) {
              window.clearInterval(holdTimerRef.current);
              holdTimerRef.current = null;
            }
            return next;
          });
        }, 55);
      }
    }

    return () => {
      if (holdTimerRef.current !== null) {
        window.clearInterval(holdTimerRef.current);
        holdTimerRef.current = null;
      }
    };
  }, [isHolding, stage, heartbeatDone]);

  const startHold = () => {
    if (heartbeatDone) return;
    soundEngine.startExperienceAudio();
    lastBeatAtRef.current = 0;
    setIsHolding(true);
  };

  const stopHold = () => {
    setIsHolding(false);
  };

  const handleQuickFeelHeartbeat = () => {
    if (heartbeatDone) return;
    soundEngine.startExperienceAudio();
    soundEngine.playHeartbeat();
    setHoldProgress(100);
    setHeartbeatDone(true);
    window.setTimeout(() => soundEngine.playSparkle(), 260);
  };

  const handleSelectChat = (idx: number) => {
    setActiveChatIdx(idx);
    const chat = savedChats[idx];
    if (chat) {
      setViewedChatIds((prev) => (prev.includes(chat.id) ? prev : [...prev, chat.id]));
    }
    soundEngine.playSparkle();
  };

  const handleOpenNote = (note: OpenWhenNote) => {
    soundEngine.playEnvelopeOpen();
    setSelectedNote(note);
    setOpenedNoteIds((prev) => (prev.includes(note.id) ? prev : [...prev, note.id]));
  };

  const handleSealPromise = (id: string, idx: number) => {
    if (sealedIds.includes(id)) return;
    const next = [...sealedIds, id];
    setSealedIds(next);
    soundEngine.playStarConnect(idx);
    if (next.length === promises.length) {
      window.setTimeout(() => soundEngine.playEnvelopeOpen(), 320);
    }
  };

  const stageNum =
    stage === 'heartbeat' ? 1 : stage === 'chats' ? 2 : stage === 'openwhen' ? 3 : 4;
  const whisperIdx = Math.min(
    heartbeatWhispers.length - 1,
    Math.floor((holdProgress / 100) * heartbeatWhispers.length)
  );
  const activeChat = savedChats[activeChatIdx] ?? savedChats[0];
  const allPromisesSealed = sealedIds.length === promises.length;
  const ringCircumference = 2 * Math.PI * 78;
  const ringOffset = ringCircumference * (1 - holdProgress / 100);

  return (
    <motion.section
      className="relative w-full min-h-[100dvh] flex flex-col items-center justify-between px-4 sm:px-6 pt-16 pb-10 select-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.75 }}
    >
      {/* Top Header */}
      <div className="relative z-10 text-center max-w-2xl">
        <p className="text-xs sm:text-sm tracking-[0.18em] text-amber-200/80 tabular-nums">
          Heart-to-Heart · {stageNum} of 4
        </p>

        <AnimatePresence mode="wait">
          {stage === 'heartbeat' && (
            <motion.div
              key="hm-head-beat"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              <h2 className="mt-1 font-hand text-4xl sm:text-5xl text-pink-100 text-glow-pink">
                {heartbeatDone ? heartbeatRevealTitle : 'Hold My Heartbeat 💓'}
              </h2>
              <p className="mt-1.5 font-display italic text-base sm:text-lg text-pink-200/85 text-balance">
                {heartbeatDone
                  ? 'Synced together, forever and always'
                  : heartbeatWhispers[whisperIdx]}
              </p>
            </motion.div>
          )}

          {stage === 'chats' && (
            <motion.div
              key="hm-head-chats"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              <h2 className="mt-1 font-hand text-4xl sm:text-5xl text-amber-100 text-glow-gold">
                Chats I Still Re-Read 💬❤️
              </h2>
              <p className="mt-1.5 font-display italic text-base sm:text-lg text-pink-200/85 tabular-nums">
                Real words from you that I saved and keep close · {viewedChatIds.length} / {savedChats.length} read
              </p>
            </motion.div>
          )}

          {stage === 'openwhen' && (
            <motion.div
              key="hm-head-notes"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              <h2 className="mt-1 font-hand text-4xl sm:text-5xl text-amber-100 text-glow-gold">
                Open When You Need Me 💌
              </h2>
              <p className="mt-1.5 font-display italic text-base sm:text-lg text-pink-200/85 tabular-nums">
                Little sealed notes for every moment · {openedNoteIds.length} / {openWhenNotes.length} opened
              </p>
            </motion.div>
          )}

          {stage === 'promises' && (
            <motion.div
              key="hm-head-promises"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
            >
              <h2 className="mt-1 font-hand text-4xl sm:text-5xl text-pink-100 text-glow-pink">
                Seal Our Promises 💍
              </h2>
              <p className="mt-1.5 font-display italic text-base sm:text-lg text-pink-200/85 tabular-nums">
                {allPromisesSealed
                  ? promisesCompleteLine
                  : `Tap each promise to lock it with a golden heart · ${sealedIds.length} / ${promises.length}`}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Activity Arena */}
      <div className="relative z-10 flex-1 w-full max-w-3xl flex items-center justify-center my-5">
        <AnimatePresence mode="wait">
          {/* STAGE 1: HOLD MY HEARTBEAT */}
          {stage === 'heartbeat' && (
            <motion.div
              key="hm-stage-beat"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="w-full flex flex-col items-center justify-center gap-6"
            >
              {!heartbeatDone ? (
                <>
                  <div className="relative flex items-center justify-center">
                    <motion.div
                      aria-hidden="true"
                      animate={
                        isHolding
                          ? { scale: [1, 1.32, 1.05], opacity: [0.45, 0.85, 0.45] }
                          : { scale: [1, 1.08, 1], opacity: [0.3, 0.55, 0.3] }
                      }
                      transition={{ duration: isHolding ? 0.68 : 2.2, repeat: Infinity, ease: 'easeInOut' }}
                      className="pointer-events-none absolute -inset-10 rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(255, 108, 178, 0.48) 0%, rgba(255, 212, 138, 0.18) 52%, transparent 74%)',
                      }}
                    />

                    <button
                      type="button"
                      onPointerDown={startHold}
                      onPointerUp={stopHold}
                      onPointerLeave={stopHold}
                      onPointerCancel={stopHold}
                      onKeyDown={(e) => {
                        if (e.key === ' ' || e.key === 'Enter') {
                          e.preventDefault();
                          startHold();
                        }
                      }}
                      onKeyUp={stopHold}
                      aria-label="Press and hold the glowing heart to feel my heartbeat"
                      className="relative w-48 h-48 sm:w-52 sm:h-52 rounded-full flex items-center justify-center cursor-pointer touch-none focus-visible:outline-2 focus-visible:outline-[#ffd48a]"
                    >
                      <svg viewBox="0 0 180 180" className="absolute inset-0 w-full h-full -rotate-90">
                        <circle
                          cx="90"
                          cy="90"
                          r="78"
                          fill="rgba(34, 12, 54, 0.65)"
                          stroke="rgba(255, 198, 228, 0.22)"
                          strokeWidth="5"
                        />
                        <circle
                          cx="90"
                          cy="90"
                          r="78"
                          fill="none"
                          stroke="url(#hm-ring-grad)"
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={ringCircumference}
                          strokeDashoffset={ringOffset}
                        />
                        <defs>
                          <linearGradient id="hm-ring-grad" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#ff77bc" />
                            <stop offset="100%" stopColor="#ffd48a" />
                          </linearGradient>
                        </defs>
                      </svg>

                      <motion.div
                        animate={
                          isHolding
                            ? { scale: [1, 1.18, 0.96, 1.14, 1] }
                            : { scale: [1, 1.05, 1] }
                        }
                        transition={{ duration: isHolding ? 0.68 : 1.8, repeat: Infinity }}
                        className="relative z-10 flex flex-col items-center justify-center"
                      >
                        <Heart className="w-16 h-16 sm:w-20 sm:h-20 text-pink-300 fill-pink-400/85 drop-shadow-[0_0_24px_rgba(255,115,185,0.8)]" />
                        <span className="mt-2 font-display text-xs sm:text-sm tracking-widest text-amber-100/90 tabular-nums">
                          {holdProgress > 0 ? `${Math.round(holdProgress)}%` : 'HOLD ME'}
                        </span>
                      </motion.div>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleQuickFeelHeartbeat}
                    className="magical-btn-subtle text-xs sm:text-sm px-5 py-2"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-200" aria-hidden="true" />
                    <span>Or tap once to feel it</span>
                  </button>
                </>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.92, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="max-w-xl w-full rounded-3xl magical-glass px-7 sm:px-9 py-7 sm:py-9 text-center"
                >
                  <div className="mx-auto mb-4 w-14 h-14 rounded-full bg-pink-500/20 border border-pink-300/45 flex items-center justify-center shadow-[0_0_28px_rgba(255,119,183,0.45)]">
                    <Heart className="w-7 h-7 text-pink-200 fill-pink-300" aria-hidden="true" />
                  </div>
                  <p className="font-display italic text-lg sm:text-2xl text-pink-50 leading-relaxed text-balance">
                    “{heartbeatRevealMessage}”
                  </p>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* STAGE 2: SAVED CHATS I STILL RE-READ */}
          {stage === 'chats' && activeChat && (
            <motion.div
              key="hm-stage-chats"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="w-full max-w-2xl flex flex-col items-center gap-4"
            >
              {/* Chat Selector Tabs */}
              <div
                className="flex flex-wrap items-center justify-center gap-2"
                role="tablist"
                aria-label="Saved chat memories"
              >
                {savedChats.map((chat, idx) => {
                  const isActive = idx === activeChatIdx;
                  const isViewed = viewedChatIds.includes(chat.id);
                  return (
                    <button
                      key={chat.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleSelectChat(idx)}
                      className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-display tracking-wide flex items-center gap-1.5 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd48a] ${
                        isActive
                          ? 'bg-gradient-to-r from-pink-500/85 to-amber-400/80 text-white border border-amber-200/75 shadow-[0_0_20px_rgba(255,130,190,0.45)]'
                          : 'magical-glass text-pink-100/90 hover:border-amber-200/50'
                      }`}
                    >
                      <span aria-hidden="true">{chat.emoji}</span>
                      <span>{chat.title}</span>
                      {isViewed && !isActive && (
                        <Check className="w-3 h-3 text-amber-200" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Authentic Saved Chat Keepsake Card */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeChat.id}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.24 }}
                  className="w-full rounded-3xl overflow-hidden border border-pink-200/30 bg-[#12071d]/92 shadow-[0_24px_65px_rgba(6,2,14,0.82)]"
                >
                  {/* Chat Top Bar */}
                  <div className="px-5 py-3.5 bg-gradient-to-r from-[#230e38] via-[#2c1244] to-[#230e38] border-b border-pink-200/20 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-full bg-pink-400/20 border border-pink-300/45 flex items-center justify-center text-pink-200">
                        <MessageCircleHeart className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-display font-semibold text-sm sm:text-base text-pink-50 leading-tight">
                          Namuu ❤️
                        </p>
                        <p className="font-display italic text-[11px] sm:text-xs text-amber-200/80">
                          {activeChat.tag}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-200/12 border border-amber-200/35 text-[11px] font-display text-amber-100">
                      <Bookmark className="w-3 h-3 fill-amber-200 text-amber-200" aria-hidden="true" />
                      <span>Saved Forever</span>
                    </span>
                  </div>

                  {/* Scrollable Saved Messages (Snapchat-style left accent & saved highlights) */}
                  <div className="px-4 sm:px-5 py-3.5 max-h-[300px] sm:max-h-[330px] overflow-y-auto space-y-1">
                    {activeChat.lines.map((line, i) => (
                      <div
                        key={i}
                        className={`pl-3 pr-3 py-1 rounded-r-lg border-l-2 font-sans text-[13.5px] sm:text-[15px] leading-snug select-text ${
                          line.saved
                            ? 'bg-pink-300/15 border-amber-300 text-white font-medium'
                            : 'border-pink-400/45 text-pink-100/88'
                        }`}
                      >
                        {line.text}
                      </div>
                    ))}
                  </div>

                  {/* Heartfelt Reaction Footnote */}
                  <div className="px-5 py-3.5 bg-gradient-to-r from-[#28103a] via-[#341447] to-[#28103a] border-t border-amber-200/25">
                    <p className="font-hand text-xl sm:text-2xl text-amber-100 leading-snug">
                      “{activeChat.reactionNote}”
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}

          {/* STAGE 3: OPEN WHEN YOU NEED ME */}
          {stage === 'openwhen' && (
            <motion.div
              key="hm-stage-notes"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="w-full flex flex-col items-center gap-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 w-full max-w-2xl">
                {openWhenNotes.map((note) => {
                  const isOpened = openedNoteIds.includes(note.id);
                  const isSelected = selectedNote?.id === note.id;
                  return (
                    <button
                      key={note.id}
                      type="button"
                      onClick={() => handleOpenNote(note)}
                      aria-label={`Open note: ${note.label}`}
                      className={`group rounded-2xl p-4 sm:p-5 text-left transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd48a] ${
                        isSelected
                          ? 'bg-gradient-to-br from-pink-500/30 via-purple-500/25 to-amber-400/20 border border-amber-200/75 shadow-[0_0_28px_rgba(255,212,138,0.28)] scale-[1.01]'
                          : 'magical-glass hover:border-amber-200/55 hover:scale-[1.01]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl sm:text-3xl leading-none" aria-hidden="true">
                            {note.emoji}
                          </span>
                          <div>
                            <h3 className="font-hand text-2xl sm:text-3xl text-amber-100 leading-tight">
                              {note.label}
                            </h3>
                            <p className="font-display italic text-xs sm:text-sm text-pink-200/75 mt-0.5">
                              {note.subtitle}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`mt-1 shrink-0 w-7 h-7 rounded-full flex items-center justify-center border ${
                            isOpened
                              ? 'bg-amber-200/20 border-amber-200/65 text-amber-200'
                              : 'bg-white/5 border-pink-200/25 text-pink-200/60'
                          }`}
                        >
                          {isOpened ? (
                            <MailOpen className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="w-full max-w-2xl min-h-[144px] flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {selectedNote ? (
                    <motion.article
                      key={selectedNote.id}
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.2 }}
                      className="w-full rounded-2xl parchment-paper border border-amber-200/80 px-6 sm:px-8 py-5 sm:py-6 text-rose-950 shadow-2xl"
                    >
                      <p className="font-hand text-2xl sm:text-3xl text-rose-900 font-semibold">
                        {selectedNote.emoji} {selectedNote.label}
                      </p>
                      <p className="mt-2 font-display text-base sm:text-lg leading-relaxed text-rose-950/90">
                        {selectedNote.message}
                      </p>
                    </motion.article>
                  ) : (
                    <motion.p
                      key="pick-note"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="font-display italic text-base text-pink-200/75 text-center"
                    >
                      Tap any sealed envelope above to unfold a message kept just for you ✨
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {/* STAGE 4: SEAL OUR PROMISES */}
          {stage === 'promises' && (
            <motion.div
              key="hm-stage-promises"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="w-full max-w-2xl flex flex-col gap-3"
            >
              {promises.map((promise, idx) => {
                const isSealed = sealedIds.includes(promise.id);
                return (
                  <button
                    key={promise.id}
                    type="button"
                    onClick={() => handleSealPromise(promise.id, idx)}
                    aria-pressed={isSealed}
                    aria-label={`Seal promise ${idx + 1}`}
                    className={`w-full rounded-2xl px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-4 text-left transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd48a] ${
                      isSealed
                        ? 'bg-gradient-to-r from-pink-500/25 via-rose-400/20 to-amber-300/20 border border-amber-200/75 shadow-[0_0_24px_rgba(255,212,138,0.22)]'
                        : 'magical-glass hover:border-pink-200/55 hover:scale-[1.01]'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="text-xl sm:text-2xl shrink-0" aria-hidden="true">
                        {promise.emoji}
                      </span>
                      <span className="font-display text-sm sm:text-lg text-pink-50/95 leading-snug">
                        {promise.text}
                      </span>
                    </div>

                    <span
                      className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 ${
                        isSealed
                          ? 'bg-amber-200 text-rose-950 shadow-[0_0_16px_#ffd48a] scale-105'
                          : 'bg-white/10 text-pink-200/75 border border-pink-200/30'
                      }`}
                    >
                      {isSealed ? (
                        <Check className="w-4 h-4 stroke-[2.6]" aria-hidden="true" />
                      ) : (
                        <Lock className="w-4 h-4" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Progression Action */}
      <div className="relative z-10 min-h-[54px] flex items-center justify-center gap-3 pb-2">
        {stage === 'heartbeat' && heartbeatDone && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => {
              soundEngine.playSparkle();
              setStage('chats');
            }}
            className="magical-btn text-base sm:text-lg px-8 py-3"
          >
            <span>Re-Read Our Saved Chats</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </motion.button>
        )}

        {stage === 'chats' && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => {
              soundEngine.playSparkle();
              setStage('openwhen');
            }}
            className="magical-btn text-base sm:text-lg px-8 py-3"
          >
            <span>Open Your Sealed Notes</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </motion.button>
        )}

        {stage === 'openwhen' && openedNoteIds.length >= 1 && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => {
              soundEngine.playSparkle();
              setStage('promises');
            }}
            className="magical-btn text-base sm:text-lg px-8 py-3"
          >
            <span>
              {openedNoteIds.length === openWhenNotes.length
                ? 'Seal My Promises to You'
                : 'Continue to Promises'}
            </span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </motion.button>
        )}

        {stage === 'promises' && allPromisesSealed && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => {
              soundEngine.playEnvelopeOpen();
              onComplete();
            }}
            className="magical-btn text-base sm:text-lg px-8 py-3"
          >
            <span>Open Your Chocolate Gift Box 🍫</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </motion.button>
        )}
      </div>
    </motion.section>
  );
}
