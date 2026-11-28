import React from 'react';
import { Award, BookOpen, Gem, Home, LayoutDashboard, RotateCcw, ShieldCheck } from 'lucide-react';
import {
  formatDuration,
  getPredikat,
  getTotalAggregatedScore,
  type PlayerProgress,
} from '../game/cryptoLogic';

interface VictoryScreenProps {
  progress: PlayerProgress;
  onReplayGame: () => void;
  onBackToDashboard: () => void;
  onOpenMaterials: () => void;
  onReturnHome: () => void;
}

export const VictoryScreen: React.FC<VictoryScreenProps> = ({
  progress,
  onReplayGame,
  onBackToDashboard,
  onOpenMaterials,
  onReturnHome,
}) => {
  const totalScore = getTotalAggregatedScore(progress);
  const totalTime = Object.values(progress.roomTimes).reduce((sum, t) => sum + (t ?? 0), 0);
  const safeAttempts = Math.max(1, progress.totalAttempts);
  const accuracyPercent = Math.min(
    100,
    Math.max(0, Math.round((progress.totalCorrectAnswers / safeAttempts) * 100))
  );
  const predikat = getPredikat(accuracyPercent);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-6 bg-[#06111c]/86">
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto cyber-scroll rounded-2xl bg-[#0e172a] border border-emerald-500/70 p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-emerald-300 shrink-0">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <p className="text-xs font-bold text-emerald-400">
              SELURUH 5 RUANGAN CYBER LAB PULIH SEPENUHNYA
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              SELAMAT! DATA CYBER LAB BERHASIL DISELAMATKAN
            </h2>
          </div>
        </div>

        {/* Predikat Banner */}
        <div className="my-5 p-4 rounded-xl bg-[#13203b] border border-amber-400/50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Award className="w-8 h-8 text-amber-400 shrink-0" />
            <div>
              <span className="text-xs text-slate-400 block">Predikat Penjaga Data</span>
              <span className="font-display text-xl sm:text-2xl font-bold text-amber-300">
                {predikat}
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400 block">Ketepatan Pemahaman</span>
            <span className="font-display text-2xl font-bold text-emerald-400 tabular-nums">
              {accuracyPercent}%
            </span>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          <div className="p-3 rounded-lg bg-[#0b1222] border border-slate-700">
            <span className="text-xs text-slate-400 block">Total Skor</span>
            <span className="font-display text-xl font-bold text-amber-400 tabular-nums">
              {totalScore}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[#0b1222] border border-slate-700">
            <span className="text-xs text-slate-400 block">Kristal Data</span>
            <span className="font-display text-xl font-bold text-cyan-300 tabular-nums flex items-center gap-1">
              <Gem className="w-4 h-4" />
              {progress.totalCrystals}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[#0b1222] border border-slate-700">
            <span className="text-xs text-slate-400 block">Puzzle Selesai</span>
            <span className="font-display text-xl font-bold text-emerald-300 tabular-nums">
              {progress.totalPuzzlesSolved}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[#0b1222] border border-slate-700">
            <span className="text-xs text-slate-400 block">Total Waktu</span>
            <span className="font-display text-xl font-bold text-white tabular-nums">
              {formatDuration(totalTime)}
            </span>
          </div>
        </div>

        {/* Reflection Quote */}
        <div className="p-4 rounded-xl bg-[#091122] border border-cyan-500/40 mb-6">
          <div className="text-xs font-bold text-cyan-300 mb-1">PESAN REFLEKSI</div>
          <p className="text-sm sm:text-base text-slate-100 leading-relaxed font-medium">
            &ldquo;Data rahasia tidak cukup hanya disembunyikan. Data harus dilindungi dengan
            enkripsi yang tepat, kunci yang dijaga, dan akses yang dibatasi.&rdquo;
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row flex-wrap gap-3">
          <button
            type="button"
            data-start="true"
            onClick={onReplayGame}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-bold text-sm cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            ULANGI MISI
          </button>

          <button
            type="button"
            onClick={onBackToDashboard}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold text-sm cursor-pointer whitespace-nowrap"
          >
            <LayoutDashboard className="w-4 h-4" />
            PETA 5 RUANGAN
          </button>

          <button
            type="button"
            onClick={onOpenMaterials}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-cyan-300 font-semibold text-sm cursor-pointer whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4" />
            MATERI ENKRIPSI
          </button>

          <button
            type="button"
            onClick={onReturnHome}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-300 font-semibold text-sm cursor-pointer whitespace-nowrap"
          >
            <Home className="w-4 h-4" />
            BERANDA
          </button>
        </div>
      </div>
    </div>
  );
};
