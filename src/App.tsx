import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { ChallengeModal } from './components/ChallengeModal';
import { DashboardModal } from './components/DashboardModal';
import { GameHUD } from './components/GameHUD';
import { GuideModal } from './components/GuideModal';
import { MaterialPanel } from './components/MaterialPanel';
import { MissionSummaryModal, PauseModal } from './components/MissionSummaryModal';
import { TitleScreen } from './components/TitleScreen';
import { VictoryScreen } from './components/VictoryScreen';
import { soundEngine } from './game/audio';
import {
  STORAGE_KEY,
  applyRoomCompletion,
  calculateScoreBreakdown,
  createInitialProgress,
  getRoomById,
  getSafeHomeUrl,
  parseSavedProgress,
  type PlayerProgress,
  type PuzzleOption,
  type RoomDefinition,
  type RoomId,
  type RoomStationPuzzle,
  type ScoreBreakdown,
} from './game/cryptoLogic';
import { GameEngine, type NearbyTarget } from './game/GameEngine';

type AppScreen =
  | 'title'
  | 'dashboard'
  | 'playing'
  | 'paused'
  | 'puzzle'
  | 'room_summary'
  | 'victory';

interface ActiveRunStats {
  crystals: number;
  correctAnswers: number;
  attempts: number;
  hintsUsed: number;
  puzzlesSolved: number;
  startTimeMs: number;
  solvedStationIds: string[];
}

function createFreshRunStats(): ActiveRunStats {
  return {
    crystals: 0,
    correctAnswers: 0,
    attempts: 0,
    hintsUsed: 0,
    puzzlesSolved: 0,
    startTimeMs: Date.now(),
    solvedStationIds: [],
  };
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [engineReady, setEngineReady] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  const [screen, setScreen] = useState<AppScreen>('title');
  const [showGuide, setShowGuide] = useState(false);
  const [showMaterials, setShowMaterials] = useState(false);
  const [muted, setMuted] = useState(false);
  const [homeNotice, setHomeNotice] = useState<string | null>(null);

  const [progress, setProgress] = useState<PlayerProgress>(() => {
    if (typeof window === 'undefined') return createInitialProgress();
    return parseSavedProgress(window.localStorage.getItem(STORAGE_KEY));
  });

  const [activeRoom, setActiveRoom] = useState<RoomDefinition>(() => getRoomById(1));
  const [solvedStationIds, setSolvedStationIds] = useState<string[]>([]);
  const [roomCrystals, setRoomCrystals] = useState(0);
  const [liveRoomScore, setLiveRoomScore] = useState(0);
  const [nearbyTarget, setNearbyTarget] = useState<NearbyTarget>(null);
  const [activeStation, setActiveStation] = useState<RoomStationPuzzle | null>(null);

  const [summaryResult, setSummaryResult] = useState<{
    breakdown: ScoreBreakdown;
    crystals: number;
    correctAnswers: number;
    timeSeconds: number;
  } | null>(null);

  const runStatsRef = useRef<ActiveRunStats>(createFreshRunStats());
  const screenRef = useRef<AppScreen>(screen);
  screenRef.current = screen;
  const activeRoomRef = useRef<RoomDefinition>(activeRoom);
  activeRoomRef.current = activeRoom;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  useEffect(() => {
    let bodyState = 'title';
    if (screen === 'playing' || screen === 'puzzle') bodyState = 'playing';
    else if (screen === 'paused') bodyState = 'paused';
    else if (screen === 'victory' || screen === 'room_summary') bodyState = 'gameover';
    else if (screen === 'dashboard') bodyState = 'dashboard';
    document.body.dataset.state = bodyState;
  }, [screen]);

  const updateLiveScorePreview = useCallback(() => {
    const rs = runStatsRef.current;
    const preview = calculateScoreBreakdown({
      correctAnswers: rs.correctAnswers,
      totalAttempts: Math.max(1, rs.attempts),
      puzzlesSolved: rs.puzzlesSolved,
      crystalsCollected: rs.crystals,
      hintsUsed: rs.hintsUsed,
      elapsedSeconds: Math.round((Date.now() - rs.startTimeMs) / 1000),
    });
    setLiveRoomScore(preview.totalScore);
  }, []);

  const launchRoom = useCallback((roomId: RoomId) => {
    const room = getRoomById(roomId);
    setActiveRoom(room);
    activeRoomRef.current = room;
    runStatsRef.current = createFreshRunStats();
    setSolvedStationIds([]);
    setRoomCrystals(0);
    setLiveRoomScore(0);
    setNearbyTarget(null);
    setActiveStation(null);
    setSummaryResult(null);
    setShowGuide(false);
    setShowMaterials(false);
    setScreen('playing');

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    engineRef.current?.startRoom(room);
  }, []);

  const finishCurrentRoom = useCallback(() => {
    const room = activeRoomRef.current;
    const rs = runStatsRef.current;
    const elapsedSeconds = Math.max(5, Math.round((Date.now() - rs.startTimeMs) / 1000));
    const breakdown = calculateScoreBreakdown({
      correctAnswers: rs.correctAnswers,
      totalAttempts: Math.max(1, rs.attempts),
      puzzlesSolved: rs.puzzlesSolved,
      crystalsCollected: rs.crystals,
      hintsUsed: rs.hintsUsed,
      elapsedSeconds,
    });

    setProgress((prev) =>
      applyRoomCompletion(prev, room.id, {
        score: breakdown.totalScore,
        timeSeconds: elapsedSeconds,
        crystals: rs.crystals,
        correctAnswers: rs.correctAnswers,
        attempts: Math.max(1, rs.attempts),
        hintsUsed: rs.hintsUsed,
        puzzlesSolved: rs.puzzlesSolved,
      })
    );

    if (room.id === 5) {
      engineRef.current?.setMode('victory');
      setScreen('victory');
    } else {
      engineRef.current?.setMode('paused');
      setSummaryResult({
        breakdown,
        crystals: rs.crystals,
        correctAnswers: rs.correctAnswers,
        timeSeconds: elapsedSeconds,
      });
      setScreen('room_summary');
    }
  }, []);

  const callbacksRef = useRef({
    onReady: () => {},
    onWebGLError: (_msg: string) => {},
    onCrystalCollected: (_count: number) => {},
    onNearbyTargetChange: (_target: NearbyTarget) => {},
    onStationOpen: (_puzzle: RoomStationPuzzle) => {},
    onExitDoorEntered: () => {},
  });

  callbacksRef.current = {
    onReady: () => {
      setEngineReady(true);
      engineRef.current?.enterTitleShowcase(getRoomById(1));
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        if (params.get('autostart') === '1') {
          launchRoom(1);
        }
      }
    },
    onWebGLError: (msg: string) => {
      setWebglError(msg);
      setEngineReady(true);
    },
    onCrystalCollected: (count: number) => {
      runStatsRef.current.crystals = count;
      setRoomCrystals(count);
      updateLiveScorePreview();
    },
    onNearbyTargetChange: (target: NearbyTarget) => {
      setNearbyTarget(target);
    },
    onStationOpen: (puzzle: RoomStationPuzzle) => {
      engineRef.current?.setMode('paused');
      setActiveStation(puzzle);
      setScreen('puzzle');
    },
    onExitDoorEntered: () => {
      finishCurrentRoom();
    },
  };

  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const engine = new GameEngine(mountEl, {
      onReady: () => callbacksRef.current.onReady(),
      onWebGLError: (m) => callbacksRef.current.onWebGLError(m),
      onCrystalCollected: (c) => callbacksRef.current.onCrystalCollected(c),
      onNearbyTargetChange: (t) => callbacksRef.current.onNearbyTargetChange(t),
      onStationOpen: (p) => callbacksRef.current.onStationOpen(p),
      onExitDoorEntered: () => callbacksRef.current.onExitDoorEntered(),
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showMaterials || showGuide) {
        if (e.code === 'Escape') {
          setShowMaterials(false);
          setShowGuide(false);
          if (screenRef.current === 'playing') {
            engineRef.current?.setMode('playing');
          }
        }
        return;
      }

      if (screenRef.current === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        setScreen('dashboard');
        return;
      }

      if (screenRef.current === 'playing') {
        if (e.code === 'Escape' || e.code === 'KeyP') {
          e.preventDefault();
          engineRef.current?.setMode('paused');
          setScreen('paused');
        } else if (e.code === 'KeyM') {
          e.preventDefault();
          engineRef.current?.setMode('paused');
          setShowMaterials(true);
        } else if (e.code === 'KeyR') {
          e.preventDefault();
          engineRef.current?.resetPlayerToSpawn();
        }
      } else if (screenRef.current === 'paused' && (e.code === 'Escape' || e.code === 'KeyP')) {
        e.preventDefault();
        engineRef.current?.setMode('playing');
        setScreen('playing');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showMaterials, showGuide]);

  const handleOpenMaterials = () => {
    if (screen === 'playing') {
      engineRef.current?.setMode('paused');
    }
    setShowMaterials(true);
  };

  const handleCloseMaterials = () => {
    setShowMaterials(false);
    if (screen === 'playing') {
      engineRef.current?.setMode('playing');
    }
  };

  const handleOptionEvaluated = (opt: PuzzleOption, usedHint: boolean) => {
    if (!activeStation) return;
    runStatsRef.current.attempts += 1;
    if (usedHint) {
      runStatsRef.current.hintsUsed += 1;
    }

    if (opt.isCorrect) {
      if (!runStatsRef.current.solvedStationIds.includes(activeStation.id)) {
        runStatsRef.current.solvedStationIds.push(activeStation.id);
        runStatsRef.current.correctAnswers += 1;
        runStatsRef.current.puzzlesSolved += 1;
        setSolvedStationIds([...runStatsRef.current.solvedStationIds]);
      }
      engineRef.current?.markStationSolved(activeStation.id);
    } else {
      soundEngine.playWrong();
    }
    updateLiveScorePreview();
  };

  const handleContinueAfterCorrect = () => {
    setActiveStation(null);
    setScreen('playing');
    engineRef.current?.setMode('playing');
  };

  const handleClosePuzzleModal = () => {
    setActiveStation(null);
    setScreen('playing');
    engineRef.current?.setMode('playing');
  };

  const handleBackToMenu = () => {
    setActiveStation(null);
    setSummaryResult(null);
    engineRef.current?.enterTitleShowcase(getRoomById(1));
    setScreen('title');
  };

  const handleBackToDashboard = () => {
    setActiveStation(null);
    setSummaryResult(null);
    engineRef.current?.enterTitleShowcase(getRoomById(1));
    setScreen('dashboard');
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const handleResetProgress = () => {
    const fresh = createInitialProgress();
    setProgress(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage error
    }
  };

  const handleReturnHome = useCallback(() => {
    const safeHome = getSafeHomeUrl(window.location.search);
    if (safeHome) {
      window.location.assign(safeHome);
      return;
    }

    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'LUMI_RETURN_HOME', source: 'cyber-lab' }, '*');
    }

    if (document.referrer && document.referrer !== window.location.href) {
      window.history.back();
      return;
    }

    setHomeNotice(
      'Siap kembali ke Beranda Lumi. Tambahkan ?home=URL_BERANDA atau buka game dari Beranda Lumi untuk navigasi otomatis.'
    );
    window.setTimeout(() => setHomeNotice(null), 4500);
  }, []);

  const hasSavedProgress =
    progress.completedRooms.length > 0 || progress.unlockedRoom > 1;

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#070d1c]">
      {/* Isolated WebGL 3D Viewport */}
      <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

      {/* Loading Overlay */}
      {!engineReady && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070d1c] text-slate-100 p-6">
          <Loader2 className="w-10 h-10 text-cyan-400 animate-spin mb-3" />
          <h2 className="font-display text-xl font-bold text-white">Memuat Cyber Lab 3D...</h2>
          <p className="text-sm text-slate-400 mt-1">
            Menyiapkan ruangan laboratorium dan karakter penjaga keamanan.
          </p>
        </div>
      )}

      {/* Clear Error Message if WebGL fails */}
      {webglError && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#070d1c]/95 p-6">
          <div className="max-w-md rounded-xl bg-[#0e172a] border border-rose-500/70 p-6 text-center shadow-2xl">
            <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto mb-3" />
            <h2 className="font-display text-xl font-bold text-white">
              Lingkungan 3D Tidak Dapat Dimuat
            </h2>
            <p className="text-sm text-slate-300 mt-2 mb-5">{webglError}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-bold text-sm cursor-pointer"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      )}

      {/* Title Screen */}
      {screen === 'title' && engineReady && !webglError && (
        <TitleScreen
          hasProgress={hasSavedProgress}
          onStart={() => setScreen('dashboard')}
          onOpenGuide={() => setShowGuide(true)}
          onOpenMaterials={handleOpenMaterials}
          onReturnHome={handleReturnHome}
        />
      )}

      {/* 5-Room Dashboard Map */}
      {screen === 'dashboard' && (
        <DashboardModal
          progress={progress}
          onSelectRoom={launchRoom}
          onBackToMenu={handleBackToMenu}
          onOpenMaterials={handleOpenMaterials}
          onResetProgress={handleResetProgress}
          onReturnHome={handleReturnHome}
        />
      )}

      {/* Active Playing Exploration HUD */}
      {(screen === 'playing' || screen === 'puzzle' || screen === 'paused') && (
        <GameHUD
          room={activeRoom}
          solvedStationIds={solvedStationIds}
          roomCrystals={roomCrystals}
          roomScore={liveRoomScore}
          nearbyTarget={nearbyTarget}
          muted={muted}
          onPause={() => {
            engineRef.current?.setMode('paused');
            setScreen('paused');
          }}
          onResetPosition={() => engineRef.current?.resetPlayerToSpawn()}
          onToggleMute={handleToggleMute}
          onOpenMaterials={handleOpenMaterials}
          onInteract={() => engineRef.current?.triggerInteract()}
          onVirtualMove={(dx, dz) => engineRef.current?.setVirtualMove(dx, dz)}
        />
      )}

      {/* Station Puzzle & Security Simulation Modal */}
      {screen === 'puzzle' && activeStation && (
        <ChallengeModal
          station={activeStation}
          alreadySolved={solvedStationIds.includes(activeStation.id)}
          onOptionEvaluated={handleOptionEvaluated}
          onContinueAfterCorrect={handleContinueAfterCorrect}
          onCloseModal={handleClosePuzzleModal}
        />
      )}

      {/* Pause Modal */}
      {screen === 'paused' && (
        <PauseModal
          room={activeRoom}
          onResume={() => {
            engineRef.current?.setMode('playing');
            setScreen('playing');
          }}
          onRestartRoom={() => launchRoom(activeRoom.id)}
          onBackToDashboard={handleBackToDashboard}
          onBackToMenu={handleBackToMenu}
          onReturnHome={handleReturnHome}
        />
      )}

      {/* Room 1-4 Summary Modal */}
      {screen === 'room_summary' && summaryResult && (
        <MissionSummaryModal
          room={activeRoom}
          breakdown={summaryResult.breakdown}
          crystals={summaryResult.crystals}
          correctAnswers={summaryResult.correctAnswers}
          timeSeconds={summaryResult.timeSeconds}
          onNextRoom={() =>
            launchRoom(Math.min(5, activeRoom.id + 1) as RoomId)
          }
          onBackToDashboard={handleBackToDashboard}
        />
      )}

      {/* Final Victory Screen after Room 5 */}
      {screen === 'victory' && (
        <VictoryScreen
          progress={progress}
          onReplayGame={() => {
            handleResetProgress();
            launchRoom(1);
          }}
          onBackToDashboard={handleBackToDashboard}
          onOpenMaterials={handleOpenMaterials}
          onReturnHome={handleReturnHome}
        />
      )}

      {/* Guide Modal */}
      {showGuide && <GuideModal onClose={() => setShowGuide(false)} />}

      {/* Interactive Materials Panel */}
      {showMaterials && <MaterialPanel onClose={handleCloseMaterials} />}

      {/* Standalone Notice for Beranda Lumi */}
      {homeNotice && (
        <div
          role="status"
          className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 max-w-md px-4 py-2.5 rounded-xl bg-[#0e172a] border border-amber-400/70 text-xs sm:text-sm text-amber-200 shadow-2xl text-center"
        >
          {homeNotice}
        </div>
      )}
    </main>
  );
}
