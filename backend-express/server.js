const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/db');
const umkmRoutes = require('./routes/umkm');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Route API UMKM
app.use('/api/umkm', umkmRoutes);

// Route utama
app.get('/', (req, res) => {
    res.json({
        message: 'API SideMapan1 Express.js berhasil berjalan!',
        status: 'success'
    });
});

// Cek koneksi database
app.get('/api/db-check', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW() AS waktu');

        res.json({
            message: 'Koneksi PostgreSQL berhasil!',
            database: 'sidemapan1',
            waktu: result.rows[0].waktu
        });
    } catch (error) {
        res.status(500).json({
            message: 'Koneksi database gagal',
            error: error.message
        });
    }
});

// Menjalankan server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server SideMapan1 berjalan di http://localhost:${PORT}`);
});
