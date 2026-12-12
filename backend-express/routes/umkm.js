const express = require('express');
const router = express.Router();

const {
    getAllUmkm,
    getUmkmById,
    createUmkm,
    updateUmkm,
    deleteUmkm
} = require('../controllers/umkmController');

// GET: Semua data UMKM
router.get('/', getAllUmkm);

// GET: Detail UMKM
router.get('/:id', getUmkmById);

// POST: Tambah UMKM
router.post('/', createUmkm);

// PUT: Update UMKM
router.put('/:id', updateUmkm);

// DELETE: Hapus UMKM
router.delete('/:id', deleteUmkm);

module.exports = router;
