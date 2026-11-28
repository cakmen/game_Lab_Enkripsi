import React from 'react';
import { Compass, Gamepad2, Shield, Sparkles, X } from 'lucide-react';

interface GuideModalProps {
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#070d1c]/90">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl bg-[#0e172a] border border-slate-700 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700 bg-[#0b1222]">
          <h2 className="font-display text-xl font-bold text-white">
            Petunjuk Bermain CYBER LAB
          </h2>
          <button
            type="button"
            aria-label="Tutup Petunjuk"
            onClick={onClose}
            className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto cyber-scroll p-5 space-y-4 text-sm text-slate-200 leading-relaxed">
          <div className="p-4 rounded-xl bg-[#13203b] border border-slate-700">
            <h3 className="font-display font-bold text-cyan-300 flex items-center gap-2 mb-2">
              <Shield className="w-4 h-4" />
              Misi Penyelamatan Data (5 Ruangan)
            </h3>
            <p>
              Kamu berperan sebagai penjaga keamanan digital yang menjelajahi lima ruangan di Cyber
              Lab. Di setiap ruangan: (1) temukan masalah keamanan pada perangkat bercahaya kuning,
              (2) pahami penyebabnya, (3) selesaikan puzzle enkripsi atau simulasi, lalu (4) masuk
              ke Pintu Keluar berwarna hijau untuk membuka ruangan berikutnya.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#13203b] border border-slate-700">
            <h3 className="font-display font-bold text-amber-300 flex items-center gap-2 mb-2">
              <Gamepad2 className="w-4 h-4" />
              Kontrol Karakter 3D
            </h3>
            <ul className="space-y-1.5 text-slate-200">
              <li>
                <strong className="text-white font-mono-code">W / A / S / D</strong> atau{' '}
                <strong className="text-white font-mono-code">Tombol Panah</strong> : Menggerakkan
                karakter penjaga mengelilingi ruangan
              </li>
              <li>
                <strong className="text-white font-mono-code">Shift</strong> : Berjalan lebih cepat
              </li>
              <li>
                <strong className="text-white font-mono-code">E</strong> atau{' '}
                <strong className="text-white font-mono-code">Spasi</strong> : Memeriksa
                terminal, brankas, server, atau membuka pintu ketika dekat
              </li>
              <li>
                <strong className="text-white font-mono-code">M</strong> : Membuka Panel Materi
                Enkripsi · <strong className="text-white font-mono-code">Esc</strong> : Jeda ·{' '}
                <strong className="text-white font-mono-code">R</strong> : Kembali ke titik awal
                ruangan
              </li>
            </ul>
            <p className="text-xs text-slate-400 mt-3">
              Di ponsel atau tablet, gunakan tombol arah virtual di kiri bawah dan tombol Interaksi
              di kanan bawah layar.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#13203b] border border-slate-700">
            <h3 className="font-display font-bold text-emerald-300 flex items-center gap-2 mb-2">
              <Compass className="w-4 h-4" />
              Penanda Warna di Ruangan 3D
            </h3>
            <p>
              Lingkaran lantai berwarna <strong className="text-amber-300">Kuning</strong> menandakan
              perangkat yang belum diperiksa, berubah menjadi{' '}
              <strong className="text-cyan-300">Biru Muda</strong> saat kamu berada dalam jangkauan
              interaksi, dan menyala <strong className="text-emerald-300">Hijau</strong> setelah
              berhasil diamankan.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#13203b] border border-slate-700">
            <h3 className="font-display font-bold text-cyan-300 flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4" />
              Etika &amp; Simulasi Aman
            </h3>
            <p>
              Semua skenario kelemahan sistem dan akun dalam game ini bersifat simulasi edukatif
              untuk melatih siswa SMP melindungi data secara bertanggung jawab, tanpa langkah
              eksploitasi nyata.
            </p>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-700 bg-[#0b1222] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-bold text-sm cursor-pointer"
          >
            MENGERTI
          </button>
        </div>
      </div>
    </div>
  );
};
