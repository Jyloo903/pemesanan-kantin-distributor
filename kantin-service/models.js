const mongoose = require('mongoose');

const menuSchema = new mongoose.Schema({
  nama: { type: String, required: true },
  harga: { type: Number, required: true, min: 0 },
  stok: { type: Number, default: 0, min: 0 },
  tersedia: { type: Boolean, default: true }
});

const pesananSchema = new mongoose.Schema({
  kodePesanan: { type: String, required: true, unique: true },
  namaMahasiswa: { type: String, required: true },
  nim: { type: String, required: true },
  kantin: { type: String, required: true },
  items: [
    {
      menuId: { type: mongoose.Schema.Types.ObjectId, ref: 'Menu' },
      nama: String,
      harga: Number,
      jumlah: Number
    }
  ],
  total: { type: Number, required: true },
  status: {
    type: String,
    enum: ['MENUNGGU', 'DIPROSES', 'SIAP', 'SELESAI', 'DIBATALKAN'],
    default: 'MENUNGGU'
  },
  dibuatPada: { type: Date, default: Date.now }
});

const Menu = mongoose.model('Menu', menuSchema);
const Pesanan = mongoose.model('Pesanan', pesananSchema);

module.exports = { Menu, Pesanan };
