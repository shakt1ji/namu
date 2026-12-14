import { useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { MagicalBackdrop, type SceneMood } from './components/MagicalBackdrop';
import { Scene1Envelope } from './components/scenes/Scene1Envelope';
import { Scene2ArrowChallenge } from './components/scenes/Scene2ArrowChallenge';
import { Scene3MagicalGarden } from './components/scenes/Scene3MagicalGarden';
import { Scene4MiniGames } from './components/scenes/Scene4MiniGames';
import { Scene5MemoryMachine } from './components/scenes/Scene5MemoryMachine';
import { SceneUniverse } from './components/scenes/SceneUniverse';
import { Scene6Wishes } from './components/scenes/Scene6Wishes';
import { SceneVrindavanFlight } from './components/scenes/SceneVrindavanFlight';
import { Scene7FinalLetter } from './components/scenes/Scene7FinalLetter';
import { Scene8Celebration } from './components/scenes/Scene8Celebration';
import { soundEngine } from './utils/soundEngine';

type SceneIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

const SCENE_MOODS: Record<SceneIndex, SceneMood> = {
  1: 'envelope',
  2: 'arrow',
  3: 'garden',
  4: 'minigames',
  5: 'memories',
  6: 'universe',
  7: 'wishes',
  8: 'wishes',
  9: 'letter',
  10: 'celebration',
};

export default function App() {
  const [scene, setScene] = useState<SceneIndex>(1);
  const [replayKey, setReplayKey] = useState(0);
  const [muted, setMuted] = useState(false);
  const [flight3DActive, setFlight3DActive] = useState(false);

  useEffect(() => {
    return soundEngine.subscribe((isMuted) => {
      setMuted(isMuted);
    });
  }, []);

  // Scroll smoothly to top on every scene change on mobile phones
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [scene]);

  const handleToggleSound = () => {
    soundEngine.toggleMute();
  };

  const handleReplay = () => {
    setFlight3DActive(false);
    setReplayKey((k) => k + 1);
    setScene(1);
  };

  return (
    <main className="relative w-full min-h-[100dvh] overflow-x-hidden bg-[#12071e]">
      {/* Persistent Layered Magical Sky Canvas (pauses cleanly while full-screen 3D WebGL Flight is active) */}
      {!flight3DActive && <MagicalBackdrop mood={SCENE_MOODS[scene]} />}

      {/* Discreet Floating Sound Control */}
      <div className="fixed top-4 right-4 sm:top-5 sm:right-5 z-50">
        <button
          type="button"
          onClick={handleToggleSound}
          aria-label={muted ? 'Unmute music and sounds' : 'Mute music and sounds'}
          title={muted ? 'Unmute' : 'Mute'}
          className={`w-11 h-11 rounded-full flex items-center justify-center text-pink-100 hover:border-amber-200/60 hover:scale-105 transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd48a] ${
            flight3DActive
              ? 'bg-[#160824]/85 border border-amber-200/35'
              : 'magical-glass'
          }`}
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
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
            <Scene6Wishes key="scene-6" onComplete={() => setScene(8)} />
          )}
          {scene === 8 && (
            <SceneVrindavanFlight
              key="scene-vrindavan-flight"
              onComplete={() => setScene(9)}
              onFlightActiveChange={setFlight3DActive}
            />
          )}
          {scene === 9 && (
            <Scene7FinalLetter key="scene-7" onComplete={() => setScene(10)} />
          )}
          {scene === 10 && (
            <Scene8Celebration key="scene-8" onReplay={handleReplay} />
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
