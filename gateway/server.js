const express = require('express');
const path = require('path');

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

// Daftar layanan kantin. Bisa diganti lewat env KANTIN_SERVICES, contoh:
// KANTIN_SERVICES=A=http://localhost:4001,B=http://localhost:4002
const KANTIN_SERVICES = (process.env.KANTIN_SERVICES ||
  'A=http://localhost:4001,B=http://localhost:4002,C=http://localhost:4003')
  .split(',')
  .map((s) => {
    const [nama, url] = s.split('=');
    return { nama: nama.trim().toUpperCase(), url: url.trim() };
  });

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

const TIMEOUT_MS = 4000;

async function panggil(kantin, jalur, opsi = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(kantin.url + jalur, {
      ...opsi,
      headers: { 'Content-Type': 'application/json' },
      signal: ctrl.signal
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  } finally {
    clearTimeout(timer);
  }
}

// Halaman utama: menu gabungan semua kantin
app.get('/', async (req, res) => {
  const hasil = await Promise.all(
    KANTIN_SERVICES.map(async (k) => {
      try {
        const data = await panggil(k, '/menu');
        return { nama: k.nama, online: true, menu: data.menu };
      } catch (err) {
        return { nama: k.nama, online: false, menu: [], error: err.message };
      }
    })
  );
  res.render('index', {
    kantinList: hasil,
    pesan: req.query.pesan || null,
    galat: req.query.galat || null
  });
});

// Buat pesanan: dipecah per kantin, dikirim ke masing-masing layanan
app.post('/pesan', async (req, res) => {
  const { namaMahasiswa, nim } = req.body;
  const qty = req.body.qty || {};

  if (!namaMahasiswa || !nim) {
    return res.redirect('/?galat=' + encodeURIComponent('Nama dan NIM wajib diisi'));
  }

  const tugas = [];
  for (const kantin of KANTIN_SERVICES) {
    const dipilih = qty[kantin.nama] || {};
    const items = Object.entries(dipilih)
      .map(([menuId, jumlah]) => ({ menuId, jumlah: parseInt(jumlah, 10) }))
      .filter((it) => it.jumlah > 0);
    if (items.length > 0) {
      tugas.push({ kantin, items });
    }
  }

  if (tugas.length === 0) {
    return res.redirect('/?galat=' + encodeURIComponent('Pilih minimal satu menu'));
  }

  const hasil = await Promise.all(
    tugas.map(async ({ kantin, items }) => {
      try {
        const p = await panggil(kantin, '/pesanan', {
          method: 'POST',
          body: JSON.stringify({ namaMahasiswa, nim, items })
        });
        return { ok: true, kantin: kantin.nama, kode: p.kodePesanan };
      } catch (err) {
        return { ok: false, kantin: kantin.nama, error: err.message };
      }
    })
  );

  const berhasil = hasil.filter((h) => h.ok);
  const gagal = hasil.filter((h) => !h.ok);
  let query = '';
  if (berhasil.length) {
    query += 'pesan=' + encodeURIComponent(
      'Pesanan diterima: ' + berhasil.map((h) => `Kantin ${h.kantin} (${h.kode})`).join(', ')
    );
  }
  if (gagal.length) {
    query += (query ? '&' : '') + 'galat=' + encodeURIComponent(
      'Gagal: ' + gagal.map((h) => `Kantin ${h.kantin} (${h.error})`).join(', ')
    );
  }
  res.redirect('/?' + query);
});

// Cek pesanan berdasarkan NIM dari semua kantin
app.get('/status', async (req, res) => {
  const nim = (req.query.nim || '').trim();
  let daftar = [];
  const kantinOffline = [];

  if (nim) {
    const hasil = await Promise.all(
      KANTIN_SERVICES.map(async (k) => {
        try {
          const data = await panggil(k, '/pesanan?nim=' + encodeURIComponent(nim));
          return data.pesanan;
        } catch (err) {
          kantinOffline.push(k.nama);
          return [];
        }
      })
    );
    daftar = hasil.flat().sort((a, b) => new Date(b.dibuatPada) - new Date(a.dibuatPada));
  }
  res.render('status', { nim, daftar, kantinOffline });
});

// Halaman admin kantin: kelola pesanan masuk satu kantin
app.get('/admin/:kantin', async (req, res) => {
  const kantin = KANTIN_SERVICES.find((k) => k.nama === req.params.kantin.toUpperCase());
  if (!kantin) return res.status(404).send('Kantin tidak ditemukan');
  try {
    const data = await panggil(kantin, '/pesanan');
    res.render('admin', { kantin: kantin.nama, daftar: data.pesanan, galat: null });
  } catch (err) {
    res.render('admin', { kantin: kantin.nama, daftar: [], galat: err.message });
  }
});

app.post('/admin/:kantin/status', async (req, res) => {
  const kantin = KANTIN_SERVICES.find((k) => k.nama === req.params.kantin.toUpperCase());
  if (!kantin) return res.status(404).send('Kantin tidak ditemukan');
  try {
    await panggil(kantin, `/pesanan/${encodeURIComponent(req.body.kode)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: req.body.status })
    });
  } catch (err) {
    console.error('Gagal ubah status:', err.message);
  }
  res.redirect('/admin/' + kantin.nama);
});

app.listen(PORT, () => {
  console.log(`Gateway berjalan di http://localhost:${PORT}`);
  console.log('Layanan kantin:', KANTIN_SERVICES.map((k) => `${k.nama}=${k.url}`).join(', '));
});
