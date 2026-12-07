// Warung Senja — every tuning number, colour and piece of text in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PALETTE = {
  skyTop: '#1b2340',
  skyMid: '#3a2b52',
  skyLow: '#7a4a52',
  moon: '#f6e7c1',
  moonGlow: 'rgba(246, 231, 193, 0.25)',
  stars: '#e8e4ff',
  hillFar: '#2c2f4e',
  hillNear: '#232640',
  road: '#3d3345',
  roadLine: '#c9b458',
  stallWood: '#6b4226',
  stallWoodDark: '#4e2f1b',
  awning: '#b8452f',
  awningStripe: '#f2d8a0',
  counter: '#8a5a33',
  lanternGlow: 'rgba(255, 190, 90, 0.55)',
  lanternFlame: '#ffcf6e',
  kettle: '#c8ccd4',
  kettleDark: '#7d838e',
  pot: '#3f4a3a',
  drawer: '#7a5230',
  shelf: '#5d3d22',
  door: '#4a3220',
  mbahSkin: '#d9a06b',
  mbahHair: '#e8e4da',
  mbahDress: '#7a4a6e',
  mbahApron: '#e8dcc0',
  cat: '#2e2a33',
  catEye: '#ffd76e',
  panel: '#1c1626',
  panelEdge: '#5d4a6e',
  text: '#f4ead8',
  muted: '#b8a88f',
  accent: '#ffcf6e',
  good: '#9ed68a',
  hotGlow: 'rgba(255, 207, 110, 0.35)',
  invBg: '#241a30',
  invEdge: '#6b5578',
  invSelected: '#ffcf6e',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';

/** Where the best result is kept between visits (this browser only). */
export const BEST_KEY = 'warung-senja.best';

/** The three puzzle steps, in order. Each names what unlocks it. */
export const STEPS = [
  { id: 'matches', label: 'Temukan korek api di laci', points: 10 },
  { id: 'lantern', label: 'Nyalakan lentera dengan korek api', points: 20 },
  { id: 'beans', label: 'Tukar koin dengan biji kopi Mbah Sari', points: 20 },
  { id: 'brew', label: 'Seduh Kopi Senja di ketel', points: 30 },
  { id: 'serve', label: 'Sajikan kopi untuk Mbah Sari', points: 20 },
];

export const ITEMS = {
  coin: { id: 'coin', name: 'Koin Tembaga', short: 'Koin', color: '#c98f3d', hint: 'Koin terakhirku. Mbah Sari mungkin mau menukarnya.' },
  letter: { id: 'letter', name: 'Surat Ibu', short: 'Surat', color: '#e8dcc0', hint: 'Surat dari Ibu: "Mampirlah ke Warung Senja bila malam menjemputmu."' },
  matches: { id: 'matches', name: 'Korek Api', short: 'Korek', color: '#b8452f', hint: 'Korek api kayu. Cukup untuk satu nyala.' },
  sugar: { id: 'sugar', name: 'Gula Aren', short: 'Gula', color: '#8a5a33', hint: 'Gula aren yang manisnya seperti senja.' },
  beans: { id: 'beans', name: 'Biji Kopi', short: 'Kopi', color: '#4a3220', hint: 'Biji kopi robusta, masih hangat dari sangrai Mbah.' },
  coffee: { id: 'coffee', name: 'Kopi Senja', short: 'Kopi Senja', color: '#2e1c12', hint: 'Secangkir Kopi Senja yang mengepul. Inilah yang ditunggu Mbah.' },
};

/** Hotspots in the painted scene: x, y, width, height in logical pixels. */
export const HOTSPOTS = [
  { id: 'lantern', label: 'Lentera', x: 600, y: 195, w: 70, h: 90 },
  { id: 'mbah', label: 'Mbah Sari', x: 800, y: 250, w: 150, h: 290 },
  { id: 'kettle', label: 'Ketel Tembaga', x: 1010, y: 330, w: 120, h: 130 },
  { id: 'drawer', label: 'Laci Kayu', x: 640, y: 495, w: 130, h: 55 },
  { id: 'shelf', label: 'Rak Gula', x: 1090, y: 185, w: 130, h: 65 },
  { id: 'cat', label: 'Kucing Oren', x: 420, y: 560, w: 110, h: 70 },
  { id: 'door', label: 'Pintu Belakang', x: 90, y: 230, w: 130, h: 300 },
];

export const DIALOGUE = {
  intro: 'Malam turun di jalan sepi. Sebuah warung kecil masih menyala — atau dulu menyala. "Nak, kau datang juga," sapa Mbah Sari.',
  mbahFirst: 'Mbah Sari: "Kopi Senja hanya bisa diseduh saat lentera menyala. Laci di bawah meja itu menyimpan korek api, Nak."',
  mbahNoLantern: 'Mbah Sari: "Lenteranya masih gelap, Nak. Tanpa cahayanya, gula aren di rak tak akan kelihatan."',
  mbahCoin: 'Mbah Sari: "Koin tembaga? Hmm... untukmu, Nak — ambillah biji kopi ini. Ibumu dulu juga suka yang ini."',
  mbahBeans: 'Mbah Sari: "Biji kopi sudah di tanganmu. Masukkan ke ketel, tambahkan gula aren, dan biarkan api bekerja."',
  mbahBrewed: 'Mbah Sari: "Aromanya... persis seperti dulu. Sajikan padaku, Nak. Malam ini kita minum bersama."',
  mbahWin: 'Mbah Sari: "Kopi Senja... akhirnya. Terima kasih, Nak. Warung ini — dan ceritanya — kini milikmu juga."',
  drawerEmpty: 'Laci itu kosong, hanya debu dan selembar resep tua. Tapi tunggu — ada korek api terselip di sudutnya!',
  drawerAgain: 'Laci itu sudah kosong. Korek apinya sudah kau ambil.',
  lanternDark: 'Lentera itu padam. Sumbu dan minyaknya masih ada — hanya butuh api.',
  lanternLit: 'Korek menyala! Lentera berkobar, dan cahayanya menyingkap rak gula di sudut warung.',
  lanternAlready: 'Lentera sudah menyala hangat, menerangi seluruh warung.',
  shelfDark: 'Rak itu gelap. Ada sesuatu di sana, tapi kau tak bisa melihatnya tanpa cahaya.',
  shelfSugar: 'Di bawah cahaya lentera: sebungkus gula aren! Kau mengambilnya.',
  shelfAgain: 'Rak gula itu kini kosong — gula aren sudah kau ambil.',
  kettleEmpty: 'Ketel tembaga itu dingin. "Biji kopi dan gula aren dulu, Nak," kata Mbah Sari dari seberang meja.',
  kettleBeans: 'Kau menuang biji kopi ke ketel... tapi gulanya belum ada.',
  kettleBrew: 'Gula aren masuk, air mendidih, aroma kopi memenuhi warung. Kopi Senja sudah jadi!',
  kettleDone: 'Ketel itu mengepul pelan. Kopi Senja sudah siap disajikan.',
  catMeow: 'Kucing oren itu mengeong pelan, lalu menggosokkan kepalanya ke kakimu. Ia tahu kau akan berhasil.',
  catAgain: 'Kucing itu mendengkur, matanya setengah terpejam. Penjaga warung yang setia.',
  doorLocked: 'Pintu belakang itu terkunci dari dalam. "Bukan malam ini, Nak," kata Mbah Sari sambil tersenyum.',
  wrongItem: 'Itu tidak berhasil di sini. Mungkin ada tempat lain untuk itu.',
  useCoinElsewhere: 'Koin ini hanya berharga bagi Mbah Sari.',
  hint: 'Klik sebuah benda untuk memeriksanya. Klik benda di tasmu untuk memilihnya, lalu klik tempat lain untuk menggunakannya.',
};

export const OBJECTIVE_INTRO = 'Bantu Mbah Sari menyeduh Kopi Senja.';
