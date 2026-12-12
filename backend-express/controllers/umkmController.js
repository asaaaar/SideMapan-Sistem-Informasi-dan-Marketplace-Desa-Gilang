const pool = require('../config/db');

// GET: Menampilkan semua data UMKM

const getAllUmkm = async (req, res) => {
    try {
        const status = req.query.status_verifikasi || null;

        const result = await pool.query(`
            SELECT
                umkms.*,
                users.name AS nama_pemilik,
                users.email AS email_pemilik,
                users.phone AS telepon_pemilik
            FROM umkms
            LEFT JOIN users ON umkms.user_id = users.id
            WHERE ($1::varchar IS NULL OR umkms.status_verifikasi = $1)
            ORDER BY umkms.created_at DESC NULLS LAST, umkms.id DESC
        `, [status]);

        res.status(200).json({
            message: 'Data UMKM berhasil diambil.',
            total: result.rowCount,
            data: result.rows
        });

    } catch (error) {
        console.error('Error getAllUmkm:', error.message);

        res.status(500).json({
            message: 'Gagal mengambil data UMKM.',
            error: error.message
        });
    }
};



// GET: Menampilkan detail UMKM berdasarkan ID
const getUmkmById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(`
            SELECT
                umkms.*,
                users.name AS nama_pemilik,
                users.email AS email_pemilik,
                users.phone AS telepon_pemilik
            FROM umkms
            LEFT JOIN users ON umkms.user_id = users.id
            WHERE umkms.id = $1
        `, [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: 'Data UMKM tidak ditemukan.'
            });
        }

        res.status(200).json({
            message: 'Detail UMKM berhasil diambil.',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error getUmkmById:', error.message);

        res.status(500).json({
            message: 'Gagal mengambil detail UMKM.',
            error: error.message
        });
    }
};


// POST: Menambahkan data UMKM
const createUmkm = async (req, res) => {
    try {
        const {
            user_id,
            nama_umkm,
            no_telepon,
            alamat,
            tentang_umkm,
            foto_umkm
        } = req.body;

        if (!user_id || !nama_umkm || !nama_umkm.trim()) {
            return res.status(400).json({
                message: 'user_id dan nama_umkm wajib diisi.'
            });
        }

        const result = await pool.query(`
            INSERT INTO umkms (
                user_id,
                nama_umkm,
                no_telepon,
                alamat,
                tentang_umkm,
                foto_umkm,
                status_verifikasi,
                created_at,
                updated_at
            )
            VALUES ($1, $2, $3, $4, $5, $6, 'menunggu', NOW(), NOW())
            RETURNING *
        `, [
            user_id,
            nama_umkm.trim(),
            no_telepon || null,
            alamat || null,
            tentang_umkm || null,
            foto_umkm || null
        ]);

        res.status(201).json({
            message: 'Data UMKM berhasil ditambahkan.',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error createUmkm:', error.message);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Pengguna tersebut sudah memiliki data UMKM.'
            });
        }

        if (error.code === '23503') {
            return res.status(400).json({
                message: 'user_id tidak ditemukan pada tabel users.'
            });
        }

        res.status(500).json({
            message: 'Gagal menambahkan data UMKM.',
            error: error.message
        });
    }
};


// PUT: Memperbarui data UMKM
const updateUmkm = async (req, res) => {
    try {
        const { id } = req.params;

        const allowedFields = [
            'nama_umkm',
            'no_telepon',
            'alamat',
            'tentang_umkm',
            'foto_umkm'
        ];

        const fields = [];
        const values = [];

        for (const field of allowedFields) {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                values.push(req.body[field]);
                fields.push(`${field} = $${values.length}`);
            }
        }

        if (fields.length === 0) {
            return res.status(400).json({
                message: 'Tidak ada data yang diperbarui.'
            });
        }

        values.push(id);

        const result = await pool.query(`
            UPDATE umkms
            SET ${fields.join(', ')},
                updated_at = NOW()
            WHERE id = $${values.length}
            RETURNING *
        `, values);

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: 'Data UMKM tidak ditemukan.'
            });
        }

        res.status(200).json({
            message: 'Data UMKM berhasil diperbarui.',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error updateUmkm:', error.message);

        res.status(500).json({
            message: 'Gagal memperbarui data UMKM.',
            error: error.message
        });
    }
};


// DELETE: Menghapus data UMKM
const deleteUmkm = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(`
            DELETE FROM umkms
            WHERE id = $1
            RETURNING *
        `, [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: 'Data UMKM tidak ditemukan.'
            });
        }

        res.status(200).json({
            message: 'Data UMKM berhasil dihapus.',
            data: result.rows[0]
        });

    } catch (error) {
        console.error('Error deleteUmkm:', error.message);

        res.status(500).json({
            message: 'Gagal menghapus data UMKM.',
            error: error.message
        });
    }
};


module.exports = {
    getAllUmkm,
    getUmkmById,
    createUmkm,
    updateUmkm,
    deleteUmkm
};