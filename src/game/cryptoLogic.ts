export type RoomId = 1 | 2 | 3 | 4 | 5;

export type StationObjectType =
  | 'terminal'
  | 'caesar_console'
  | 'vault'
  | 'server_rack'
  | 'access_gate'
  | 'core_pillar';

export type InteractiveMiniTool = 'none' | 'caesar_lab' | 'key_meter';

export interface PuzzleOption {
  id: string;
  label: string;
  isCorrect: boolean;
  simulationState: 'secure' | 'weak_key' | 'shared_key' | 'breach_open' | 'unprotected';
  simulationCaption: string;
  explanation: string;
}

export interface RoomStationPuzzle {
  id: string;
  roomId: RoomId;
  order: 1 | 2 | 3;
  objectType: StationObjectType;
  position: { x: number; z: number };
  title: string;
  shortLabel: string;
  problemFound: string;
  causeExplanation: string;
  interactiveTool: InteractiveMiniTool;
  cipherPreview?: {
    plaintext?: string;
    ciphertext?: string;
    keyHint?: string;
    defaultShift?: number;
  };
  prompt: string;
  hint: string;
  options: [PuzzleOption, PuzzleOption, PuzzleOption];
  reflectionSummary: string;
}

export interface RoomObstacleBox {
  id: string;
  x: number;
  z: number;
  halfW: number;
  halfD: number;
  height: number;
  kind: 'desk' | 'pillar' | 'server_bank' | 'holotable' | 'vault_block';
}

export interface RoomDefinition {
  id: RoomId;
  codeName: string;
  title: string;
  subtitle: string;
  topicSummary: string;
  introBrief: string;
  roomWidth: number;
  roomDepth: number;
  spawnPos: { x: number; z: number };
  exitDoorPos: { x: number; z: number };
  themeColor: string;
  accentHex: number;
  floorHex: number;
  obstacles: RoomObstacleBox[];
  crystals: Array<{ id: string; x: number; z: number }>;
  stations: [RoomStationPuzzle, RoomStationPuzzle, RoomStationPuzzle];
}

export interface LearningMaterialItem {
  id: string;
  title: string;
  category: 'Dasar Kriptografi' | 'Kunci & Algoritma' | 'Keamanan Data';
  summary: string;
  explanation: string;
  smpExample: string;
}

export interface PlayerProgress {
  unlockedRoom: RoomId;
  completedRooms: RoomId[];
  roomScores: Partial<Record<RoomId, number>>;
  roomTimes: Partial<Record<RoomId, number>>;
  totalCrystals: number;
  totalCorrectAnswers: number;
  totalAttempts: number;
  totalHintsUsed: number;
  totalPuzzlesSolved: number;
}

export const STORAGE_KEY = 'cyber_lab_save_v1';

export function caesarEncrypt(text: string, shift: number): string {
  const normalizedShift = ((shift % 26) + 26) % 26;
  return text
    .toUpperCase()
    .split('')
    .map((char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) {
        return String.fromCharCode(((code - 65 + normalizedShift) % 26) + 65);
      }
      return char;
    })
    .join('');
}

export function caesarDecrypt(text: string, shift: number): string {
  return caesarEncrypt(text, -shift);
}

export function substitutionEncrypt(text: string, cipherAlphabet: string): string {
  const standard = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const map = new Map<string, string>();
  for (let i = 0; i < standard.length; i++) {
    map.set(standard[i], cipherAlphabet[i] ?? standard[i]);
  }
  return text
    .toUpperCase()
    .split('')
    .map((ch) => map.get(ch) ?? ch)
    .join('');
}

export function evaluateKeyStrength(key: string): {
  score: number; // 0..100
  level: 'Lemah' | 'Sedang' | 'Kuat';
  feedback: string;
} {
  const trimmed = key.trim();
  if (!trimmed) {
    return { score: 0, level: 'Lemah', feedback: 'Masukkan kombinasi kunci untuk diuji.' };
  }
  let score = 0;
  if (trimmed.length >= 8) score += 25;
  if (trimmed.length >= 12) score += 20;
  if (/[a-z]/.test(trimmed) && /[A-Z]/.test(trimmed)) score += 20;
  if (/[0-9]/.test(trimmed)) score += 15;
  if (/[^a-zA-Z0-9]/.test(trimmed)) score += 20;

  const commonWeak = ['1234', '123456', 'password', 'kunci', 'admin', 'qwerty', 'rahasia'];
  if (commonWeak.includes(trimmed.toLowerCase())) {
    score = Math.min(score, 20);
    return {
      score,
      level: 'Lemah',
      feedback: 'Kata atau pola umum sangat mudah ditebak oleh sistem otomatis.',
    };
  }

  if (score >= 75) {
    return {
      score: Math.min(100, score),
      level: 'Kuat',
      feedback: 'Kombinasi panjang dan beragam karakter sulit ditebak!',
    };
  }
  if (score >= 45) {
    return {
      score,
      level: 'Sedang',
      feedback: 'Cukup baik, namun akan jauh lebih aman jika lebih panjang dan memakai simbol.',
    };
  }
  return {
    score,
    level: 'Lemah',
    feedback: 'Masih terlalu pendek atau kurang variasi huruf besar, angka, dan simbol.',
  };
}

export const ROOMS: RoomDefinition[] = [
  {
    id: 1,
    codeName: 'RUANG 1',
    title: 'Ruang Gerbang & Komunikasi',
    subtitle: 'Dasar Enkripsi, Dekripsi, dan Sandi Caesar',
    topicSummary: 'Plaintext, Ciphertext, Encoding vs Enkripsi, dan Sandi Caesar',
    introBrief:
      'Sistem komunikasi di Ruang 1 mengalami gangguan: pesan rahasia terkirim tanpa enkripsi! Jelajahi ruangan dan periksa 3 perangkat untuk mengaktifkan ulang kunci pintu menuju Ruang 2.',
    roomWidth: 20,
    roomDepth: 22,
    spawnPos: { x: 0, z: 5.2 },
    exitDoorPos: { x: 0, z: -10.3 },
    themeColor: '#06b6d4',
    accentHex: 0x06b6d4,
    floorHex: 0x0c172b,
    obstacles: [
      { id: 'r1-holo', x: 0, z: 0.5, halfW: 1.5, halfD: 1.0, height: 1.0, kind: 'holotable' },
      { id: 'r1-p1', x: -7.5, z: -7.5, halfW: 0.7, halfD: 0.7, height: 4.5, kind: 'pillar' },
      { id: 'r1-p2', x: 7.5, z: -7.5, halfW: 0.7, halfD: 0.7, height: 4.5, kind: 'pillar' },
    ],
    crystals: [
      { id: 'r1-k1', x: -3.5, z: 4.2 },
      { id: 'r1-k2', x: 3.5, z: 0.5 },
      { id: 'r1-k3', x: 0, z: -5.2 },
    ],
    stations: [
      {
        id: 'r1-s1',
        roomId: 1,
        order: 1,
        objectType: 'terminal',
        position: { x: -6.2, z: 2.5 },
        title: 'Terminal Log Pesan Terbuka',
        shortLabel: 'Terminal Log',
        problemFound: 'Pesan penting "UJIAN BESOK" terkirim sebagai teks terbuka tanpa disandikan.',
        causeExplanation:
          'Petugas mengira mengubah pesan menjadi format huruf besar atau kode Morse saja sudah aman, padahal itu hanya encoding, bukan enkripsi dengan kunci rahasia.',
        interactiveTool: 'none',
        cipherPreview: {
          plaintext: 'UJIAN BESOK',
          ciphertext: 'XMLDQ EHVRN',
          keyHint: 'Plaintext = pesan asli · Ciphertext = hasil enkripsi',
        },
        prompt:
          'Di layar log tertulis catatan asli "UJIAN BESOK" dan versi tersandi "XMLDQ EHVRN". Manakah penjelasan yang benar?',
        hint: 'Plaintext selalu dapat dibaca langsung, sedangkan enkripsi memerlukan kunci rahasia—berbeda dengan encoding.',
        options: [
          {
            id: 'r1-s1-a',
            label: '"UJIAN BESOK" adalah Plaintext, "XMLDQ EHVRN" adalah Ciphertext yang memakai kunci',
            isCorrect: true,
            simulationState: 'secure',
            simulationCaption: 'Identifikasi Data Berhasil · Status HIJAU',
            explanation:
              'Benar! Plaintext adalah data asli yang mudah dibaca, sedangkan ciphertext adalah bentuk tersandi hasil enkripsi dengan kunci.',
          },
          {
            id: 'r1-s1-b',
            label: '"XMLDQ EHVRN" adalah Plaintext dan mengubahnya ke kode Morse disebut enkripsi',
            isCorrect: false,
            simulationState: 'unprotected',
            simulationCaption: 'Konsep Tertukar · Status MERAH',
            explanation:
              'Kode Morse atau Base64 adalah encoding (mengubah format agar dibaca sistem), bukan enkripsi karena tidak memakai kunci rahasia.',
          },
          {
            id: 'r1-s1-c',
            label: 'Keduanya bebas dibaca siapa pun karena enkripsi tidak membutuhkan kunci',
            isCorrect: false,
            simulationState: 'breach_open',
            simulationCaption: 'Data Tidak Terlindungi · Status MERAH',
            explanation:
              'Tanpa kunci rahasia, pesan tidak terlindungi. Kunci adalah inti utama dari proses enkripsi dan dekripsi.',
          },
        ],
        reflectionSummary:
          'Enkripsi mengubah plaintext menjadi ciphertext dengan kunci rahasia. Berbeda dengan encoding yang hanya mengubah bentuk tampilan agar mudah dibaca mesin.',
      },
      {
        id: 'r1-s2',
        roomId: 1,
        order: 2,
        objectType: 'caesar_console',
        position: { x: 6.2, z: 1.5 },
        title: 'Konsol Enkripsi Sandi Caesar',
        shortLabel: 'Konsol Caesar',
        problemFound: 'Pesan kata sandi ruang dalam "RAHASIA" masih menunggu untuk dienkripsi sebelum dikirim.',
        causeExplanation:
          'Modul Sandi Caesar di konsol ini terhenti di posisi geser 0, sehingga plaintext belum berubah menjadi ciphertext.',
        interactiveTool: 'caesar_lab',
        cipherPreview: {
          plaintext: 'RAHASIA',
          keyHint: 'Gunakan Simulator Caesar di bawah: geser +3 ke kanan',
          defaultShift: 3,
        },
        prompt:
          'Enkripsikan plaintext "RAHASIA" dengan kunci geser +3 ke kanan menggunakan Sandi Caesar. Manakah ciphertext yang dihasilkan?',
        hint: 'Coba geser slider Simulator Caesar ke +3 pada kata RAHASIA: R->U, A->D, H->K...',
        options: [
          {
            id: 'r1-s2-a',
            label: 'QZGZRZH',
            isCorrect: false,
            simulationState: 'unprotected',
            simulationCaption: 'Arah Geser Salah (-1) · Status MERAH',
            explanation:
              'QZGZRZH menggeser huruf ke kiri (-1), bukan +3 ke kanan.',
          },
          {
            id: 'r1-s2-b',
            label: 'UDKDVLD',
            isCorrect: true,
            simulationState: 'secure',
            simulationCaption: 'Enkripsi Caesar +3 Aktif · Status HIJAU',
            explanation:
              'Tepat! Menggeser tiap huruf pada "RAHASIA" sejauh +3 langkah menghasilkan "UDKDVLD".',
          },
          {
            id: 'r1-s2-c',
            label: 'RAHASIA',
            isCorrect: false,
            simulationState: 'breach_open',
            simulationCaption: 'Pesan Masih Terbuka · Status MERAH',
            explanation:
              'Dengan geseran 0, pesan tetap berupa plaintext dan dapat langsung dibaca siapa saja.',
          },
        ],
        reflectionSummary:
          'Sandi Caesar menggeser setiap huruf sejauh jumlah kunci tertentu. Ingat: Sandi Caesar adalah contoh sederhana untuk belajar, bukan metode aman untuk data penting nyata.',
      },
      {
        id: 'r1-s3',
        roomId: 1,
        order: 3,
        objectType: 'access_gate',
        position: { x: -4.2, z: -6.2 },
        title: 'Panel Dekripsi Pintu Ruang 2',
        shortLabel: 'Panel Pintu',
        problemFound: 'Pintu menuju Ruang 2 terkunci dan menampilkan kode tersandi "GDWD" (Caesar +3).',
        causeExplanation:
          'Untuk membuka pintu, kamu harus melakukan dekripsi—membalikkan proses enkripsi dengan menggeser 3 langkah ke kiri (-3).',
        interactiveTool: 'caesar_lab',
        cipherPreview: {
          ciphertext: 'GDWD',
          keyHint: 'Dekripsi: geser mundur 3 langkah (-3) dari GDWD',
          defaultShift: 3,
        },
        prompt:
          'Ciphertext di panel pintu adalah "GDWD" (hasil enkripsi Caesar +3). Apakah plaintext asli untuk membuka pintu Ruang 2?',
        hint: 'Mundur 3 huruf dari G (F, E, D) dan dari D (C, B, A).',
        options: [
          {
            id: 'r1-s3-a',
            label: 'JAGA',
            isCorrect: false,
            simulationState: 'unprotected',
            simulationCaption: 'Arah Geser Keliru (+3 lagi) · Status MERAH',
            explanation:
              'JAGA adalah hasil geser +3 ke kanan, bukan dekripsi ke kiri (-3).',
          },
          {
            id: 'r1-s3-b',
            label: 'DATA',
            isCorrect: true,
            simulationState: 'secure',
            simulationCaption: 'Dekripsi Tepat! Pintu Ruang 2 Siap Dibuka · Status HIJAU',
            explanation:
              'Hebat! Menggeser "GDWD" mundur 3 langkah mengembalikannya menjadi plaintext "DATA".',
          },
          {
            id: 'r1-s3-c',
            label: 'KODE',
            isCorrect: false,
            simulationState: 'weak_key',
            simulationCaption: 'Plaintext Tidak Cocok · Status MERAH',
            explanation:
              'Jika "KODE" digeser +3 menjadi "NRGH", bukan "GDWD".',
          },
        ],
        reflectionSummary:
          'Dekripsi membalikkan ciphertext kembali menjadi plaintext menggunakan kunci yang sama. Tanpa kunci yang sesuai, isi pesan tidak bisa dibuka dengan benar.',
      },
    ],
  },
  {
    id: 2,
    codeName: 'RUANG 2',
    title: 'Ruang Brankas Kunci',
    subtitle: 'Kekuatan Kunci Enkripsi & Kerahasiaan Kunci',
    topicSummary: 'Kunci Lemah vs Kuat, Substitusi Huruf, dan Menjaga Kerahasiaan Kunci',
    introBrief:
      'Selamat datang di Ruang Brankas Kunci! Di sini ditemukan kunci enkripsi yang mudah ditebak dan ditempel di tempat terbuka. Perbaiki 3 perangkat brankas untuk mengamankan Ruang 2.',
    roomWidth: 20,
    roomDepth: 22,
    spawnPos: { x: 0, z: 5.2 },
    exitDoorPos: { x: 0, z: -10.3 },
    themeColor: '#8b5cf6',
    accentHex: 0x8b5cf6,
    floorHex: 0x130e29,
    obstacles: [
      { id: 'r2-v1', x: -3.8, z: 0.2, halfW: 1.1, halfD: 1.1, height: 2.2, kind: 'vault_block' },
      { id: 'r2-v2', x: 3.8, z: 0.2, halfW: 1.1, halfD: 1.1, height: 2.2, kind: 'vault_block' },
    ],
    crystals: [
      { id: 'r2-k1', x: 0, z: 2.8 },
      { id: 'r2-k2', x: -6.8, z: -1.5 },
      { id: 'r2-k3', x: 6.8, z: -4.2 },
    ],
    stations: [
      {
        id: 'r2-s1',
        roomId: 2,
        order: 1,
        objectType: 'terminal',
        position: { x: -6.2, z: 3.8 },
        title: 'Papan Catatan Kunci Lemah',
        shortLabel: 'Catatan Kunci',
        problemFound: 'Brankas cadangan memakai kunci "1234" dan ditulis di catatan terbuka.',
        causeExplanation:
          'Kunci pendek berpola mudah ditebak dengan sangat cepat oleh sistem otomatis maupun orang lain.',
        interactiveTool: 'key_meter',
        cipherPreview: {
          plaintext: '1234',
          keyHint: 'Uji kekuatan kunci di Penguji Kekuatan Kunci di bawah!',
        },
        prompt:
          'Mengapa kunci enkripsi yang kuat harus panjang dan tidak memakai pola mudah ditebak seperti "1234" atau tanggal lahir?',
        hint: 'Kunci pendek dan berpola bisa dicoba berulang kali hingga terbuka dalam hitungan detik.',
        options: [
          {
            id: 'r2-s1-a',
            label: 'Karena kunci pendek dan berpola sangat mudah ditebak sehingga perlindungan enkripsi gagal',
            isCorrect: true,
            simulationState: 'secure',
            simulationCaption: 'Analisis Kelemahan Tepat · Status HIJAU',
            explanation:
              'Benar! Kunci yang kuat harus panjang, acak, dan memadukan huruf besar, kecil, angka, serta simbol.',
          },
          {
            id: 'r2-s1-b',
            label: 'Karena kunci pendek membuat teks terlihat terlalu panjang di layar komputer',
            isCorrect: false,
            simulationState: 'weak_key',
            simulationCaption: 'Alasan Kurang Tepat · Status MERAH',
            explanation:
              'Masalah utama kunci lemah bukan tampilan teks, melainkan mudahnya kunci tersebut ditebak.',
          },
          {
            id: 'r2-s1-c',
            label: 'Kunci "1234" sebenarnya aman asalkan hurufnya diganti menjadi huruf kapital',
            isCorrect: false,
            simulationState: 'breach_open',
            simulationCaption: 'Kunci Tetap Lemah · Status MERAH',
            explanation:
              'Angka berurutan seperti 1234 tetap termasuk pola paling mudah ditebak.',
          },
        ],
        reflectionSummary:
          'Kunci enkripsi menentukan seberapa kuat perlindungan data. Hindari pola umum, nama kelas, atau tanggal lahir sebagai kunci.',
      },
      {
        id: 'r2-s2',
        roomId: 2,
        order: 2,
        objectType: 'vault',
        position: { x: 6.2, z: 3.2 },
        title: 'Brankas Substitusi Huruf',
        shortLabel: 'Brankas Substitusi',
        problemFound: 'Brankas arsip memerlukan kunci substitusi yang sesuai aturan peta huruf.',
        causeExplanation:
          'Berbeda dari geser berurutan (Caesar), substitusi huruf mengganti setiap huruf dengan huruf pengganti tertentu sesuai tabel peta rahasia.',
        interactiveTool: 'none',
        cipherPreview: {
          plaintext: 'LAB',
          keyHint: 'Tabel peta: L -> P, A -> M, B -> Z',
        },
        prompt:
          'Dengan aturan substitusi L -> P, A -> M, B -> Z, apakah hasil enkripsi kata "LAB"? Manakah pernyataan tambahan yang juga benar?',
        hint: 'Cocokkan huruf demi huruf: L menjadi P, A menjadi M, B menjadi Z.',
        options: [
          {
            id: 'r2-s2-a',
            label: 'Hasilnya "PMZ", dan tabel kunci substitusi wajib dijaga kerahasiaannya',
            isCorrect: true,
            simulationState: 'secure',
            simulationCaption: 'Brankas Substitusi Terkunci Aman · Status HIJAU',
            explanation:
              'Tepat! "LAB" berubah menjadi "PMZ", dan tabel kunci rahasia tidak boleh dibagikan ke pihak tak berwenang.',
          },
          {
            id: 'r2-s2-b',
            label: 'Hasilnya "ODE", dan tabel kunci boleh ditempel di dinding laboratorium',
            isCorrect: false,
            simulationState: 'shared_key',
            simulationCaption: 'Kunci Terbuka & Hasil Salah · Status MERAH',
            explanation:
              '"ODE" adalah hasil Caesar +3, dan menempelkan kunci di dinding membuat siapa saja bisa membuka brankas.',
          },
          {
            id: 'r2-s2-c',
            label: 'Hasilnya "PMZ", lalu tabel kunci dikirim ke grup obrolan umum agar tidak lupa',
            isCorrect: false,
            simulationState: 'shared_key',
            simulationCaption: 'Kebocoran Kunci di Ruang Publik · Status MERAH',
            explanation:
              'Meskipun hasil enkripsinya benar, membagikan kunci di grup umum langsung merusak kerahasiaan data.',
          },
        ],
        reflectionSummary:
          'Substitusi huruf memetakan tiap huruf ke huruf lain sesuai tabel rahasia. Kunci enkripsi tidak berguna jika kuncinya sendiri dibocorkan.',
      },
      {
        id: 'r2-s3',
        roomId: 2,
        order: 3,
        objectType: 'access_gate',
        position: { x: 0, z: -5.8 },
        title: 'Generator Penyimpanan Kunci Aman',
        shortLabel: 'Penyimpan Kunci',
        problemFound: 'Kunci dekripsi tersimpan dalam satu folder yang sama dengan dokumen terenkripsi.',
        causeExplanation:
          'Menyimpan kunci bersama data terenkripsi ibarat mengunci brankas lalu menaruh anak kuncinya di atas pintu brankas.',
        interactiveTool: 'key_meter',
        cipherPreview: {
          ciphertext: 'Folder_Umum / [data.enc + kunci.txt]',
          keyHint: 'Pisahkan lokasi kunci & pilih kombinasi kunci kuat',
        },
        prompt:
          'Tindakan mana yang benar untuk memulihkan sistem penyimpanan kunci sebelum masuk ke Ruang 3?',
        hint: 'Pilih kunci yang kuat sekaligus pisahkan penyimpanannya dari data terenkripsi.',
        options: [
          {
            id: 'r2-s3-a',
            label: 'Mengganti ke kunci acak yang kuat dan menyimpannya terpisah dari data terenkripsi',
            isCorrect: true,
            simulationState: 'secure',
            simulationCaption: 'Penyimpanan Kunci Pulih · Pintu Ruang 3 Terbuka!',
            explanation:
              'Luar biasa! Memakai kunci kuat dan menyimpannya terpisah di ruang khusus menjaga seluruh data tetap aman.',
          },
          {
            id: 'r2-s3-b',
            label: 'Tetap menaruh kunci di folder yang sama, hanya mengubah nama filenya menjadi "bukan_kunci.txt"',
            isCorrect: false,
            simulationState: 'breach_open',
            simulationCaption: 'Kunci Tetap Mudah Ditemukan · Status MERAH',
            explanation:
              'Mengubah nama file tidak mengamankan kunci jika masih berada di lokasi terbuka bersama data.',
          },
          {
            id: 'r2-s3-c',
            label: 'Menghapus semua kunci tanpa cadangan aman sehingga petugas berhak pun tidak bisa membuka data',
            isCorrect: false,
            simulationState: 'unprotected',
            simulationCaption: 'Sistem Tidak Dapat Dipulihkan · Status MERAH',
            explanation:
              'Petugas yang berhak tetap memerlukan kunci yang disimpan secara aman agar data dapat digunakan saat dibutuhkan.',
          },
        ],
        reflectionSummary:
          'Kunci rahasia harus kuat, tidak mudah ditebak, dan selalu disimpan terpisah dari data yang dilindunginya.',
      },
    ],
  },
  {
    id: 3,
    codeName: 'RUANG 3',
    title: 'Ruang Arsip Data Siswa',
    subtitle: 'Perlindungan Data Rahasia, Autentikasi & Pembatasan Akses',
    topicSummary: 'Data Sensitif SMP, Pembatasan Akses, dan Autentikasi Berlapis',
    introBrief:
      'Kamu memasuki Ruang Arsip Data Siswa! Data nilai rapor, akun siswa, dan pesan pribadi berada di server tanpa pembatasan akses. Amankan 3 konsol arsip di ruangan ini.',
    roomWidth: 20,
    roomDepth: 22,
    spawnPos: { x: 0, z: 5.2 },
    exitDoorPos: { x: 0, z: -10.3 },
    themeColor: '#3b82f6',
    accentHex: 0x3b82f6,
    floorHex: 0x09162d,
    obstacles: [
      { id: 'r3-sb1', x: -7.2, z: -1.0, halfW: 1.0, halfD: 2.6, height: 2.8, kind: 'server_bank' },
      { id: 'r3-sb2', x: 7.2, z: -1.0, halfW: 1.0, halfD: 2.6, height: 2.8, kind: 'server_bank' },
    ],
    crystals: [
      { id: 'r3-k1', x: -3.2, z: 3.5 },
      { id: 'r3-k2', x: 3.2, z: -2.0 },
      { id: 'r3-k3', x: 0, z: -6.8 },
    ],
    stations: [
      {
        id: 'r3-s1',
        roomId: 3,
        order: 1,
        objectType: 'server_rack',
        position: { x: -4.2, z: 0.5 },
        title: 'Server Arsip Nilai & Akun',
        shortLabel: 'Server Nilai',
        problemFound: 'Berkas rapor siswa, nomor induk, dan akun sekolah dikirim tanpa proteksi enkripsi.',
        causeExplanation:
          'Banyak orang mengira data sekolah tidak penting, padahal identitas siswa dan nilai adalah data pribadi sensitif.',
        interactiveTool: 'none',
        cipherPreview: {
          plaintext: 'Rapor_Kelas_8A + Akun_Siswa',
          keyHint: 'Kenali data sensitif yang wajib dilindungi',
        },
        prompt:
          'Manakah kelompok data di sekolah yang wajib dilindungi kerahasiaannya dengan enkripsi dan kontrol akses?',
        hint: 'Pilih data yang berkaitan dengan identitas pribadi, akun, pesan pribadi, dan hasil belajar siswa.',
        options: [
          {
            id: 'r3-s1-a',
            label: 'Jadwal upacara bendera di papan pengumuman sekolah',
            isCorrect: false,
            simulationState: 'unprotected',
            simulationCaption: 'Bukan Data Rahasia · Status MERAH',
            explanation:
              'Pengumuman umum sekolah memang dibuat untuk dibaca semua warga sekolah.',
          },
          {
            id: 'r3-s1-b',
            label: 'Nilai rapor, kata sandi akun, pesan pribadi, dan data identitas lengkap siswa',
            isCorrect: true,
            simulationState: 'secure',
            simulationCaption: 'Klasifikasi Data Sensitif Tepat · Status HIJAU',
            explanation:
              'Benar! Data pribadi, akun, nilai, dan pesan rahasia wajib dilindungi agar tidak disalahgunakan.',
          },
          {
            id: 'r3-s1-c',
            label: 'Daftar menu makanan di kantin sekolah',
            isCorrect: false,
            simulationState: 'unprotected',
            simulationCaption: 'Bukan Data Sensitif · Status MERAH',
            explanation:
              'Menu kantin bersifat terbuka untuk umum, berbeda dengan data pribadi siswa.',
          },
        ],
        reflectionSummary:
          'Langkah pertama melindungi data adalah mengenali mana data publik dan mana data sensitif yang wajib dijaga kerahasiaannya.',
      },
      {
        id: 'r3-s2',
        roomId: 3,
        order: 2,
        objectType: 'access_gate',
        position: { x: 4.2, z: 0.5 },
        title: 'Gerbang Autentikasi & Hak Akses',
        shortLabel: 'Gerbang Akses',
        problemFound: 'File sudah terenkripsi, tetapi semua akun tamu bisa masuk dan mengunduh arsip sesuka hati.',
        causeExplanation:
          'Enkripsi saja tidak cukup jika sistem belum memeriksa identitas pengguna (autentikasi) dan membatasi hak aksesnya.',
        interactiveTool: 'none',
        cipherPreview: {
          ciphertext: 'Status: Terenkripsi, tapi Tanpa Login & Pembatasan Peran',
          keyHint: 'Autentikasi = bukti identitas · Hak Akses = batas wewenang',
        },
        prompt:
          'Mengapa enkripsi perlu dilengkapi dengan autentikasi dan pembatasan akses?',
        hint: 'Setiap pengguna seharusnya hanya boleh mengakses data yang memang menjadi haknya setelah login terverifikasi.',
        options: [
          {
            id: 'r3-s2-a',
            label: 'Agar hanya pengguna yang identitasnya terverifikasi yang dapat melihat data sesuai haknya',
            isCorrect: true,
            simulationState: 'secure',
            simulationCaption: 'Kontrol Akses Aktif · Status HIJAU',
            explanation:
              'Tepat! Autentikasi memastikan siapa penggunanya, dan pembatasan akses mencegah akun tak berwenang membuka data orang lain.',
          },
          {
            id: 'r3-s2-b',
            label: 'Agar siswa bisa melihat dan mengubah nilai teman sekelasnya kapan saja',
            isCorrect: false,
            simulationState: 'breach_open',
            simulationCaption: 'Pelanggaran Privasi Data · Status MERAH',
            explanation:
              'Setiap siswa hanya berhak melihat data miliknya sendiri, bukan mengubah data orang lain.',
          },
          {
            id: 'r3-s2-c',
            label: 'Karena jika sudah login, kita tidak perlu lagi menjaga kata sandi atau logout',
            isCorrect: false,
            simulationState: 'shared_key',
            simulationCaption: 'Kebiasaan Digital Berisiko · Status MERAH',
            explanation:
              'Kebiasaan seperti logout di komputer lab bersama tetap sangat penting untuk mencegah penyalahgunaan akun.',
          },
        ],
        reflectionSummary:
          'Perlindungan data yang baik memadukan enkripsi, autentikasi yang benar, dan pembatasan hak akses.',
      },
      {
        id: 'r3-s3',
        roomId: 3,
        order: 3,
        objectType: 'terminal',
        position: { x: 0, z: -3.8 },
        title: 'Konsol Audit Pengiriman Arsip',
        shortLabel: 'Audit Arsip',
        problemFound: 'Saat memakai komputer lab sekolah bersama, siswa lupa keluar dari akun rapor.',
        causeExplanation:
          'Meskipun arsip terenkripsi di server, sesi login yang tertinggal terbuka membuat orang berikutnya bisa mengakses data tersebut.',
        interactiveTool: 'none',
        cipherPreview: {
          plaintext: 'Sesi Login Aktif di Komputer Bersama',
          keyHint: 'Kebiasaan aman menjaga akun & data',
        },
        prompt:
          'Manakah kebiasaan keamanan digital yang tepat saat mengakses data penting di komputer sekolah?',
        hint: 'Selalu pastikan akun tidak tertinggal dalam kondisi login saat meninggalkan perangkat.',
        options: [
          {
            id: 'r3-s3-a',
            label: 'Mengenkripsi dokumen penting, tidak membagikan kata sandi, dan selalu logout setelah selesai',
            isCorrect: true,
            simulationState: 'secure',
            simulationCaption: 'Arsip Siswa Terlindungi · Pintu Ruang 4 Terbuka!',
            explanation:
              'Sempurna! Kebiasaan logout, menjaga kata sandi, dan melindungi dokumen mengamankan seluruh arsip siswa.',
          },
          {
            id: 'r3-s3-b',
            label: 'Menyimpan kata sandi secara otomatis di browser komputer umum agar cepat masuk lagi',
            isCorrect: false,
            simulationState: 'breach_open',
            simulationCaption: 'Akun Rawan Dibuka Orang Lain · Status MERAH',
            explanation:
              'Menyimpan sandi di browser komputer umum membuat pengguna berikutnya bisa langsung masuk ke akunmu.',
          },
          {
            id: 'r3-s3-c',
            label: 'Membiarkan tab akun terbuka karena layar akan mati sendiri nanti',
            isCorrect: false,
            simulationState: 'unprotected',
            simulationCaption: 'Sesi Login Masih Aktif · Status MERAH',
            explanation:
              'Selama belum logout, orang lain tetap dapat mengakses akun tersebut dengan cepat.',
          },
        ],
        reflectionSummary:
          'Teknologi enkripsi bekerja optimal jika didukung oleh kebiasaan pengguna yang bertanggung jawab saat memakai perangkat bersama.',
      },
    ],
  },
  {
    id: 4,
    codeName: 'RUANG 4',
    title: 'Ruang Simulasi Keamanan',
    subtitle: 'Mengenali Kelemahan Keamanan Data (Simulasi Aman)',
    topicSummary: 'Password Lemah, Kunci di Tempat Terbuka, dan Berbagi Info Autentikasi',
    introBrief:
      'Ruang 4 menampilkan simulasi aman tiga celah keamanan yang sering terjadi. Tidak ada tutorial peretasan—tugasmu adalah membaca indikator MERAH dan mengubahnya menjadi HIJAU dengan solusi yang tepat!',
    roomWidth: 20,
    roomDepth: 22,
    spawnPos: { x: 0, z: 5.2 },
    exitDoorPos: { x: 0, z: -10.3 },
    themeColor: '#f59e0b',
    accentHex: 0xf59e0b,
    floorHex: 0x1c1218,
    obstacles: [
      { id: 'r4-desk1', x: -5.8, z: -0.5, halfW: 1.3, halfD: 0.9, height: 1.0, kind: 'desk' },
      { id: 'r4-desk2', x: 5.8, z: -0.5, halfW: 1.3, halfD: 0.9, height: 1.0, kind: 'desk' },
    ],
    crystals: [
      { id: 'r4-k1', x: -3.5, z: 4.5 },
      { id: 'r4-k2', x: 3.5, z: 4.5 },
      { id: 'r4-k3', x: 0, z: -1.5 },
    ],
    stations: [
      {
        id: 'r4-s1',
        roomId: 4,
        order: 1,
        objectType: 'terminal',
        position: { x: -5.8, z: 2.0 },
        title: 'Simulator 1: Kata Sandi Lemah',
        shortLabel: 'Simulasi Sandi',
        problemFound: 'Indikator MERAH: Akun fiktif "siswa_lab" memakai sandi "123456".',
        causeExplanation:
          'Sandi sederhana yang mudah ditebak menjadi celah paling umum yang menyebabkan kebocoran akun dalam simulasi.',
        interactiveTool: 'key_meter',
        cipherPreview: {
          plaintext: '123456',
          ciphertext: 'SIMULASI: BERISIKO (MERAH)',
          keyHint: 'Uji perbedaan sandi lemah vs sandi kuat di alat penguji!',
        },
        prompt:
          'Dalam simulasi fiktif ini, indikator menyala MERAH karena sandi terlalu mudah ditebak. Perbaikan manakah yang membuat indikator menjadi HIJAU?',
        hint: 'Ganti kata sandi lemah dengan kombinasi panjang dan unik.',
        options: [
          {
            id: 'r4-s1-a',
            label: 'Mengubah sandi menjadi kombinasi unik yang panjang (huruf besar, kecil, angka, simbol)',
            isCorrect: true,
            simulationState: 'secure',
            simulationCaption: 'Indikator MERAH -> HIJAU: Akun Fiktif Aman!',
            explanation:
              'Benar! Sandi yang kuat dan unik sulit ditebak sehingga akun fiktif terlindungi.',
          },
          {
            id: 'r4-s1-b',
            label: 'Mengganti sandi menjadi "654321" agar berbeda dari sebelumnya',
            isCorrect: false,
            simulationState: 'weak_key',
            simulationCaption: 'Indikator MERAH: Pola Urutan Tetap Lemah',
            explanation:
              'Urutan terbalik seperti 654321 tetap sangat mudah ditebak.',
          },
          {
            id: 'r4-s1-c',
            label: 'Memakai tanggal lahir sendiri agar tidak pernah lupa',
            isCorrect: false,
            simulationState: 'weak_key',
            simulationCaption: 'Indikator MERAH: Informasi Pribadi Mudah Ditebak',
            explanation:
              'Tanggal lahir sering diketahui teman atau media sosial sehingga tidak aman dijadikan sandi.',
          },
        ],
        reflectionSummary:
          'Simulasi membuktikan bahwa kata sandi pendek dan berpola mudah sekali ditebak. Gunakan kombinasi panjang dan unik untuk setiap akun penting.',
      },
      {
        id: 'r4-s2',
        roomId: 4,
        order: 2,
        objectType: 'server_rack',
        position: { x: 5.8, z: 2.0 },
        title: 'Simulator 2: Kunci Bersama Data',
        shortLabel: 'Simulasi Kunci',
        problemFound: 'Indikator MERAH: Sistem simulasi mendeteksi kunci dekripsi diletakkan tepat di samping data terenkripsi.',
        causeExplanation:
          'Meskipun algoritma enkripsi sudah kuat, kebocoran lokasi kunci membuat pihak tanpa izin dapat langsung membuka datanya.',
        interactiveTool: 'none',
        cipherPreview: {
          ciphertext: 'SIMULASI: KUNCI TERPAMPANG DI FOLDER PUBLIK',
          keyHint: 'Lindungi & pisahkan kunci dari data',
        },
        prompt:
          'Apa penyebab utama data fiktif tetap terbaca pada simulasi ini, dan bagaimana mengatasinya?',
        hint: 'Kunci tidak boleh diletakkan bersama file data di tempat terbuka.',
        options: [
          {
            id: 'r4-s2-a',
            label: 'Karena kunci disimpan bersama data di tempat terbuka; solusinya simpan kunci secara terpisah dan privat',
            isCorrect: true,
            simulationState: 'secure',
            simulationCaption: 'Indikator MERAH -> HIJAU: Kebocoran Kunci Ditutup!',
            explanation:
              'Tepat! Memisahkan kunci dan menjaga kerahasiaannya memulihkan perlindungan enkripsi.',
          },
          {
            id: 'r4-s2-b',
            label: 'Karena warna folder kurang gelap sehingga mudah terlihat',
            isCorrect: false,
            simulationState: 'unprotected',
            simulationCaption: 'Indikator MERAH: Masalah Bukan Tampilan Folder',
            explanation:
              'Keamanan ditentukan oleh cara penyimpanan kunci dan pembatasan akses, bukan warna ikon folder.',
          },
          {
            id: 'r4-s2-c',
            label: 'Solusinya tidak usah memakai enkripsi sama sekali agar tidak repot menyimpan kunci',
            isCorrect: false,
            simulationState: 'breach_open',
            simulationCaption: 'Indikator MERAH: Data Terbuka Tanpa Enkripsi',
            explanation:
              'Menghapus enkripsi justru membuat semua data dapat langsung dibaca tanpa perlindungan apa pun.',
          },
        ],
        reflectionSummary:
          'Kerahasiaan kunci sama pentingnya dengan enkripsi itu sendiri. Jangan pernah menyimpan kunci bersama data di ruang terbuka.',
      },
      {
        id: 'r4-s3',
        roomId: 4,
        order: 3,
        objectType: 'access_gate',
        position: { x: 0, z: -5.8 },
        title: 'Simulator 3: Berbagi Kode Autentikasi',
        shortLabel: 'Simulasi OTP',
        problemFound: 'Indikator MERAH: Pesan tiruan meminta kode verifikasi (OTP) dengan alasan "perbaikan mendadak".',
        causeExplanation:
          'Banyak kasus penyalahgunaan akun bukan karena enkripsi rusak, melainkan karena pengguna tertipu lalu membagikan kode rahasia sendiri.',
        interactiveTool: 'none',
        cipherPreview: {
          plaintext: 'Pesan Mencurigakan: "Kirim kode OTP kamu sekarang!"',
          keyHint: 'Jaga kerahasiaan kode verifikasi & OTP',
        },
        prompt:
          'Jika ada pesan mendadak yang meminta kode verifikasi (OTP) atau kata sandi akunmu, tindakan aman apa yang harus diambil?',
        hint: 'Petugas resmi tidak pernah meminta kode rahasia OTP atau kata sandi pribadimu.',
        options: [
          {
            id: 'r4-s3-a',
            label: 'Menolak membagikan kode rahasia, memverifikasi lewat saluran resmi, dan menjaga kerahasiaan akun',
            isCorrect: true,
            simulationState: 'secure',
            simulationCaption: 'Indikator MERAH -> HIJAU: Ancaman Berhasil Dicegah!',
            explanation:
              'Hebat! Menolak berbagi kode OTP atau kata sandi melindungi akunmu dari penyalahgunaan.',
          },
          {
            id: 'r4-s3-b',
            label: 'Langsung mengirim kode karena pengirim mengaku sebagai petugas',
            isCorrect: false,
            simulationState: 'shared_key',
            simulationCaption: 'Indikator MERAH: Akun Diambil Alih!',
            explanation:
              'Mengirim OTP kepada orang lain memberikan akses penuh atas akunmu kepada pihak tersebut.',
          },
          {
            id: 'r4-s3-c',
            label: 'Mengirim separuh digit kode saja di grup obrolan agar dianggap membantu',
            isCorrect: false,
            simulationState: 'shared_key',
            simulationCaption: 'Indikator MERAH: Info Autentikasi Tetap Bocor',
            explanation:
              'Kode autentikasi bersifat rahasia pribadi dan tidak boleh dibagikan sebagian maupun seluruhnya.',
          },
        ],
        reflectionSummary:
          'Keamanan digital bergantung pada teknologi sekaligus kewaspadaan kita menjaga kata sandi dan kode verifikasi pribadi.',
      },
    ],
  },
  {
    id: 5,
    codeName: 'RUANG 5',
    title: 'Ruang Inti Cyber Lab',
    subtitle: 'Evaluasi Menyeluruh & Pemulihan Sistem Utama',
    topicSummary: 'Integrasi Enkripsi, Kekuatan Kunci, dan Perlindungan Akses Menyeluruh',
    introBrief:
      'Inilah Ruang Inti Cyber Lab! Tiga Pilar Inti Sistem padam dan harus dinyalakan menggunakan seluruh pengetahuan dari Ruang 1 sampai Ruang 4. Nyalakan ketiga pilar untuk memulihkan seluruh Cyber Lab!',
    roomWidth: 22,
    roomDepth: 24,
    spawnPos: { x: 0, z: 6.0 },
    exitDoorPos: { x: 0, z: -11.3 },
    themeColor: '#10b981',
    accentHex: 0x10b981,
    floorHex: 0x071a18,
    obstacles: [
      { id: 'r5-core', x: 0, z: -0.5, halfW: 1.7, halfD: 1.7, height: 1.8, kind: 'holotable' },
    ],
    crystals: [
      { id: 'r5-k1', x: -4.8, z: 4.5 },
      { id: 'r5-k2', x: 4.8, z: 4.5 },
      { id: 'r5-k3', x: 0, z: -5.2 },
    ],
    stations: [
      {
        id: 'r5-s1',
        roomId: 5,
        order: 1,
        objectType: 'core_pillar',
        position: { x: -6.2, z: 0.5 },
        title: 'Pilar Inti 1: Enkripsi Data Rahasia',
        shortLabel: 'Pilar Inti 1',
        problemFound: 'Pilar Inti 1 padam karena paket data inti "KUNCI" masih terbaca langsung.',
        causeExplanation:
          'Pesan sensitif perlu disandikan sebelum dikirim melintasi jaringan laboratorium.',
        interactiveTool: 'caesar_lab',
        cipherPreview: {
          plaintext: 'KUNCI',
          keyHint: 'Uji enkripsi Caesar +3 pada kata KUNCI',
          defaultShift: 3,
        },
        prompt:
          'Untuk mengaktifkan Pilar Inti 1, enkripsikan pesan rahasia "KUNCI" dengan Sandi Caesar +3. Manakah ciphertext yang benar?',
        hint: 'K->N, U->X, N->Q, C->F, I->L. Coba cek di Simulator Caesar!',
        options: [
          {
            id: 'r5-s1-a',
            label: 'NXQFL',
            isCorrect: true,
            simulationState: 'secure',
            simulationCaption: 'Pilar Inti 1 Menyala HIJAU! Paket Terenkripsi',
            explanation:
              'Tepat! "KUNCI" digeser +3 huruf menjadi "NXQFL".',
          },
          {
            id: 'r5-s1-b',
            label: 'K-U-N-C-I',
            isCorrect: false,
            simulationState: 'unprotected',
            simulationCaption: 'Pilar Inti 1 Gagal · Status MERAH',
            explanation:
              'Menambahkan tanda hubung bukan enkripsi dan tidak memakai kunci karena teks masih langsung terbaca.',
          },
          {
            id: 'r5-s1-c',
            label: 'KUNCI',
            isCorrect: false,
            simulationState: 'breach_open',
            simulationCaption: 'Data Rahasia Terbuka · Status MERAH',
            explanation:
              'Membiarkan teks sebagai plaintext membuat pesan dapat dibaca siapa pun.',
          },
        ],
        reflectionSummary:
          'Pilar 1 aktif! Kamu sudah menguasai perubahan plaintext menjadi ciphertext secara tepat.',
      },
      {
        id: 'r5-s2',
        roomId: 5,
        order: 2,
        objectType: 'core_pillar',
        position: { x: 6.2, z: 0.5 },
        title: 'Pilar Inti 2: Kunci Kuat & Enkripsi Tepat',
        shortLabel: 'Pilar Inti 2',
        problemFound: 'Pilar Inti 2 membutuhkan pemilihan standar perlindungan data nyata yang bertanggung jawab.',
        causeExplanation:
          'Sandi Caesar hanya untuk belajar konsep dasar; data penting nyata memerlukan enkripsi modern dan kunci yang dijaga.',
        interactiveTool: 'none',
        cipherPreview: {
          keyHint: 'Gabungkan enkripsi kuat, kunci privat, dan akses terbatas',
        },
        prompt:
          'Manakah strategi terbaik untuk melindungi seluruh basis data utama Cyber Lab secara nyata?',
        hint: 'Ingat bahwa enkripsi harus dipasangkan dengan kunci kuat yang dijaga serta pembatasan akses.',
        options: [
          {
            id: 'r5-s2-a',
            label: 'Memakai Sandi Caesar +3 saja dan memajang kuncinya di beranda situs',
            isCorrect: false,
            simulationState: 'weak_key',
            simulationCaption: 'Pilar Inti 2 Gagal: Terlalu Lemah · Status MERAH',
            explanation:
              'Sandi Caesar mudah ditebak untuk data nyata, dan memajang kunci di tempat publik membocorkan seluruh data.',
          },
          {
            id: 'r5-s2-b',
            label: 'Enkripsi modern yang tepat + kunci kuat yang dijaga terpisah + autentikasi & pembatasan akses',
            isCorrect: true,
            simulationState: 'secure',
            simulationCaption: 'Pilar Inti 2 Menyala HIJAU! Pertahanan Berlapis Aktif',
            explanation:
              'Luar biasa! Menggabungkan enkripsi kuat, kerahasiaan kunci, dan pembatasan akses adalah kunci perlindungan data.',
          },
          {
            id: 'r5-s2-c',
            label: 'Mengubah semua tulisan menjadi huruf kecil (encoding sederhana)',
            isCorrect: false,
            simulationState: 'unprotected',
            simulationCaption: 'Hanya Mengubah Tampilan Teks · Status MERAH',
            explanation:
              'Mengubah huruf besar/kecil bukanlah enkripsi dan tidak melindungi kerahasiaan data.',
          },
        ],
        reflectionSummary:
          'Pilar 2 aktif! Perlindungan data nyata selalu memerlukan kombinasi enkripsi modern, kunci rahasia yang kuat, dan hak akses yang tepat.',
      },
      {
        id: 'r5-s3',
        roomId: 5,
        order: 3,
        objectType: 'core_pillar',
        position: { x: 0, z: -7.6 },
        title: 'Pilar Inti 3: Pemulihan Sistem Utama',
        shortLabel: 'Pemulihan Utama',
        problemFound: 'Audit terakhir masih mencatat 2 kelemahan: kunci cadangan di folder terbuka & verifikasi akun belum wajib.',
        causeExplanation:
          'Semua pintu dan inti sistem hanya dapat dipulihkan jika kedua celah ini ditutup secara bersamaan.',
        interactiveTool: 'none',
        cipherPreview: {
          ciphertext: 'STATUS SISTEM: MENUNGGU PEMULIHAN AKHIR',
          keyHint: 'Pisahkan kunci cadangan & wajibkan autentikasi',
        },
        prompt:
          'Apa tindakan terakhir untuk menyalakan Pilar Inti 3 dan memulihkan seluruh Cyber Lab?',
        hint: 'Perbaiki kedua kelemahan pengelolaan kunci dan verifikasi identitas sekaligus.',
        options: [
          {
            id: 'r5-s3-a',
            label: 'Memisahkan penyimpanan kunci cadangan, mewajibkan autentikasi terverifikasi, dan membatasi akses per peran',
            isCorrect: true,
            simulationState: 'secure',
            simulationCaption: 'SELURUH PILAR INTI PULIH! Gerbang Kemenangan Terbuka!',
            explanation:
              'Sempurna! Semua kelemahan telah diperbaiki dan sistem utama Cyber Lab kembali pulih sepenuhnya!',
          },
          {
            id: 'r5-s3-b',
            label: 'Mematikan monitor laboratorium agar data tidak terlihat dari luar ruangan',
            isCorrect: false,
            simulationState: 'unprotected',
            simulationCaption: 'Kelemahan Sistem Belum Diperbaiki · Status MERAH',
            explanation:
              'Masalahnya berada pada penyimpanan kunci dan kontrol akses digital, bukan layar monitor.',
          },
          {
            id: 'r5-s3-c',
            label: 'Membagikan kata sandi admin ke seluruh anggota agar mudah masuk bersamaan',
            isCorrect: false,
            simulationState: 'shared_key',
            simulationCaption: 'Risiko Penyalahgunaan Akun Meningkat · Status MERAH',
            explanation:
              'Berbagi sandi admin menghilangkan pembatasan akses dan menyulitkan pelacakan keamanan.',
          },
        ],
        reflectionSummary:
          'Data rahasia tidak cukup hanya disembunyikan. Data harus dilindungi dengan enkripsi yang tepat, kunci yang dijaga, dan akses yang dibatasi.',
      },
    ],
  },
];

export const LEARNING_MATERIALS: LearningMaterialItem[] = [
  {
    id: 'mat-enkripsi',
    title: 'Pengertian Enkripsi',
    category: 'Dasar Kriptografi',
    summary: 'Mengubah data yang mudah dibaca menjadi kode rahasia.',
    explanation:
      'Enkripsi adalah proses mengubah data asli yang dapat dibaca menjadi bentuk acak atau tersandi sehingga tidak mudah dipahami oleh orang yang tidak memiliki izin.',
    smpExample:
      'Bayangkan kamu menulis catatan tugas kelompok lalu menggeser semua hurufnya menggunakan aturan rahasia sebelum dikirim ke teman satu tim.',
  },
  {
    id: 'mat-dekripsi',
    title: 'Pengertian Dekripsi',
    category: 'Dasar Kriptografi',
    summary: 'Mengembalikan data tersandi menjadi tulisan asli.',
    explanation:
      'Dekripsi adalah kebalikan dari enkripsi, yaitu proses mengubah kembali data tersandi (ciphertext) menjadi data asli (plaintext) menggunakan kunci yang sesuai.',
    smpExample:
      'Temanmu menerima pesan "UDKDVLD" lalu menggeser setiap huruf mundur 3 langkah sehingga terbaca kembali menjadi "RAHASIA".',
  },
  {
    id: 'mat-plain-cipher',
    title: 'Plaintext dan Ciphertext',
    category: 'Dasar Kriptografi',
    summary: 'Dua wujud pesan sebelum dan sesudah dienkripsi.',
    explanation:
      'Plaintext adalah pesan atau data asli yang masih bisa dibaca secara langsung. Ciphertext adalah hasil enkripsi dari plaintext yang tampak acak bagi pihak tanpa kunci.',
    smpExample:
      'Plaintext: "NILAI 95" -> setelah dienkripsi menjadi Ciphertext: "QLODL 95".',
  },
  {
    id: 'mat-kunci',
    title: 'Kunci Enkripsi',
    category: 'Kunci & Algoritma',
    summary: 'Informasi rahasia yang menentukan cara menyandi dan membuka data.',
    explanation:
      'Kunci enkripsi adalah parameter atau kode rahasia yang dipakai oleh algoritma untuk mengunci dan membuka data. Tanpa kunci yang tepat, dekripsi tidak akan menghasilkan pesan asli.',
    smpExample:
      'Pada Sandi Caesar +3, angka "3" adalah kuncinya. Pada sistem modern, kuncinya berupa deretan karakter atau bit yang sangat panjang.',
  },
  {
    id: 'mat-caesar',
    title: 'Sandi Caesar',
    category: 'Kunci & Algoritma',
    summary: 'Sandi klasik dengan menggeser huruf sejumlah langkah tetap.',
    explanation:
      'Sandi Caesar bekerja dengan menggeser setiap huruf pada alfabet sejauh jumlah langkah tertentu. Metode ini bagus untuk memahami konsep dasar kriptografi, namun TIDAK aman untuk melindungi data penting di dunia nyata karena sangat mudah ditebak.',
    smpExample:
      'Dengan kunci +3: A -> D, B -> E, C -> F. Kata "LAB" menjadi "ODE".',
  },
  {
    id: 'mat-substitusi',
    title: 'Substitusi Huruf',
    category: 'Kunci & Algoritma',
    summary: 'Mengganti tiap huruf dengan huruf atau simbol lain sesuai tabel peta.',
    explanation:
      'Substitusi huruf menggantikan setiap huruf di plaintext dengan huruf pengganti tertentu berdasarkan tabel pemetaan rahasia (tidak harus bergeser berurutan seperti Caesar).',
    smpExample:
      'Jika L diganti P, A diganti M, B diganti Z, maka kata "LAB" menjadi "PMZ". Meski lebih variatif dari Caesar, substitusi huruf tunggal masih bisa dianalisis pola frekuensinya.',
  },
  {
    id: 'mat-encoding',
    title: 'Perbedaan Enkripsi dengan Encoding',
    category: 'Dasar Kriptografi',
    summary: 'Encoding mengubah format tampilan, enkripsi melindungi kerahasiaan.',
    explanation:
      'Encoding (seperti kode Morse, biner, atau Base64) hanya mengubah bentuk data agar mudah dikirim atau dibaca sistem komputer tanpa kunci rahasia—siapa pun yang tahu formatnya bisa langsung membacanya. Enkripsi memakai kunci rahasia agar data tetap aman dari pihak tak berwenang.',
    smpExample:
      'Mengubah kata "HAI" menjadi kode Morse ".... .- .." adalah encoding, bukan enkripsi, karena semua orang yang hafal Morse bisa membacanya tanpa kunci rahasia.',
  },
  {
    id: 'mat-kunci-lemah',
    title: 'Kelemahan Kunci Sederhana',
    category: 'Kunci & Algoritma',
    summary: 'Kunci pendek atau berpola mudah ditebak dengan cepat.',
    explanation:
      'Kunci seperti "123456", "password", tanggal lahir, atau satu kata pendek mudah ditebak oleh sistem otomatis maupun manusia. Kunci yang kuat harus panjang, acak, dan tidak mudah dikaitkan dengan identitas pribadi.',
    smpExample:
      'Memakai kunci "SMP8A" untuk mengunci arsip nilai kelas sangat berisiko karena orang lain mudah menebak nama kelas tersebut.',
  },
  {
    id: 'mat-jaga-kunci',
    title: 'Menjaga Kerahasiaan Kunci',
    category: 'Keamanan Data',
    summary: 'Pisahkan penyimpanan kunci dan jangan bagikan sembarangan.',
    explanation:
      'Kunci rahasia tidak boleh disimpan bersama data yang dikunci atau dibagikan di ruang publik. Jika kunci bocor, seluruh perlindungan enkripsi langsung kehilangan fungsinya.',
    smpExample:
      'Jangan menyimpan file berisi kata sandi di folder yang sama dengan dokumen rahasia, dan jangan kirim kunci akses di grup chat umum.',
  },
  {
    id: 'mat-perlindungan',
    title: 'Perlindungan Data Rahasia',
    category: 'Keamanan Data',
    summary: 'Kenali data sensitif sebelum mengirim atau menyimpannya.',
    explanation:
      'Data nilai siswa, identitas pribadi, pesan pribadi, informasi akun, dan dokumen penting perlu dilindungi dengan enkripsi yang sesuai serta dikirim melalui saluran yang aman.',
    smpExample:
      'Sebelum mengirim dokumen nilai, pastikan file terproteksi dan hanya dikirim ke alamat resmi wali kelas atau orang tua yang berhak.',
  },
  {
    id: 'mat-autentikasi',
    title: 'Autentikasi & Pembatasan Akses',
    category: 'Keamanan Data',
    summary: 'Pastikan hanya pihak yang terverifikasi yang dapat masuk.',
    explanation:
      'Enkripsi bukan satu-satunya benteng keamanan. Sistem tetap membutuhkan autentikasi (memastikan identitas pengguna benar) dan pembatasan akses (setiap orang hanya melihat data yang memang menjadi haknya), disertai kebiasaan digital yang aman.',
    smpExample:
      'Siswa hanya dapat melihat rapor miliknya sendiri setelah login dan verifikasi akun, serta selalu logout setelah memakai komputer lab sekolah.',
  },
];

export interface ScoreBreakdown {
  understandingScore: number;
  crystalScore: number;
  speedBonus: number;
  hintPenalty: number;
  totalScore: number;
  accuracyPercent: number;
  predikat: string;
}

export function getPredikat(accuracyPercent: number): string {
  if (accuracyPercent >= 90) return 'Master Keamanan Cyber Lab';
  if (accuracyPercent >= 75) return 'Penjaga Data Andal';
  if (accuracyPercent >= 60) return 'Pembelajar Keamanan Digital';
  return 'Penjelajah Pemula Cyber Lab';
}

export function calculateScoreBreakdown(params: {
  correctAnswers: number;
  totalAttempts: number;
  puzzlesSolved: number;
  crystalsCollected: number;
  hintsUsed: number;
  elapsedSeconds: number;
}): ScoreBreakdown {
  const {
    correctAnswers,
    totalAttempts,
    puzzlesSolved,
    crystalsCollected,
    hintsUsed,
    elapsedSeconds,
  } = params;

  const understandingScore = correctAnswers * 250 + puzzlesSolved * 150;
  const crystalScore = crystalsCollected * 40;
  const hintPenalty = hintsUsed * 25;

  const targetTime = 600;
  const speedBonus = Math.max(
    0,
    Math.min(200, Math.round(((targetTime - elapsedSeconds) / targetTime) * 200))
  );

  const totalScore = Math.max(0, understandingScore + crystalScore + speedBonus - hintPenalty);
  const safeAttempts = Math.max(1, totalAttempts);
  const accuracyPercent = Math.min(
    100,
    Math.max(0, Math.round((correctAnswers / safeAttempts) * 100))
  );

  return {
    understandingScore,
    crystalScore,
    speedBonus,
    hintPenalty,
    totalScore,
    accuracyPercent,
    predikat: getPredikat(accuracyPercent),
  };
}

export function createInitialProgress(): PlayerProgress {
  return {
    unlockedRoom: 1,
    completedRooms: [],
    roomScores: {},
    roomTimes: {},
    totalCrystals: 0,
    totalCorrectAnswers: 0,
    totalAttempts: 0,
    totalHintsUsed: 0,
    totalPuzzlesSolved: 0,
  };
}

export function applyRoomCompletion(
  progress: PlayerProgress,
  roomId: RoomId,
  runStats: {
    score: number;
    timeSeconds: number;
    crystals: number;
    correctAnswers: number;
    attempts: number;
    hintsUsed: number;
    puzzlesSolved: number;
  }
): PlayerProgress {
  const completedSet = new Set<RoomId>(progress.completedRooms);
  completedSet.add(roomId);

  const nextUnlocked: RoomId =
    roomId < 5 ? (Math.max(progress.unlockedRoom, roomId + 1) as RoomId) : 5;

  const prevBestScore = progress.roomScores[roomId] ?? 0;
  const prevBestTime = progress.roomTimes[roomId];

  return {
    unlockedRoom: nextUnlocked,
    completedRooms: Array.from(completedSet).sort((a, b) => a - b),
    roomScores: {
      ...progress.roomScores,
      [roomId]: Math.max(prevBestScore, runStats.score),
    },
    roomTimes: {
      ...progress.roomTimes,
      [roomId]:
        prevBestTime === undefined
          ? runStats.timeSeconds
          : Math.min(prevBestTime, runStats.timeSeconds),
    },
    totalCrystals: progress.totalCrystals + runStats.crystals,
    totalCorrectAnswers: progress.totalCorrectAnswers + runStats.correctAnswers,
    totalAttempts: progress.totalAttempts + runStats.attempts,
    totalHintsUsed: progress.totalHintsUsed + runStats.hintsUsed,
    totalPuzzlesSolved: progress.totalPuzzlesSolved + runStats.puzzlesSolved,
  };
}

export function getTotalAggregatedScore(progress: PlayerProgress): number {
  return Object.values(progress.roomScores).reduce((sum, val) => sum + (val ?? 0), 0);
}

export function getRoomById(id: RoomId): RoomDefinition {
  return ROOMS.find((r) => r.id === id) ?? ROOMS[0];
}

export function parseSavedProgress(raw: string | null): PlayerProgress {
  if (!raw) return createInitialProgress();
  try {
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    const base = createInitialProgress();
    const unlocked =
      typeof parsed.unlockedRoom === 'number' &&
      parsed.unlockedRoom >= 1 &&
      parsed.unlockedRoom <= 5
        ? (parsed.unlockedRoom as RoomId)
        : 1;
    const completed = Array.isArray(parsed.completedRooms)
      ? (parsed.completedRooms.filter((id) => id >= 1 && id <= 5) as RoomId[])
      : [];
    return {
      ...base,
      ...parsed,
      unlockedRoom: unlocked,
      completedRooms: completed,
      roomScores: parsed.roomScores ?? {},
      roomTimes: parsed.roomTimes ?? {},
    };
  } catch {
    return createInitialProgress();
  }
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getSafeHomeUrl(search: string): string | null {
  try {
    const params = new URLSearchParams(search);
    const raw = params.get('home') || params.get('beranda') || params.get('returnUrl');
    if (!raw) return null;
    const trimmed = raw.trim();
    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
      return trimmed;
    }
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function resolveRoomCollision(
  nextX: number,
  nextZ: number,
  playerRadius: number,
  room: RoomDefinition
): { x: number; z: number } {
  const maxHalfW = room.roomWidth / 2 - 0.85 - playerRadius;
  const maxHalfD = room.roomDepth / 2 - 0.85 - playerRadius;

  let x = Math.max(-maxHalfW, Math.min(maxHalfW, nextX));
  let z = Math.max(-maxHalfD, Math.min(maxHalfD, nextZ));

  for (const box of room.obstacles) {
    const minX = box.x - (box.halfW + playerRadius);
    const maxX = box.x + (box.halfW + playerRadius);
    const minZ = box.z - (box.halfD + playerRadius);
    const maxZ = box.z + (box.halfD + playerRadius);

    if (x > minX && x < maxX && z > minZ && z < maxZ) {
      const dxLeft = x - minX;
      const dxRight = maxX - x;
      const dzTop = z - minZ;
      const dzBottom = maxZ - z;
      const minPush = Math.min(dxLeft, dxRight, dzTop, dzBottom);
      if (minPush === dxLeft) x = minX;
      else if (minPush === dxRight) x = maxX;
      else if (minPush === dzTop) z = minZ;
      else z = maxZ;
    }
  }

  return { x, z };
}
