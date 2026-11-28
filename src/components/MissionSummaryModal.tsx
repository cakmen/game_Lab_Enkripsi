import React from 'react';
import { ArrowRight, CheckCircle2, Home, Play, RotateCcw } from 'lucide-react';
import { formatDuration, type RoomDefinition, type ScoreBreakdown } from '../game/cryptoLogic';

interface PauseModalProps {
  room: RoomDefinition;
  onResume: () => void;
  onRestartRoom: () => void;
  onBackToDashboard: () => void;
  onBackToMenu: () => void;
  onReturnHome: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  room,
  onResume,
  onRestartRoom,
  onBackToDashboard,
  onBackToMenu,
  onReturnHome,
}) => {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#070d1c]/86">
      <div className="w-full max-w-md rounded-xl bg-[#0e172a] border border-slate-700 p-6 shadow-2xl">
        <p className="text-xs font-semibold text-amber-400">PERMAINAN DIJEDA</p>
        <h2 className="font-display text-2xl font-bold text-white mt-1">
          {room.codeName}: {room.title}
        </h2>
        <p className="text-xs sm:text-sm text-slate-300 mt-1.5 mb-5">{room.topicSummary}</p>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-bold text-sm cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            LANJUTKAN EKSPLORASI
          </button>

          <button
            type="button"
            onClick={onRestartRoom}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold text-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            ULANGI RUANGAN INI
          </button>

          <button
            type="button"
            onClick={onBackToDashboard}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold text-sm cursor-pointer"
          >
            PETA 5 RUANGAN
          </button>

          <button
            type="button"
            onClick={onBackToMenu}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-transparent hover:bg-slate-800/70 text-slate-300 font-semibold text-xs cursor-pointer"
          >
            KEMBALI KE MENU GAME
          </button>

          <button
            type="button"
            onClick={onReturnHome}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-transparent hover:bg-slate-800/70 text-amber-300 font-semibold text-xs cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            KEMBALI KE BERANDA
          </button>
        </div>
      </div>
    </div>
  );
};

interface MissionSummaryModalProps {
  room: RoomDefinition;
  breakdown: ScoreBreakdown;
  crystals: number;
  correctAnswers: number;
  timeSeconds: number;
  onNextRoom: () => void;
  onBackToDashboard: () => void;
}

export const MissionSummaryModal: React.FC<MissionSummaryModalProps> = ({
  room,
  breakdown,
  crystals,
  correctAnswers,
  timeSeconds,
  onNextRoom,
  onBackToDashboard,
}) => {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#070d1c]/88">
      <div className="w-full max-w-lg rounded-xl bg-[#0e172a] border border-emerald-500/60 p-6 shadow-2xl">
        <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
          <CheckCircle2 className="w-4 h-4" />
          {room.codeName} SELESAI · PINTU RUANG {room.id + 1} TERBUKA
        </div>
        <h2 className="font-display text-2xl font-bold text-white mt-1">
          {room.title} Berhasil Pulih!
        </h2>

        <div className="grid grid-cols-2 gap-3 my-5">
          <div className="p-3 rounded-lg bg-[#13203b] border border-slate-700">
            <span className="text-xs text-slate-400 block">Skor Ruangan</span>
            <span className="font-display text-xl font-bold text-amber-400 tabular-nums">
              {breakdown.totalScore}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[#13203b] border border-slate-700">
            <span className="text-xs text-slate-400 block">Ketepatan Jawaban</span>
            <span className="font-display text-xl font-bold text-emerald-400 tabular-nums">
              {breakdown.accuracyPercent}% ({correctAnswers}/3)
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[#13203b] border border-slate-700">
            <span className="text-xs text-slate-400 block">Kristal Data</span>
            <span className="font-display text-lg font-bold text-cyan-300 tabular-nums">
              {crystals}/3
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[#13203b] border border-slate-700">
            <span className="text-xs text-slate-400 block">Waktu Eksplorasi</span>
            <span className="font-display text-lg font-bold text-white tabular-nums">
              {formatDuration(timeSeconds)}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="flex-1 py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold text-sm cursor-pointer"
          >
            PETA 5 RUANGAN
          </button>
          <button
            type="button"
            data-start="true"
            onClick={onNextRoom}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-sm cursor-pointer"
          >
            MASUK RUANG {room.id + 1}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
