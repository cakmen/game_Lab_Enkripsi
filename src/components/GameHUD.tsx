import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  DoorOpen,
  Gem,
  Lock,
  Pause,
  RotateCcw,
  Terminal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { RoomDefinition } from '../game/cryptoLogic';
import type { NearbyTarget } from '../game/GameEngine';

interface GameHUDProps {
  room: RoomDefinition;
  solvedStationIds: string[];
  roomCrystals: number;
  roomScore: number;
  nearbyTarget: NearbyTarget;
  muted: boolean;
  onPause: () => void;
  onResetPosition: () => void;
  onToggleMute: () => void;
  onOpenMaterials: () => void;
  onInteract: () => void;
  onVirtualMove: (dx: number, dz: number) => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  room,
  solvedStationIds,
  roomCrystals,
  roomScore,
  nearbyTarget,
  muted,
  onPause,
  onResetPosition,
  onToggleMute,
  onOpenMaterials,
  onInteract,
  onVirtualMove,
}) => {
  const solvedCount = solvedStationIds.length;
  const allSolved = solvedCount >= room.stations.length;
  const nextUnsolved = room.stations.find((s) => !solvedStationIds.includes(s.id));

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-2.5 sm:p-5">
      {/* TOP BAR CLUSTERS */}
      <div className="flex items-start justify-between gap-1.5 sm:gap-3">
        {/* Top-Left: Current Room & 3-Task Progress */}
        <div className="pointer-events-auto rounded-xl bg-[#0b1324]/90 border border-slate-700/80 px-2 py-1.5 sm:px-3.5 sm:py-2.5 max-w-[116px] sm:max-w-xs shadow-lg shrink-0">
          <div className="flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold text-cyan-300">
            <span>{room.codeName}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {solvedCount}/3<span className="hidden sm:inline"> Tugas</span>
            </span>
          </div>
          <div className="font-display text-[11px] sm:text-base font-bold text-white truncate">
            {room.title}
          </div>
          <div className="flex items-center gap-1 sm:gap-1.5 mt-1 sm:mt-1.5">
            {room.stations.map((st) => {
              const done = solvedStationIds.includes(st.id);
              return (
                <div
                  key={st.id}
                  className={`h-1 sm:h-1.5 flex-1 rounded-full ${
                    done ? 'bg-emerald-400' : 'bg-slate-700'
                  }`}
                  title={st.shortLabel}
                />
              );
            })}
          </div>
        </div>

        {/* Top-Center: Compact Current Objective Guide (Desktop) */}
        <div className="hidden md:block max-w-md rounded-xl bg-[#0b1324]/90 border border-slate-700/80 px-4 py-2 shadow-lg">
          {allSolved ? (
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Semua tugas selesai! Berjalan ke Pintu Keluar hijau di depan untuk melanjutkan.
              </span>
            </div>
          ) : (
            <div>
              <div className="text-[11px] font-bold text-amber-300">
                TUJUAN RUANGAN · PERIKSA PERANGKAT ({solvedCount}/3)
              </div>
              <p className="text-xs text-slate-200 mt-0.5">
                Gerakkan karakter (WASD) ke{' '}
                <strong className="text-white">{nextUnsolved?.shortLabel}</strong> lalu tekan{' '}
                <strong className="text-cyan-300">[E]</strong>.
              </p>
            </div>
          )}
        </div>

        {/* Top-Right: Crystals, Score & Utility Buttons */}
        <div className="pointer-events-auto flex items-center gap-1 sm:gap-2 min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-3 rounded-xl bg-[#0b1324]/90 border border-slate-700/80 px-2 py-1.5 sm:px-3.5 sm:py-2 shadow-lg">
            <div className="flex items-center gap-1">
              <Gem className="w-3 h-3 sm:w-4 sm:h-4 text-cyan-400" />
              <span className="font-display font-bold text-[11px] sm:text-base text-white tabular-nums">
                {roomCrystals}/3
              </span>
            </div>
            <span className="text-slate-600 text-[10px] sm:text-xs" aria-hidden="true">
              |
            </span>
            <div className="text-right">
              <span className="text-[8px] sm:text-[10px] text-slate-400 block leading-none">
                SKOR
              </span>
              <span className="font-display font-bold text-[11px] sm:text-base text-amber-400 tabular-nums leading-tight">
                {roomScore}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              tabIndex={-1}
              aria-label="Buka Materi Enkripsi (M)"
              title="Materi Enkripsi (M)"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenMaterials();
              }}
              className="w-7 h-7 sm:w-10 sm:h-10 rounded-lg bg-[#0b1324]/92 hover:bg-slate-800 border border-slate-700/80 flex items-center justify-center text-cyan-300 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            <button
              type="button"
              tabIndex={-1}
              aria-label={muted ? 'Aktifkan Suara' : 'Matikan Suara'}
              title={muted ? 'Aktifkan Suara' : 'Matikan Suara'}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              className="w-7 h-7 sm:w-10 sm:h-10 rounded-lg bg-[#0b1324]/92 hover:bg-slate-800 border border-slate-700/80 flex items-center justify-center text-slate-200 cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-400" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              )}
            </button>

            <button
              type="button"
              tabIndex={-1}
              aria-label="Kembali ke Posisi Awal (R)"
              title="Posisi Awal (R)"
              onClick={(e) => {
                e.currentTarget.blur();
                onResetPosition();
              }}
              className="w-7 h-7 sm:w-10 sm:h-10 rounded-lg bg-[#0b1324]/92 hover:bg-slate-800 border border-slate-700/80 flex items-center justify-center text-slate-200 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            <button
              type="button"
              tabIndex={-1}
              aria-label="Jeda Permainan (Esc)"
              title="Jeda Permainan (Esc)"
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              className="w-7 h-7 sm:w-10 sm:h-10 rounded-lg bg-[#0b1324]/92 hover:bg-slate-800 border border-slate-700/80 flex items-center justify-center text-amber-300 cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* BOTTOM SECTION: Proximity Interact Prompt + Controls */}
      <div className="flex flex-col items-center gap-2.5 sm:gap-3">
        {/* Proximity Prompt */}
        {nearbyTarget?.kind === 'station' && (
          <button
            type="button"
            onClick={onInteract}
            className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-xs sm:text-base shadow-xl cursor-pointer"
          >
            <Terminal className="w-4 h-4 sm:w-5 sm:h-5" />
            TEKAN [E] PERIKSA: {nearbyTarget.puzzle.shortLabel}
            {solvedStationIds.includes(nearbyTarget.puzzle.id) ? ' (Selesai)' : ''}
          </button>
        )}

        {nearbyTarget?.kind === 'exit_door' && nearbyTarget.unlocked && (
          <button
            type="button"
            onClick={onInteract}
            className="pointer-events-auto inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-display font-bold text-xs sm:text-base shadow-xl cursor-pointer"
          >
            <DoorOpen className="w-4 h-4 sm:w-5 sm:h-5" />
            TEKAN [E] MASUK:{' '}
            {nearbyTarget.room.id === 5
              ? 'GERBANG PEMULIHAN AKHIR'
              : `RUANG ${nearbyTarget.room.id + 1}`}
          </button>
        )}

        {nearbyTarget?.kind === 'exit_door' && !nearbyTarget.unlocked && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0b1324]/92 border border-amber-400/60 text-amber-200 text-xs sm:text-sm font-semibold shadow-lg">
            <Lock className="w-4 h-4 text-amber-400 shrink-0" />
            Pintu Terkunci — Selesaikan 3 tugas di ruangan ini ({solvedCount}/3)
          </div>
        )}

        {/* Bottom Control Row */}
        <div className="w-full flex items-end justify-between gap-2">
          {/* Mobile Virtual D-Pad (< md) */}
          <div className="pointer-events-auto grid grid-cols-3 gap-1 md:hidden">
            <div />
            <button
              type="button"
              aria-label="Jalan Maju"
              onPointerDown={() => onVirtualMove(0, -1)}
              onPointerUp={() => onVirtualMove(0, 0)}
              onPointerLeave={() => onVirtualMove(0, 0)}
              className="w-11 h-11 rounded-xl bg-[#0b1324]/92 border border-slate-600 text-white flex items-center justify-center active:bg-cyan-500 active:text-slate-950"
            >
              <ChevronUp className="w-5 h-5" />
            </button>
            <div />
            <button
              type="button"
              aria-label="Jalan Kiri"
              onPointerDown={() => onVirtualMove(-1, 0)}
              onPointerUp={() => onVirtualMove(0, 0)}
              onPointerLeave={() => onVirtualMove(0, 0)}
              className="w-11 h-11 rounded-xl bg-[#0b1324]/92 border border-slate-600 text-white flex items-center justify-center active:bg-cyan-500 active:text-slate-950"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Jalan Mundur"
              onPointerDown={() => onVirtualMove(0, 1)}
              onPointerUp={() => onVirtualMove(0, 0)}
              onPointerLeave={() => onVirtualMove(0, 0)}
              className="w-11 h-11 rounded-xl bg-[#0b1324]/92 border border-slate-600 text-white flex items-center justify-center active:bg-cyan-500 active:text-slate-950"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
            <button
              type="button"
              aria-label="Jalan Kanan"
              onPointerDown={() => onVirtualMove(1, 0)}
              onPointerUp={() => onVirtualMove(0, 0)}
              onPointerLeave={() => onVirtualMove(0, 0)}
              className="w-11 h-11 rounded-xl bg-[#0b1324]/92 border border-slate-600 text-white flex items-center justify-center active:bg-cyan-500 active:text-slate-950"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Desktop Control Hint */}
          <div className="hidden md:block text-xs text-slate-300/90 bg-[#0b1324]/80 border border-slate-700/60 rounded-lg px-3 py-1.5">
            WASD / Panah: Berjalan · Shift: Lari · E / Spasi: Interaksi · Esc: Jeda
          </div>

          {/* Mobile Interact Action Button (< md) */}
          <div className="pointer-events-auto md:hidden">
            <button
              type="button"
              aria-label="Interaksi Perangkat"
              onClick={onInteract}
              disabled={!nearbyTarget}
              className={`h-11 px-4 rounded-xl font-display font-bold text-xs flex items-center gap-1.5 ${
                nearbyTarget
                  ? 'bg-amber-400 text-slate-950 shadow-lg'
                  : 'bg-[#0b1324]/85 border border-slate-700 text-slate-400'
              }`}
            >
              <Terminal className="w-4 h-4" />
              PERIKSA
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
