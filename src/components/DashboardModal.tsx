import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Gem,
  Home,
  Lock,
  Play,
  RotateCcw,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import {
  ROOMS,
  formatDuration,
  getTotalAggregatedScore,
  type PlayerProgress,
  type RoomId,
} from '../game/cryptoLogic';

interface DashboardModalProps {
  progress: PlayerProgress;
  onSelectRoom: (roomId: RoomId) => void;
  onBackToMenu: () => void;
  onOpenMaterials: () => void;
  onResetProgress: () => void;
  onReturnHome: () => void;
}

export const DashboardModal: React.FC<DashboardModalProps> = ({
  progress,
  onSelectRoom,
  onBackToMenu,
  onOpenMaterials,
  onResetProgress,
  onReturnHome,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const totalScore = getTotalAggregatedScore(progress);
  const completedCount = progress.completedRooms.length;
  const progressPercent = Math.round((completedCount / ROOMS.length) * 100);
  const nextRoomId = progress.unlockedRoom;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-6 bg-[#070d1c]/90">
      <div className="w-full max-w-5xl max-h-[92vh] flex flex-col rounded-xl bg-[#0e172a] border border-slate-700/80 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-slate-700/80 bg-[#0b1222]">
          <div>
            <p className="text-xs font-medium text-cyan-400">
              PETA RUANGAN CYBER LAB · MISI PENYELAMATAN DATA
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
              Pilih Ruangan Laboratorium
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenMaterials}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 text-cyan-400" />
              MATERI ENKRIPSI
            </button>
            <button
              type="button"
              onClick={onBackToMenu}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              KEMBALI KE MENU
            </button>
            <button
              type="button"
              onClick={onReturnHome}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-300 text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <Home className="w-4 h-4" />
              BERANDA
            </button>
          </div>
        </div>

        {/* Summary Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 px-5 py-4 bg-[#111c33] border-b border-slate-700/60">
          <div className="p-3 rounded-lg bg-[#0b1222] border border-slate-700/60">
            <div className="text-xs text-slate-400">Ruangan Pulih</div>
            <div className="font-display text-xl font-bold text-white tabular-nums mt-0.5">
              {completedCount} / {ROOMS.length} ({progressPercent}%)
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[#0b1222] border border-slate-700/60">
            <div className="text-xs text-slate-400">Total Skor</div>
            <div className="font-display text-xl font-bold text-amber-400 tabular-nums mt-0.5 flex items-center gap-1.5">
              <Trophy className="w-4 h-4 shrink-0" />
              {totalScore}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[#0b1222] border border-slate-700/60">
            <div className="text-xs text-slate-400">Kristal Data</div>
            <div className="font-display text-xl font-bold text-cyan-400 tabular-nums mt-0.5 flex items-center gap-1.5">
              <Gem className="w-4 h-4 shrink-0" />
              {progress.totalCrystals}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-[#0b1222] border border-slate-700/60">
            <div className="text-xs text-slate-400">Status Laboratorium</div>
            <div className="font-display text-base sm:text-lg font-bold text-emerald-400 mt-1 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              {completedCount === 5 ? 'Pulih Sepenuhnya' : 'Dalam Pemulihan'}
            </div>
          </div>
        </div>

        {/* 5-Room Map List */}
        <div className="flex-1 overflow-y-auto cyber-scroll p-5 space-y-3">
          {ROOMS.map((room) => {
            const isCompleted = progress.completedRooms.includes(room.id);
            const isUnlocked = room.id <= progress.unlockedRoom;
            const bestScore = progress.roomScores[room.id];
            const bestTime = progress.roomTimes[room.id];

            return (
              <div
                key={room.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border ${
                  isUnlocked
                    ? 'bg-[#13203b] border-slate-600/80'
                    : 'bg-[#0b1222]/80 border-slate-800 opacity-75'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className="w-11 h-11 rounded-lg flex items-center justify-center font-display font-bold text-lg shrink-0 border"
                    style={{
                      backgroundColor: isUnlocked ? `${room.themeColor}22` : '#0f172a',
                      borderColor: isUnlocked ? room.themeColor : '#334155',
                      color: isUnlocked ? room.themeColor : '#64748b',
                    }}
                  >
                    {room.id}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="font-semibold text-slate-200">{room.codeName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{room.subtitle}</span>
                      <span aria-hidden="true">·</span>
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Selesai
                        </span>
                      ) : isUnlocked ? (
                        <span className="text-amber-300 font-semibold">Terbuka</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-slate-400 font-semibold">
                          <Lock className="w-3.5 h-3.5" />
                          Terkunci
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-lg font-bold text-white mt-0.5">
                      {room.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 mt-0.5">{room.topicSummary}</p>

                    {bestScore !== undefined && (
                      <div className="text-xs text-slate-400 mt-1.5 tabular-nums">
                        Skor Terbaik: <strong className="text-amber-300">{bestScore}</strong>
                        {bestTime !== undefined && (
                          <>
                            {' · '}Waktu Tercepat:{' '}
                            <strong className="text-cyan-300">{formatDuration(bestTime)}</strong>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="shrink-0 flex items-center justify-end">
                  <button
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => onSelectRoom(room.id)}
                    className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-display font-bold text-sm whitespace-nowrap ${
                      isUnlocked
                        ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 cursor-pointer'
                        : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                    }`}
                  >
                    {isUnlocked ? (
                      <>
                        <Play className="w-4 h-4 fill-current" />
                        {isCompleted ? 'JELAJAHI ULANG' : 'MASUK RUANGAN'}
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        TERKUNCI
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Action Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-t border-slate-700/80 bg-[#0b1222]">
          <div>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:text-rose-300 hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Progres
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-rose-300 font-medium">
                  Hapus semua skor &amp; kunci ulang ruangan?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                  className="px-2.5 py-1.5 rounded bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
                >
                  Ya, Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold cursor-pointer"
                >
                  Batal
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            data-start="true"
            onClick={() => onSelectRoom(nextRoomId)}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-sm tracking-wide cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4 fill-current" />
            LANJUTKAN (RUANG {nextRoomId})
          </button>
        </div>
      </div>
    </div>
  );
};
