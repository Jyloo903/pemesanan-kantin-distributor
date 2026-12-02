const pptxgen = require('pptxgenjs');
const p = new pptxgen();
p.layout = 'LAYOUT_WIDE';
p.title = 'Sistem Pemesanan Kantin Terdistribusi';

const C = { navy: '1F4E79', green: '1F7A4D', text: '222222', grey: '777777', line: 'C5CCD3', soft: 'E8F1F8' };
const F = 'Calibri';
let no = 0;

const runs = (v) => (Array.isArray(v) ? v.map((t) => ({ text: t, options: { breakLine: true } })) : v);

function slide(judul) {
  const s = p.addSlide();
  no++;
  s.background = { color: 'FFFFFF' };
  s.addShape(p.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 1.0, fill: { color: C.navy }, line: { color: C.navy } });
  s.addText(judul, { x: 0.5, y: 0.1, w: 12.3, h: 0.8, fontFace: F, fontSize: 28, bold: true, color: 'FFFFFF', valign: 'middle' });
  s.addText('Sistem Pemesanan Kantin Terdistribusi', { x: 0.5, y: 7.0, w: 8, h: 0.3, fontFace: F, fontSize: 10, color: C.grey });
  s.addText(String(no), { x: 12.3, y: 7.0, w: 0.6, h: 0.3, fontFace: F, fontSize: 10, color: C.grey, align: 'right' });
  return s;
}

function bullets(s, arr, o) {
  o = o || {};
  s.addText(arr.map((t) => ({ text: t, options: { bullet: true, breakLine: true } })), {
    x: o.x || 0.6, y: o.y || 1.4, w: o.w || 12, h: o.h || 5.3,
    fontFace: F, fontSize: o.size || 20, color: C.text, valign: 'top', paraSpaceAfter: 10
  });
}

function box(s, x, y, w, h, txt, fill, o) {
  o = o || {};
  s.addShape(p.ShapeType.roundRect, { x, y, w, h, fill: { color: fill }, line: { color: o.line || fill }, rectRadius: 0.1 });
  s.addText(runs(txt), { x, y, w, h, fontFace: F, fontSize: o.size || 14, bold: true, color: o.color || 'FFFFFF', align: 'center', valign: 'middle' });
}

function arrow(s, x1, y1, x2, y2, head) {
  const ln = { color: C.grey, width: 2 };
  if (head !== false) ln.endArrowType = 'triangle';
  s.addShape(p.ShapeType.line, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), flipH: x2 < x1, flipV: y2 < y1, line: ln });
}

function ph(s, x, y, w, h, label) {
  s.addShape(p.ShapeType.rect, { x, y, w, h, fill: { color: 'F8F9FA' }, line: { color: '999999', width: 1.5, dashType: 'dash' } });
  s.addText('[ Tempel screenshot: ' + label + ' ]', { x, y, w, h, fontFace: F, fontSize: 14, italic: true, color: '888888', align: 'center', valign: 'middle' });
}

const cell = (t, o) => ({ text: t, options: Object.assign({ fontFace: F, fontSize: 14, valign: 'middle' }, o || {}) });

// 1. Judul
{
  const s = p.addSlide();
  no++;
  s.background = { color: C.navy };
  s.addText('Sistem Pemesanan Kantin Terdistribusi', { x: 0.8, y: 1.6, w: 11.7, h: 1.2, fontFace: F, fontSize: 40, bold: true, color: 'FFFFFF' });
  s.addText('Studi kasus: pesanan mahasiswa diterima oleh beberapa layanan kantin', { x: 0.8, y: 2.9, w: 11.7, h: 0.6, fontFace: F, fontSize: 20, color: 'DCE8F5' });
  s.addText(runs(['[Nama Anggota 1] - [NIM]', '[Nama Anggota 2] - [NIM]', '[Mata Kuliah] | [Nama Dosen]']), { x: 0.8, y: 4.4, w: 11.7, h: 1.8, fontFace: F, fontSize: 20, color: 'FFFFFF', valign: 'top' });
}

// 2. Latar belakang dan identifikasi masalah
{
  const s = slide('Latar Belakang dan Identifikasi Masalah');
  bullets(s, [
    'Mahasiswa harus mendatangi dan antre di tiap kantin untuk memesan makanan',
    'Setiap kantin mengelola pesanan sendiri sehingga pesanan mudah tercecer',
    'Tidak ada tampilan menu terpadu dari seluruh kantin',
    'Jika semua pesanan dipusatkan di satu server, server itu menjadi titik kegagalan tunggal',
    'Rumusan masalah: bagaimana pesanan mahasiswa dapat diterima beberapa layanan kantin secara andal?'
  ]);
}

// 3. Tujuan dan solusi
{
  const s = slide('Tujuan dan Solusi yang Diusulkan');
  bullets(s, [
    'Tujuan: membangun sistem pemesanan kantin berbasis web dengan arsitektur terdistribusi',
    'Solusi: Gateway sebagai pintu masuk mahasiswa dan tiga layanan kantin yang berdiri sendiri',
    'Setiap layanan kantin memiliki database MongoDB sendiri (data tidak terpusat)',
    'Satu pesanan berisi menu dari banyak kantin otomatis dipecah dan dikirim ke tiap kantin',
    'Jika satu kantin mati, kantin lain tetap dapat melayani pesanan'
  ]);
}

// 4. Arsitektur
{
  const s = slide('Arsitektur Sistem Terdistribusi');
  box(s, 0.5, 3.1, 2.3, 1.0, ['Browser', 'Mahasiswa / Admin'], C.grey);
  box(s, 3.6, 3.0, 2.7, 1.2, ['Gateway', 'Express + EJS', 'Port 3000'], C.navy);
  const ky = [1.4, 3.1, 4.8];
  const nm = ['A', 'B', 'C'];
  ky.forEach((y, i) => {
    box(s, 7.3, y, 2.6, 1.0, ['Layanan Kantin ' + nm[i], 'Express - Port 400' + (i + 1)], C.green);
    box(s, 10.7, y, 2.2, 1.0, ['MongoDB', 'kantin_' + nm[i].toLowerCase()], C.soft, { color: C.navy, line: C.navy });
    arrow(s, 6.3, 3.6, 7.3, y + 0.5);
    arrow(s, 9.9, y + 0.5, 10.7, y + 0.5);
  });
  arrow(s, 2.8, 3.6, 3.6, 3.6);
  s.addText('Komunikasi antarnode: HTTP/REST (JSON). Setiap layanan kantin memiliki database sendiri.', { x: 0.5, y: 6.3, w: 12.3, h: 0.5, fontFace: F, fontSize: 16, italic: true, color: C.grey, align: 'center' });
}

// 5. Teknologi
{
  const s = slide('Teknologi yang Digunakan');
  const h = (t) => cell(t, { bold: true, color: 'FFFFFF', fill: { color: C.navy } });
  const rows = [
    [h('Teknologi'), h('Peran'), h('Alasan')],
    [cell('Node.js', { bold: true }), cell('Runtime server'), cell('Ringan dan asinkron, cocok untuk layanan HTTP')],
    [cell('Express', { bold: true }), cell('Framework REST API dan gateway'), cell('Sederhana dan mudah dibuat menjadi banyak layanan')],
    [cell('MongoDB + Mongoose', { bold: true }), cell('Database tiap kantin'), cell('Fleksibel dan mudah dipisah per node')],
    [cell('EJS', { bold: true }), cell('Template halaman web'), cell('Render di sisi server tanpa framework frontend')]
  ];
  s.addTable(rows, { x: 0.6, y: 1.5, w: 12.1, colW: [2.8, 3.9, 5.4], border: { type: 'solid', color: C.line, pt: 1 }, rowH: 0.7 });
}

// 6. Use case
{
  const s = slide('Use Case Diagram');
  s.addShape(p.ShapeType.rect, { x: 3.2, y: 1.3, w: 6.9, h: 5.5, fill: { color: 'FFFFFF' }, line: { color: C.navy, width: 2 } });
  s.addText('Sistem Pemesanan Kantin', { x: 3.2, y: 1.3, w: 6.9, h: 0.3, fontFace: F, fontSize: 12, bold: true, color: C.navy, align: 'center' });
  box(s, 0.5, 3.4, 2.0, 0.9, 'Mahasiswa', C.grey);
  box(s, 10.8, 3.4, 2.0, 0.9, 'Admin Kantin', C.grey);
  const uc = ['Lihat menu gabungan', 'Buat pesanan lintas kantin', 'Cek status pesanan (NIM)', 'Lihat pesanan masuk', 'Ubah status pesanan'];
  uc.forEach((t, i) => {
    const y = 1.7 + i * 1.0;
    s.addShape(p.ShapeType.ellipse, { x: 4.0, y, w: 5.3, h: 0.8, fill: { color: C.soft }, line: { color: C.navy } });
    s.addText(t, { x: 4.0, y, w: 5.3, h: 0.8, fontFace: F, fontSize: 14, color: C.navy, align: 'center', valign: 'middle' });
    if (i < 3) arrow(s, 2.5, 3.85, 4.0, y + 0.4, false);
    else arrow(s, 10.8, 3.85, 9.3, y + 0.4, false);
  });
}

// 7. Alur pemesanan
{
  const s = slide('Diagram Alur Pemesanan');
  const st = [
    ['Mahasiswa isi form', 'dan pilih menu'],
    ['Gateway memecah', 'pesanan per kantin'],
    ['Gateway kirim', 'POST /pesanan', 'ke tiap kantin'],
    ['Kantin kurangi stok', '(atomik) dan', 'simpan pesanan'],
    ['Gateway kumpulkan', 'hasil berhasil/gagal'],
    ['Tampilkan', 'kode pesanan']
  ];
  st.forEach((t, i) => {
    const x = 0.37 + i * 2.15;
    box(s, x, 1.8, 1.85, 1.6, t, i % 2 === 0 ? C.navy : C.green, { size: 13 });
    if (i < st.length - 1) arrow(s, x + 1.85, 2.6, x + 2.15, 2.6);
  });
  bullets(s, [
    'Stok tidak cukup: kantin menolak (HTTP 400), hanya pesanan kantin itu yang gagal',
    'Kantin mati: gateway menunggu maksimal 4 detik lalu menandai kantin gagal/offline',
    'Status pesanan: MENUNGGU, DIPROSES, SIAP, SELESAI, atau DIBATALKAN (stok dikembalikan)'
  ], { y: 4.0, h: 2.8, size: 18 });
}

// 8. Source code dan konfigurasi
{
  const s = slide('Struktur Source Code dan Konfigurasi');
  s.addShape(p.ShapeType.rect, { x: 0.5, y: 1.4, w: 6.3, h: 5.2, fill: { color: 'F4F6F8' }, line: { color: C.line } });
  s.addText(runs([
    'pemesanankantin/',
    '  package.json',
    '  kantin-service/',
    '    server.js   (API layanan kantin)',
    '    models.js   (skema Menu, Pesanan)',
    '  gateway/',
    '    server.js   (gateway dan routing)',
    '    views/      (index, status, admin .ejs)',
    '    public/style.css'
  ]), { x: 0.7, y: 1.5, w: 6.0, h: 5.0, fontFace: 'Consolas', fontSize: 14, color: C.text, valign: 'top' });
  const h = (t) => cell(t, { bold: true, color: 'FFFFFF', fill: { color: C.navy } });
  const rows = [
    [h('Komponen'), h('Port'), h('Database')],
    [cell('Gateway'), cell('3000'), cell('-')],
    [cell('Kantin A'), cell('4001'), cell('kantin_a')],
    [cell('Kantin B'), cell('4002'), cell('kantin_b')],
    [cell('Kantin C'), cell('4003'), cell('kantin_c')]
  ];
  s.addTable(rows, { x: 7.2, y: 1.4, w: 5.6, colW: [2.0, 1.4, 2.2], border: { type: 'solid', color: C.line, pt: 1 } });
  s.addText('Variabel env: MONGO_URI, KANTIN_SERVICES, PORT', { x: 7.2, y: 4.6, w: 5.6, h: 0.5, fontFace: F, fontSize: 14, color: C.grey });
}

// 9. Pengujian komunikasi antarnode
{
  const s = slide('Bukti Pengujian Komunikasi Antarnode');
  ph(s, 0.5, 1.4, 4.0, 4.2, 'GET /health Kantin A, B, C');
  ph(s, 4.7, 1.4, 4.0, 4.2, 'GET /menu tiap kantin');
  ph(s, 8.9, 1.4, 4.0, 4.2, 'log terminal gateway dan 3 layanan');
  s.addText('Contoh perintah: curl http://localhost:4001/health  |  curl http://localhost:4001/menu', { x: 0.5, y: 5.9, w: 12.3, h: 0.5, fontFace: 'Consolas', fontSize: 14, color: C.grey, align: 'center' });
}

function skenario(judul, data, label) {
  const s = slide(judul);
  const rows = data.map((r, i) => [
    cell(r[0], { bold: true, fill: { color: C.soft }, color: C.navy }),
    cell(r[1], { color: i >= 3 ? '888888' : C.text, italic: i >= 3 })
  ]);
  s.addTable(rows, { x: 0.5, y: 1.3, w: 6.3, colW: [1.7, 4.6], border: { type: 'solid', color: C.line, pt: 1 } });
  ph(s, 7.1, 1.3, 5.7, 5.4, label);
}

// 10-12. Skenario pengujian
skenario('Skenario 1: Pesanan Lintas Kantin', [
  ['Tujuan', 'Memastikan satu pesanan berisi menu dari beberapa kantin dipecah dan diterima tiap kantin'],
  ['Langkah', 'Isi nama dan NIM, pilih menu di Kantin A dan Kantin B, lalu kirim pesanan'],
  ['Hasil diharapkan', 'Muncul dua kode pesanan (A-... dan B-...) dan stok di kedua kantin berkurang'],
  ['Hasil aktual', '[Isi setelah pengujian]'],
  ['Status', '[Berhasil / Gagal]']
], 'halaman pesanan dan notifikasi dua kode pesanan');

skenario('Skenario 2: Salah Satu Kantin Mati', [
  ['Tujuan', 'Memastikan sistem tetap berjalan saat satu node mati'],
  ['Langkah', 'Hentikan layanan Kantin C (Ctrl+C), buka halaman utama, lalu buat pesanan di Kantin A'],
  ['Hasil diharapkan', 'Kantin C tampil Offline dan pesanan ke Kantin A tetap berhasil'],
  ['Hasil aktual', '[Isi setelah pengujian]'],
  ['Status', '[Berhasil / Gagal]']
], 'halaman utama dengan Kantin C Offline');

skenario('Skenario 3: Stok Tidak Cukup dan Pembatalan', [
  ['Tujuan', 'Memastikan stok tidak pernah minus dan pembatalan mengembalikan stok'],
  ['Langkah', 'Pesan menu melebihi stok, lalu batalkan satu pesanan lewat halaman admin'],
  ['Hasil diharapkan', 'Pesanan melebihi stok ditolak, stok tidak minus, dan stok kembali saat dibatalkan'],
  ['Hasil aktual', '[Isi setelah pengujian]'],
  ['Status', '[Berhasil / Gagal]']
], 'pesan galat stok dan halaman admin');

// 13. Kesimpulan
{
  const s = slide('Kesimpulan dan Keterbatasan');
  bullets(s, [
    'Sistem berhasil memecah dan meneruskan pesanan ke beberapa layanan kantin secara independen',
    'Tiap kantin memiliki database sendiri sehingga tidak ada penyimpanan terpusat',
    'Kegagalan satu kantin tidak menghentikan kantin lain',
    'Keterbatasan: pesanan lintas kantin yang gagal sebagian belum di-rollback otomatis',
    'Pengembangan: rollback/kompensasi pesanan, autentikasi, notifikasi real-time, dan service discovery'
  ]);
}

// 14. Instalasi dan demo
{
  const s = slide('Instalasi dan Demo');
  bullets(s, [
    'Pasang Node.js (min. v18) dan MongoDB, lalu jalankan MongoDB',
    'npm install',
    'npm run kantin:a, kantin:b, kantin:c (3 terminal)',
    'npm run gateway',
    'Buka http://localhost:3000'
  ], { w: 6.4, size: 18 });
  ph(s, 7.2, 1.4, 5.6, 5.0, 'halaman utama aplikasi (demo)');
}

p.writeFile({ fileName: 'Presentasi_Sistem_Pemesanan_Kantin.pptx' }).then((f) => console.log('Dibuat: ' + f));
