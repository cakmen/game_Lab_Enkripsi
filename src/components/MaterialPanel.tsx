import React, { useState } from 'react';
import { BookOpen, KeyRound, X } from 'lucide-react';
import {
  LEARNING_MATERIALS,
  caesarEncrypt,
  type LearningMaterialItem,
} from '../game/cryptoLogic';

interface MaterialPanelProps {
  onClose: () => void;
}

type CategoryFilter = 'Semua' | LearningMaterialItem['category'];

const CATEGORIES: CategoryFilter[] = [
  'Semua',
  'Dasar Kriptografi',
  'Kunci & Algoritma',
  'Keamanan Data',
];

export const MaterialPanel: React.FC<MaterialPanelProps> = ({ onClose }) => {
  const [filter, setFilter] = useState<CategoryFilter>('Semua');
  const [sampleText, setSampleText] = useState('RAHASIA');
  const [shift, setShift] = useState(3);

  const visibleMaterials =
    filter === 'Semua'
      ? LEARNING_MATERIALS
      : LEARNING_MATERIALS.filter((item) => item.category === filter);

  const encryptedResult = caesarEncrypt(sampleText || 'RAHASIA', shift);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-[#070d1c]/88">
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-xl bg-[#0e172a] border border-slate-700 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-700 bg-[#0b1222]">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-cyan-400 shrink-0" />
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                Materi Enkripsi &amp; Keamanan Data
              </h2>
              <p className="text-xs text-slate-400">
                Panduan Belajar Informatika SMP Kelas VII–IX
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Tutup Panel Materi"
            onClick={onClose}
            className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 px-5 py-3 bg-[#111c33] border-b border-slate-700/70">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                filter === cat
                  ? 'bg-cyan-500 text-slate-950'
                  : 'bg-slate-800/80 text-slate-300 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto cyber-scroll p-5 space-y-5">
          {/* Interactive Caesar Cipher Playground */}
          <div className="p-4 rounded-xl bg-[#091122] border border-cyan-500/40">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-300 mb-2.5">
              <KeyRound className="w-4 h-4" />
              SIMULATOR SANDI CAESAR INTERAKTIF (UNTUK BELAJAR)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label htmlFor="caesar-input" className="block text-xs text-slate-400 mb-1">
                  Plaintext (Teks Asli)
                </label>
                <input
                  id="caesar-input"
                  type="text"
                  maxLength={18}
                  value={sampleText}
                  onChange={(e) => setSampleText(e.target.value.replace(/[^a-zA-Z ]/g, ''))}
                  className="w-full px-3 py-2 rounded-lg bg-[#13203b] border border-slate-600 text-white font-mono-code text-sm focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label htmlFor="caesar-shift" className="block text-xs text-slate-400 mb-1">
                  Kunci Geser: <strong className="text-amber-300">+{shift} langkah</strong>
                </label>
                <input
                  id="caesar-shift"
                  type="range"
                  min={1}
                  max={10}
                  value={shift}
                  onChange={(e) => setShift(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div className="p-2.5 rounded-lg bg-[#13203b] border border-slate-700">
                <span className="block text-[11px] text-slate-400">Ciphertext (Hasil Sandi)</span>
                <span className="font-mono-code text-base font-bold text-amber-300 tracking-wider">
                  {encryptedResult}
                </span>
              </div>
            </div>
          </div>

          {/* 11 Material Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {visibleMaterials.map((item, idx) => (
              <article
                key={item.id}
                className="p-4 rounded-xl bg-[#13203b] border border-slate-700/80 flex flex-col justify-between gap-2.5"
              >
                <div>
                  <div className="text-[11px] text-cyan-400 font-medium">
                    {String(idx + 1).padStart(2, '0')} · {item.category}
                  </div>
                  <h3 className="font-display text-base font-bold text-white mt-0.5">
                    {item.title}
                  </h3>
                  <p className="text-xs font-semibold text-amber-300 mt-1">{item.summary}</p>
                  <p className="text-xs sm:text-sm text-slate-200 mt-1.5 leading-relaxed">
                    {item.explanation}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-700/70 text-xs text-slate-300">
                  <strong className="text-emerald-300">Contoh:</strong> {item.smpExample}
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-700 bg-[#0b1222] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-bold text-sm cursor-pointer"
          >
            TUTUP MATERI
          </button>
        </div>
      </div>
    </div>
  );
};
