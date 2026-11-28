import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Lightbulb,
  Lock,
  LockOpen,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  caesarDecrypt,
  caesarEncrypt,
  evaluateKeyStrength,
  type PuzzleOption,
  type RoomStationPuzzle,
} from '../game/cryptoLogic';

interface ChallengeModalProps {
  station: RoomStationPuzzle;
  alreadySolved: boolean;
  onOptionEvaluated: (option: PuzzleOption, usedHint: boolean) => void;
  onContinueAfterCorrect: () => void;
  onCloseModal: () => void;
}

export const ChallengeModal: React.FC<ChallengeModalProps> = ({
  station,
  alreadySolved,
  onOptionEvaluated,
  onContinueAfterCorrect,
  onCloseModal,
}) => {
  const [selectedOption, setSelectedOption] = useState<PuzzleOption | null>(null);
  const [showHint, setShowHint] = useState(false);

  // Interactive mini-lab states (Caesar Lab & Key Strength Meter)
  const [labText, setLabText] = useState(
    station.cipherPreview?.plaintext || station.cipherPreview?.ciphertext || 'RAHASIA'
  );
  const [labShift, setLabShift] = useState(station.cipherPreview?.defaultShift ?? 3);
  const [labMode, setLabMode] = useState<'encrypt' | 'decrypt'>(
    station.cipherPreview?.ciphertext && !station.cipherPreview?.plaintext ? 'decrypt' : 'encrypt'
  );
  const [testKey, setTestKey] = useState(station.cipherPreview?.plaintext || '1234');

  const handleChoose = (opt: PuzzleOption) => {
    setSelectedOption(opt);
    onOptionEvaluated(opt, showHint);
  };

  const isCorrect = selectedOption?.isCorrect ?? false;
  const caesarOutput =
    labMode === 'encrypt'
      ? caesarEncrypt(labText || 'RAHASIA', labShift)
      : caesarDecrypt(labText || 'GDWD', labShift);
  const keyEval = evaluateKeyStrength(testKey);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-6 bg-[#070d1c]/86">
      <div className="w-full max-w-2xl max-h-[92vh] flex flex-col rounded-xl bg-[#0e172a] border border-slate-600/90 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-700/80 bg-[#0b1222]">
          <div>
            <div className="text-xs font-semibold text-cyan-400">
              PERANGKAT {station.order} · {station.shortLabel}
              {alreadySolved ? ' (SUDAH DIAMANKAN)' : ''}
            </div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">
              {station.title}
            </h2>
          </div>

          <button
            type="button"
            aria-label="Tutup Pemeriksaan Perangkat"
            onClick={onCloseModal}
            className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto cyber-scroll p-5 space-y-4">
          {/* Discovery: Problem + Cause */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-lg bg-amber-950/35 border border-amber-500/40 text-xs sm:text-sm text-amber-100">
              <div className="text-[11px] font-bold text-amber-300 mb-1">1. MASALAH DITEMUKAN</div>
              <p className="leading-relaxed">{station.problemFound}</p>
            </div>
            <div className="p-3.5 rounded-lg bg-[#111d36] border border-slate-700/80 text-xs sm:text-sm text-slate-200">
              <div className="text-[11px] font-bold text-cyan-300 mb-1">2. PENYEBAB MASALAH</div>
              <p className="leading-relaxed">{station.causeExplanation}</p>
            </div>
          </div>

          {/* Data Preview */}
          {station.cipherPreview && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3.5 rounded-lg bg-[#09101f] border border-slate-700">
              {station.cipherPreview.plaintext && (
                <div>
                  <span className="text-[11px] text-slate-400 block">DATA / PLAINTEXT</span>
                  <span className="font-mono-code text-base font-bold text-emerald-300">
                    {station.cipherPreview.plaintext}
                  </span>
                </div>
              )}
              {station.cipherPreview.ciphertext && (
                <div>
                  <span className="text-[11px] text-slate-400 block">CIPHERTEXT / STATUS</span>
                  <span className="font-mono-code text-base font-bold text-amber-300">
                    {station.cipherPreview.ciphertext}
                  </span>
                </div>
              )}
              {station.cipherPreview.keyHint && (
                <div className="sm:col-span-2 text-xs text-cyan-300">
                  Catatan Sistem: {station.cipherPreview.keyHint}
                </div>
              )}
            </div>
          )}

          {/* Interactive Caesar Lab inside puzzle */}
          {station.interactiveTool === 'caesar_lab' && !selectedOption && (
            <div className="p-3.5 rounded-xl bg-[#091324] border border-cyan-500/45 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300">
                  <KeyRound className="w-3.5 h-3.5" />
                  SIMULATOR SANDI CAESAR (COBA SEBELUM MENJAWAB)
                </span>
                <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded-lg border border-slate-700">
                  <button
                    type="button"
                    onClick={() => setLabMode('encrypt')}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                      labMode === 'encrypt'
                        ? 'bg-cyan-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Enkripsi (+{labShift})
                  </button>
                  <button
                    type="button"
                    onClick={() => setLabMode('decrypt')}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                      labMode === 'decrypt'
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Dekripsi (-{labShift})
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
                <div>
                  <label htmlFor="puzzle-caesar-text" className="block text-[11px] text-slate-400 mb-1">
                    Teks Masukan
                  </label>
                  <input
                    id="puzzle-caesar-text"
                    type="text"
                    maxLength={16}
                    value={labText}
                    onChange={(e) => setLabText(e.target.value.replace(/[^a-zA-Z ]/g, ''))}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#13203b] border border-slate-600 text-white font-mono-code text-sm focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label htmlFor="puzzle-caesar-shift" className="block text-[11px] text-slate-400 mb-1">
                    Geser Kunci: <strong className="text-amber-300">{labShift} langkah</strong>
                  </label>
                  <input
                    id="puzzle-caesar-shift"
                    type="range"
                    min={1}
                    max={8}
                    value={labShift}
                    onChange={(e) => setLabShift(Number(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-[#13203b] border border-slate-700">
                  <span className="block text-[10px] text-slate-400">Hasil Uji</span>
                  <span className="font-mono-code text-sm font-bold text-amber-300 tracking-wider">
                    {caesarOutput}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Interactive Key Strength Tester inside puzzle */}
          {station.interactiveTool === 'key_meter' && !selectedOption && (
            <div className="p-3.5 rounded-xl bg-[#091324] border border-violet-500/45 space-y-2">
              <div className="text-xs font-bold text-violet-300 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" />
                PENGUJI KEKUATAN KUNCI / SANDI
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
                <input
                  type="text"
                  maxLength={24}
                  value={testKey}
                  onChange={(e) => setTestKey(e.target.value)}
                  placeholder="Coba ketik contoh kunci..."
                  aria-label="Coba ketik contoh kunci"
                  className="flex-1 px-3 py-1.5 rounded-lg bg-[#13203b] border border-slate-600 text-white font-mono-code text-sm focus:outline-none focus:border-cyan-400"
                />
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2.5 py-1 rounded text-xs font-bold ${
                      keyEval.level === 'Kuat'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                        : keyEval.level === 'Sedang'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/50'
                    }`}
                  >
                    {keyEval.level} ({keyEval.score}/100)
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-300">{keyEval.feedback}</p>
            </div>
          )}

          {/* Puzzle Prompt */}
          <p className="text-sm sm:text-base text-white font-medium leading-relaxed">
            {station.prompt}
          </p>

          {/* Optional Hint */}
          {!selectedOption && (
            <div>
              {!showHint ? (
                <button
                  type="button"
                  onClick={() => setShowHint(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-amber-300 text-xs font-semibold cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  Tampilkan Petunjuk (-25 poin)
                </button>
              ) : (
                <div className="p-3 rounded-lg bg-amber-950/50 border border-amber-500/40 text-xs sm:text-sm text-amber-200">
                  <strong>Petunjuk:</strong> {station.hint}
                </div>
              )}
            </div>
          )}

          {/* Answer Options */}
          {!selectedOption && (
            <div className="space-y-2.5">
              {station.options.map((opt, idx) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleChoose(opt)}
                  className="w-full text-left p-3.5 rounded-xl bg-[#13203b] hover:bg-[#192b4e] border border-slate-600/80 hover:border-cyan-400 text-sm sm:text-base text-slate-100 cursor-pointer flex items-start gap-3"
                >
                  <span className="w-7 h-7 rounded-md bg-slate-800 border border-slate-600 text-cyan-300 font-display font-bold text-sm flex items-center justify-center shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="pt-0.5">{opt.label}</span>
                </button>
              ))}
            </div>
          )}

          {/* Visual Security Simulation & Reflection Feedback */}
          {selectedOption && (
            <div className="space-y-3.5">
              <div
                className={`p-4 rounded-xl border ${
                  isCorrect
                    ? 'bg-emerald-950/50 border-emerald-500/70'
                    : 'bg-rose-950/55 border-rose-500/70'
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2 font-display font-bold text-sm sm:text-base">
                    {isCorrect ? (
                      <>
                        <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                        <span className="text-emerald-300">SISTEM AMAN · JAWABAN TEPAT</span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
                        <span className="text-rose-300">PERINGATAN SIMULASI · BELUM TEPAT</span>
                      </>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-mono-code font-bold text-slate-200">
                    {isCorrect ? (
                      <>
                        <Lock className="w-3.5 h-3.5 text-emerald-400" />
                        HIJAU
                      </>
                    ) : (
                      <>
                        <LockOpen className="w-3.5 h-3.5 text-rose-400" />
                        MERAH
                      </>
                    )}
                  </span>
                </div>

                <div className="h-2.5 w-full rounded-full bg-slate-900 overflow-hidden mb-2.5">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isCorrect ? 'w-full bg-emerald-400' : 'w-2/3 bg-rose-500'
                    }`}
                  />
                </div>

                <div className="text-xs font-bold text-white mb-1 flex items-center gap-1.5">
                  {isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  )}
                  {selectedOption.simulationCaption}
                </div>

                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  Pilihanmu: <strong>{selectedOption.label}</strong>. {selectedOption.explanation}
                </p>
              </div>

              {isCorrect && (
                <div className="p-4 rounded-xl bg-[#111d36] border border-cyan-500/40">
                  <div className="text-xs font-bold text-cyan-300 mb-1">REFLEKSI PEMBELAJARAN</div>
                  <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">
                    {station.reflectionSummary}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {selectedOption && (
          <div className="px-5 py-3.5 border-t border-slate-700/80 bg-[#0b1222] flex flex-wrap items-center justify-end gap-3">
            {isCorrect ? (
              <button
                type="button"
                onClick={onContinueAfterCorrect}
                className="px-6 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-sm cursor-pointer"
              >
                LANJUTKAN EKSPLORASI
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSelectedOption(null)}
                className="px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-sm cursor-pointer"
              >
                COBA PERBAIKI LAGI
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
