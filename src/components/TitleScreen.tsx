import React from 'react';
import { BookOpen, HelpCircle, Home, Play } from 'lucide-react';

interface TitleScreenProps {
  hasProgress: boolean;
  onStart: () => void;
  onOpenGuide: () => void;
  onOpenMaterials: () => void;
  onReturnHome: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasProgress,
  onStart,
  onOpenGuide,
  onOpenMaterials,
  onReturnHome,
}) => {
  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-5 sm:p-10">
      {/* Subtle left-side scrim for crisp typography contrast over 3D lab */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-full md:w-[58%] bg-gradient-to-r from-[#070d1c]/92 via-[#070d1c]/70 to-transparent"
      />

      {/* Top-right Return to Beranda Lumi button */}
      <div className="relative z-10 flex justify-end pointer-events-auto">
        <button
          type="button"
          onClick={onReturnHome}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0f172a]/92 hover:bg-slate-800 border border-slate-600/80 text-slate-100 font-semibold text-xs sm:text-sm cursor-pointer whitespace-nowrap"
        >
          <Home className="w-4 h-4 text-cyan-400" />
          Kembali ke Beranda
        </button>
      </div>

      {/* Left Brand Emblem & Hero Title Lockup */}
      <div className="relative z-10 max-w-xl my-auto pointer-events-auto">
        <div className="flex items-center gap-3.5 mb-4">
          {/* Bespoke inline SVG Cyber Lab Shield & Key Emblem */}
          <svg
            width="52"
            height="52"
            viewBox="0 0 56 56"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M28 4L48 12V27C48 39.2 39.4 49.4 28 52C16.6 49.4 8 39.2 8 27V12L28 4Z"
              fill="#0f172a"
              stroke="#06b6d4"
              strokeWidth="2.5"
            />
            <path
              d="M28 11L41 16.5V27C41 35.4 35.4 42.6 28 44.8C20.6 42.6 15 35.4 15 27V16.5L28 11Z"
              fill="#082f49"
              stroke="#38bdf8"
              strokeWidth="1.2"
            />
            <rect x="22" y="25" width="12" height="10" rx="2" fill="#f59e0b" />
            <path
              d="M24.5 25V22.2C24.5 20.1 26.1 18.5 28 18.5C29.9 18.5 31.5 20.1 31.5 22.2V25"
              stroke="#f59e0b"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx="28" cy="30" r="1.6" fill="#0f172a" />
          </svg>
          <div>
            <p className="text-xs font-medium tracking-wider text-cyan-300">
              INFORMATIKA SMP · PETUALANGAN KEAMANAN DIGITAL 3D
            </p>
            <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-white leading-none mt-1">
              CYBER LAB
            </h1>
          </div>
        </div>

        <p className="font-display text-lg sm:text-2xl font-semibold text-amber-300 mb-3 text-balance">
          Misi Penyelamatan Data
        </p>

        <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-md mb-7">
          Sistem keamanan Cyber Lab mengalami gangguan! Jelajahi lima ruangan laboratorium dalam
          lingkungan 3D, temukan celah keamanan, pecahkan puzzle enkripsi, dan pulihkan seluruh
          data penting.
        </p>

        {/* Primary Menu Actions */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 active:scale-[0.99] text-slate-950 font-display font-bold text-base tracking-wide shadow-lg shadow-cyan-500/25 transition-all cursor-pointer whitespace-nowrap"
          >
            <Play className="w-5 h-5 fill-current" />
            {hasProgress ? 'LANJUTKAN MISI' : 'MULAI MISI'}
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenGuide}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-lg bg-[#0f172a]/92 hover:bg-slate-800 border border-slate-600/80 text-slate-100 font-semibold text-sm cursor-pointer whitespace-nowrap"
            >
              <HelpCircle className="w-4 h-4 text-amber-400" />
              PETUNJUK
            </button>

            <button
              type="button"
              onClick={onOpenMaterials}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-lg bg-[#0f172a]/92 hover:bg-slate-800 border border-slate-600/80 text-slate-100 font-semibold text-sm cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4 text-cyan-400" />
              MATERI ENKRIPSI
            </button>
          </div>
        </div>
      </div>

      {/* Flat borderless bottom control hint */}
      <div className="relative z-10 text-xs sm:text-sm text-slate-300/90 font-medium tracking-wide">
        WASD / Panah: Berjalan · Shift: Lari · E / Spasi: Periksa Perangkat · M: Materi · Esc: Jeda
      </div>
    </div>
  );
};
