import { useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Music, Volume2, VolumeX } from 'lucide-react';
import { MagicalBackdrop, type SceneMood } from './components/MagicalBackdrop';
import { Scene1Envelope } from './components/scenes/Scene1Envelope';
import { Scene2ArrowChallenge } from './components/scenes/Scene2ArrowChallenge';
import { Scene3MagicalGarden } from './components/scenes/Scene3MagicalGarden';
import { Scene4MiniGames } from './components/scenes/Scene4MiniGames';
import { Scene5MemoryMachine } from './components/scenes/Scene5MemoryMachine';
import { SceneUniverse } from './components/scenes/SceneUniverse';
import { SceneHeartMoments } from './components/scenes/SceneHeartMoments';
import { SceneChocolateBox } from './components/scenes/SceneChocolateBox';
import { Scene6Wishes } from './components/scenes/Scene6Wishes';
import { SceneVrindavanFlight } from './components/scenes/SceneVrindavanFlight';
import { Scene7FinalLetter } from './components/scenes/Scene7FinalLetter';
import { Scene8Celebration } from './components/scenes/Scene8Celebration';
import { birthdayConfig } from './config/birthdayConfig';
import { soundEngine } from './utils/soundEngine';

type SceneIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

const SCENE_MOODS: Record<SceneIndex, SceneMood> = {
  1: 'envelope',
  2: 'arrow',
  3: 'garden',
  4: 'minigames',
  5: 'memories',
  6: 'universe',
  7: 'memories',
  8: 'memories',
  9: 'wishes',
  10: 'wishes',
  11: 'letter',
  12: 'celebration',
};

function getInitialScene(): SceneIndex {
  if (typeof window === 'undefined') return 1;
  const raw = new URLSearchParams(window.location.search).get('scene');
  const parsed = raw ? Number.parseInt(raw, 10) : 1;
  if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 12) {
    return parsed as SceneIndex;
  }
  return 1;
}

export default function App() {
  const [scene, setScene] = useState<SceneIndex>(getInitialScene);
  const [replayKey, setReplayKey] = useState(0);
  const [muted, setMuted] = useState(false);
  const [audioStarted, setAudioStarted] = useState(false);
  const [flight3DActive, setFlight3DActive] = useState(false);
  const [chocolateBoxActive, setChocolateBoxActive] = useState(false);

  useEffect(() => {
    const unsub = soundEngine.subscribe((isMuted, isStarted) => {
      setMuted(isMuted);
      setAudioStarted(isStarted);
    });

    // Attempt gentle autoplay immediately; if browser blocks before gesture,
    // start smoothly on the very first tap, click, or keypress anywhere on the page.
    soundEngine.tryAutoplayOnLoad();

    const unlockOnFirstGesture = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-sound-toggle="true"]')) return;
      if (!soundEngine.isMuted()) {
        soundEngine.startExperienceAudio();
      }
      window.removeEventListener('pointerdown', unlockOnFirstGesture);
      window.removeEventListener('keydown', unlockOnFirstGesture);
    };

    window.addEventListener('pointerdown', unlockOnFirstGesture, { passive: true });
    window.addEventListener('keydown', unlockOnFirstGesture);

    return () => {
      unsub();
      window.removeEventListener('pointerdown', unlockOnFirstGesture);
      window.removeEventListener('keydown', unlockOnFirstGesture);
    };
  }, []);

  // Scroll smoothly to top on every scene change on mobile phones
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [scene]);

  const handleToggleSound = () => {
    if (!audioStarted && !muted) {
      soundEngine.startExperienceAudio();
      return;
    }
    soundEngine.toggleMute();
  };

  const handleReplay = () => {
    setFlight3DActive(false);
    setChocolateBoxActive(false);
    setReplayKey((k) => k + 1);
    setScene(1);
  };

  const useDarkSoundPill = flight3DActive || chocolateBoxActive;

  return (
    <main className="relative w-full min-h-[100dvh] overflow-x-hidden bg-[#12071e]">
      {/* Persistent Layered Magical Sky Canvas (pauses cleanly while full-screen 3D Flight or Chocolate Tabletop is active) */}
      {!flight3DActive && !chocolateBoxActive && <MagicalBackdrop mood={SCENE_MOODS[scene]} />}

      {/* Discreet Floating Soundtrack Control */}
      <div className="fixed top-4 right-4 sm:top-5 sm:right-5 z-50">
        <button
          type="button"
          data-sound-toggle="true"
          onClick={handleToggleSound}
          aria-label={
            muted
              ? `Unmute ${birthdayConfig.music.title} by ${birthdayConfig.music.artist}`
              : !audioStarted
                ? `Play ${birthdayConfig.music.title} by ${birthdayConfig.music.artist}`
                : `Mute ${birthdayConfig.music.title} by ${birthdayConfig.music.artist}`
          }
          title={`${birthdayConfig.music.title} — ${birthdayConfig.music.artist}`}
          className={`h-11 rounded-full flex items-center gap-2.5 px-3 sm:px-4 text-pink-100 hover:border-amber-200/60 hover:scale-[1.03] transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd48a] ${
            useDarkSoundPill
              ? 'bg-[#2a1420]/85 border border-amber-200/40 shadow-lg backdrop-blur-md'
              : 'magical-glass'
          }`}
        >
          <span className="hidden sm:flex flex-col items-end leading-tight text-right pr-0.5">
            <span className="font-display text-xs tracking-wide text-amber-100 whitespace-nowrap">
              {birthdayConfig.music.title}
            </span>
            <span className="font-display italic text-[11px] text-pink-200/75 whitespace-nowrap">
              {muted ? 'Muted' : audioStarted ? birthdayConfig.music.artist : `Tap to play · ${birthdayConfig.music.artist}`}
            </span>
          </span>
          {muted ? (
            <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : audioStarted ? (
            <Volume2 className="w-4 h-4 shrink-0 text-amber-200" aria-hidden="true" />
          ) : (
            <Music className="w-4 h-4 shrink-0 text-amber-200" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Seamless Full-Screen Story Experience */}
      <div key={replayKey} className="relative z-10 w-full min-h-[100dvh]">
        <AnimatePresence mode="wait">
          {scene === 1 && (
            <Scene1Envelope key="scene-1" onComplete={() => setScene(2)} />
          )}
          {scene === 2 && (
            <Scene2ArrowChallenge key="scene-2" onComplete={() => setScene(3)} />
          )}
          {scene === 3 && (
            <Scene3MagicalGarden key="scene-3" onComplete={() => setScene(4)} />
          )}
          {scene === 4 && (
            <Scene4MiniGames key="scene-4" onComplete={() => setScene(5)} />
          )}
          {scene === 5 && (
            <Scene5MemoryMachine key="scene-5" onComplete={() => setScene(6)} />
          )}
          {scene === 6 && (
            <SceneUniverse key="scene-universe" onComplete={() => setScene(7)} />
          )}
          {scene === 7 && (
            <SceneHeartMoments key="scene-heart-moments" onComplete={() => setScene(8)} />
          )}
          {scene === 8 && (
            <SceneChocolateBox
              key="scene-chocolate-box"
              onComplete={() => setScene(9)}
              onActiveChange={setChocolateBoxActive}
            />
          )}
          {scene === 9 && (
            <Scene6Wishes key="scene-6" onComplete={() => setScene(10)} />
          )}
          {scene === 10 && (
            <SceneVrindavanFlight
              key="scene-vrindavan-flight"
              onComplete={() => setScene(11)}
              onFlightActiveChange={setFlight3DActive}
            />
          )}
          {scene === 11 && (
            <Scene7FinalLetter key="scene-7" onComplete={() => setScene(12)} />
          )}
          {scene === 12 && (
            <Scene8Celebration key="scene-8" onReplay={handleReplay} />
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
