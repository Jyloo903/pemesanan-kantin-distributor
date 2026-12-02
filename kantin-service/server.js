const express = require('express');
const mongoose = require('mongoose');
const { Menu, Pesanan } = require('./models');

const NAMA_KANTIN = (process.argv[2] || process.env.KANTIN_NAMA || 'A').toUpperCase();
const PORT = parseInt(process.argv[3] || process.env.PORT || '4001', 10);
const MONGO_BASE = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = `kantin_${NAMA_KANTIN.toLowerCase()}`;

const app = express();
app.use(express.json());

const STATUS_VALID = ['MENUNGGU', 'DIPROSES', 'SIAP', 'SELESAI', 'DIBATALKAN'];

function buatKode() {
  const acak = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `${NAMA_KANTIN}-${Date.now().toString().slice(-6)}-${acak}`;
}

const MENU_CONTOH = {
  A: [
    { nama: 'Nasi Goreng', harga: 15000, stok: 50 },
    { nama: 'Mie Ayam', harga: 13000, stok: 40 },
    { nama: 'Es Teh', harga: 4000, stok: 100 }
  ],
  B: [
    { nama: 'Ayam Geprek', harga: 17000, stok: 40 },
    { nama: 'Soto Ayam', harga: 14000, stok: 30 },
    { nama: 'Es Jeruk', harga: 5000, stok: 100 }
  ],
  C: [
    { nama: 'Bakso', harga: 14000, stok: 40 },
    { nama: 'Gado-gado', harga: 12000, stok: 30 },
    { nama: 'Jus Alpukat', harga: 10000, stok: 50 }
  ]
};

async function isiMenuAwal() {
  const jumlah = await Menu.countDocuments();
  if (jumlah === 0) {
    const data = MENU_CONTOH[NAMA_KANTIN] || MENU_CONTOH.A;
    await Menu.insertMany(data);
    console.log(`[Kantin ${NAMA_KANTIN}] Menu contoh dimasukkan`);
  }
}

// Cek layanan hidup
app.get('/health', (req, res) => {
  res.json({ kantin: NAMA_KANTIN, port: PORT, status: 'OK' });
});

// Daftar menu
app.get('/menu', async (req, res) => {
  try {
    const menu = await Menu.find().sort({ nama: 1 });
    res.json({ kantin: NAMA_KANTIN, menu });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Tambah menu
app.post('/menu', async (req, res) => {
  try {
    const menu = await Menu.create(req.body);
    res.status(201).json(menu);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Buat pesanan
app.post('/pesanan', async (req, res) => {
  try {
    const { namaMahasiswa, nim, items } = req.body;
    if (!namaMahasiswa || !nim || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'namaMahasiswa, nim, dan items wajib diisi' });
    }

    const terpesan = [];
    let total = 0;

    for (const it of items) {
      const jumlah = parseInt(it.jumlah, 10);
      if (!jumlah || jumlah < 1) {
        throw new Error('Jumlah harus minimal 1');
      }
      // Kurangi stok secara atomik agar tidak minus
      const menu = await Menu.findOneAndUpdate(
        { _id: it.menuId, tersedia: true, stok: { $gte: jumlah } },
        { $inc: { stok: -jumlah } },
        { new: true }
      );
      if (!menu) {
        throw new Error('Menu tidak tersedia atau stok tidak cukup');
      }
      terpesan.push({ menuId: menu._id, nama: menu.nama, harga: menu.harga, jumlah });
      total += menu.harga * jumlah;
    }

    const pesanan = await Pesanan.create({
      kodePesanan: buatKode(),
      namaMahasiswa,
      nim,
      kantin: NAMA_KANTIN,
      items: terpesan,
      total
    });
    res.status(201).json(pesanan);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Daftar pesanan (opsional filter ?nim=)
app.get('/pesanan', async (req, res) => {
  try {
    const filter = req.query.nim ? { nim: req.query.nim } : {};
    const data = await Pesanan.find(filter).sort({ dibuatPada: -1 });
    res.json({ kantin: NAMA_KANTIN, pesanan: data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Detail pesanan berdasarkan kode
app.get('/pesanan/:kode', async (req, res) => {
  try {
    const data = await Pesanan.findOne({ kodePesanan: req.params.kode });
    if (!data) return res.status(404).json({ error: 'Pesanan tidak ditemukan' });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Ubah status pesanan
app.patch('/pesanan/:kode/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!STATUS_VALID.includes(status)) {
      return res.status(400).json({ error: 'Status tidak valid' });
    }
    const data = await Pesanan.findOne({ kodePesanan: req.params.kode });
    if (!data) return res.status(404).json({ error: 'Pesanan tidak ditemukan' });

    // Kembalikan stok jika pesanan dibatalkan
    if (status === 'DIBATALKAN' && data.status !== 'DIBATALKAN') {
      for (const it of data.items) {
        await Menu.updateOne({ _id: it.menuId }, { $inc: { stok: it.jumlah } });
      }
    }
    data.status = status;
    await data.save();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function mulai() {
  await mongoose.connect(`${MONGO_BASE}/${DB_NAME}`);
  console.log(`[Kantin ${NAMA_KANTIN}] Terhubung ke MongoDB: ${DB_NAME}`);
  await isiMenuAwal();
  app.listen(PORT, () => {
    console.log(`[Kantin ${NAMA_KANTIN}] Layanan berjalan di http://localhost:${PORT}`);
  });
}

mulai().catch((err) => {
  console.error('Gagal memulai layanan kantin:', err.message);
  process.exit(1);
});
