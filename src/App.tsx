import { useEffect, useRef, useState } from 'react';
import { Home, Play, RotateCcw, Globe, Github } from 'lucide-react';
import { HudOverlay } from './components/HudOverlay';
import { ScorecardModal } from './components/ScorecardModal';
import { TitleOverlay } from './components/TitleOverlay';
import { COURSES } from './game/courses';
import { createInitialScorecard } from './game/scoring';
import type { HudSnapshot } from './game/types';
import { GolfScene } from './three/GolfScene';

const INITIAL_HUD: HudSnapshot = {
  mode: 'title',
  holeIndex: 0,
  totalHoles: COURSES.length,
  holeName: COURSES[0].name,
  holeSubtitle: COURSES[0].subtitle,
  par: COURSES[0].par,
  strokes: 0,
  totalStrokes: 0,
  totalParPlayed: 0,
  totalCoursePar: COURSES.reduce((sum, c) => sum + c.par, 0),
  scores: createInitialScorecard(COURSES),
  isMoving: false,
  isAiming: false,
  aimPower: 0,
  cameraPreset: 'follow',
  muted: false,
  lastEventLabel: null,
  holeResultLabel: null,
  holeResultDelta: null,
  holesInOne: 0,
  bestRound: null,
  waterPenaltyFlash: 0,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<GolfScene | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [scorecardOpen, setScorecardOpen] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    const engine = new GolfScene(container, (snapshot) => {
      setHud(snapshot);
    });
    sceneRef.current = engine;
    return () => {
      engine.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Keep GolfScene shortcut guards synced with scorecard modal state
  useEffect(() => {
    sceneRef.current?.setModalOpen(scorecardOpen);
  }, [scorecardOpen]);

  // Keyboard shortcut 'S' to toggle scorecard during play
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === 'KeyS' && (hud.mode === 'playing' || hud.mode === 'paused')) {
        setScorecardOpen((open) => !open);
      }
      if (e.code === 'Escape' && scorecardOpen) {
        setScorecardOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [hud.mode, scorecardOpen]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#dde3da]">
      {/* Isolated WebGL mount container */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* Title Screen */}
      {hud.mode === 'title' && !scorecardOpen && (
        <TitleOverlay
          bestRound={hud.bestRound}
          totalHoles={hud.totalHoles}
          totalCoursePar={hud.totalCoursePar}
          onStart={() => sceneRef.current?.startGame()}
          onOpenScorecard={() => setScorecardOpen(true)}
        />
      )}

      {/* Active Gameplay HUD & Hole Complete Banner */}
      {(hud.mode === 'playing' || hud.mode === 'holeComplete') && (
        <HudOverlay
          hud={hud}
          onOpenScorecard={() => setScorecardOpen(true)}
          onCycleCamera={() => sceneRef.current?.cycleCameraPreset()}
          onResetHole={() => sceneRef.current?.resetHole()}
          onToggleMute={() => sceneRef.current?.toggleMute()}
          onPause={() => sceneRef.current?.setPaused(true)}
          onNextHole={() => sceneRef.current?.nextHole()}
        />
      )}

      {/* Pause Modal */}
      {hud.mode === 'paused' && !scorecardOpen && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#231b14]/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Oyun Duraklatıldı"
        >
          <div className="scorecard-surface flex w-full max-w-xs flex-col items-center gap-3 rounded-2xl p-6 text-center">
            <p className="text-xs font-semibold tracking-wider text-[#6a5847] uppercase">
              Delik {hud.holeIndex + 1} · {hud.holeName}
            </p>
            <h2 className="font-display text-3xl font-bold text-[#2c2017]">Duraklatıldı</h2>
            <div className="mt-2 flex w-full flex-col gap-2.5">
              <button
                type="button"
                onClick={() => sceneRef.current?.setPaused(false)}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#266b43] px-4 py-2.5 text-sm font-semibold text-[#f7f4ec] hover:bg-[#1e5535]"
              >
                <Play className="h-4 w-4 fill-current" />
                Devam Et
              </button>
              <button
                type="button"
                onClick={() => sceneRef.current?.resetHole()}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#2c2017]/20 px-4 py-2.5 text-sm font-semibold text-[#2c2017] hover:bg-[#ebe5d6]"
              >
                <RotateCcw className="h-4 w-4" />
                Deliği Sıfırla
              </button>
              <button
                type="button"
                onClick={() => sceneRef.current?.restartCourse()}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#2c2017]/20 px-4 py-2.5 text-sm font-semibold text-[#2c2017] hover:bg-[#ebe5d6]"
              >
                Parkuru Baştan Başlat
              </button>
              <button
                type="button"
                onClick={() => sceneRef.current?.goToTitle()}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-[#6a5847] hover:text-[#2c2017]"
              >
                <Home className="h-4 w-4" />
                Ana Ekran
              </button>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 border-t border-[#2c2017]/10 pt-3 text-[11px] text-[#5c4b3c] w-full">
              <span className="font-semibold text-[#2c2017]">Yasin Cesur</span>
              <a
                href="https://yasincesur.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#266b43] hover:underline"
              >
                <Globe className="h-3 w-3" aria-hidden="true" />
                yasincesur.dev
              </a>
              <a
                href="https://github.com/yazilimcimumin"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#2c2017] hover:text-[#266b43] hover:underline"
              >
                <Github className="h-3 w-3" aria-hidden="true" />
                yazilimcimumin
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Scorecard & Hole Select Modal */}
      {scorecardOpen && (
        <ScorecardModal
          hud={hud}
          mode="scorecard"
          onClose={() => setScorecardOpen(false)}
          onSelectHole={(idx) => {
            setScorecardOpen(false);
            sceneRef.current?.selectHole(idx);
          }}
          onRestartCourse={() => {
            setScorecardOpen(false);
            sceneRef.current?.restartCourse();
          }}
        />
      )}

      {/* Course Complete Modal */}
      {hud.mode === 'courseComplete' && !scorecardOpen && (
        <ScorecardModal
          hud={hud}
          mode="courseComplete"
          onSelectHole={(idx) => sceneRef.current?.selectHole(idx)}
          onRestartCourse={() => sceneRef.current?.restartCourse()}
        />
      )}
    </div>
  );
}
