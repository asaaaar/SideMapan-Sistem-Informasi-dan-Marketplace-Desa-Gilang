import { useEffect, useState } from 'react';
import API_URL from '../../services/api';

import {
    Shapes,
    Plus,
    Search,
    RefreshCw,
    Pencil,
    Trash2,
    Power,
    CheckCircle2,
    XCircle,
    Package,
    X,
    AlertCircle,
    Save,
    Tag,
    FileText,
} from 'lucide-react';

import './Kategori.css';

function Kategori() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [editId, setEditId] = useState(null);
    const [search, setSearch] = useState('');

    const [form, setForm] = useState({
        nama_kategori: '',
        deskripsi: '',
        is_active: true,
    });

    const token = localStorage.getItem('token');

    const getHeaders = () => ({
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
    });

    // MENGAMBIL DATA KATEGORI
    const fetchCategories = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(`${API_URL}/admin/categories`, {
                method: 'GET',
                headers: getHeaders(),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Gagal mengambil kategori.'
                );
            }

            setCategories(result.data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    // MEMBUKA FORM TAMBAH
    const openAddModal = () => {
        setEditId(null);
        setForm({
            nama_kategori: '',
            deskripsi: '',
            is_active: true,
        });
        setShowModal(true);
    };

    // MEMBUKA FORM EDIT
    const openEditModal = async (id) => {
        try {
            setProcessing(true);

            const response = await fetch(
                `${API_URL}/admin/categories/${id}`,
                {
                    method: 'GET',
                    headers: getHeaders(),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Gagal mengambil detail kategori.'
                );
            }

            const category = result.data;

            setEditId(category.id);
            setForm({
                nama_kategori: category.nama_kategori || '',
                deskripsi: category.deskripsi || '',
                is_active: Boolean(category.is_active),
            });

            setShowModal(true);
        } catch (err) {
            setError(err.message);
        } finally {
            setProcessing(false);
        }
    };

    // MENGUBAH INPUT FORM
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    // MENYIMPAN KATEGORI
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.nama_kategori.trim()) {
            setError('Nama kategori wajib diisi.');
            return;
        }

        try {
            setProcessing(true);
            setError('');

            const isEdit = editId !== null;

            const response = await fetch(
                isEdit
                    ? `${API_URL}/admin/categories/${editId}`
                    : `${API_URL}/admin/categories`,
                {
                    method: isEdit ? 'PUT' : 'POST',
                    headers: {
                        ...getHeaders(),
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(form),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                const validationErrors = result.errors
                    ? Object.values(result.errors).flat().join('\n')
                    : result.message;

                throw new Error(
                    validationErrors || 'Gagal menyimpan kategori.'
                );
            }

            setMessage(
                result.message || 'Kategori berhasil disimpan.'
            );

            setShowModal(false);
            setEditId(null);

            await fetchCategories();
        } catch (err) {
            setError(err.message);
        } finally {
            setProcessing(false);
        }
    };

    // MENGAKTIFKAN / MENONAKTIFKAN KATEGORI
    const handleToggleStatus = async (category) => {
        const action = category.is_active
            ? 'menonaktifkan'
            : 'mengaktifkan';

        const yakin = window.confirm(
            `Apakah kamu yakin ingin ${action} kategori "${category.nama_kategori}"?`
        );

        if (!yakin) return;

        try {
            setProcessing(true);
            setError('');

            const response = await fetch(
                `${API_URL}/admin/categories/${category.id}/status`,
                {
                    method: 'PATCH',
                    headers: getHeaders(),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Gagal mengubah status kategori.'
                );
            }

            setMessage(
                result.message || 'Status kategori berhasil diperbarui.'
            );

            await fetchCategories();
        } catch (err) {
            setError(err.message);
        } finally {
            setProcessing(false);
        }
    };

    // MENGHAPUS KATEGORI
    const handleDelete = async (category) => {
        const yakin = window.confirm(
            `Apakah kamu yakin ingin menghapus kategori "${category.nama_kategori}"?`
        );

        if (!yakin) return;

        try {
            setProcessing(true);
            setError('');

            const response = await fetch(
                `${API_URL}/admin/categories/${category.id}`,
                {
                    method: 'DELETE',
                    headers: getHeaders(),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Gagal menghapus kategori.'
                );
            }

            setMessage(
                result.message || 'Kategori berhasil dihapus.'
            );

            await fetchCategories();
        } catch (err) {
            setError(err.message);
        } finally {
            setProcessing(false);
        }
    };

    // MENUTUP MODAL
    const closeModal = () => {
        if (processing) return;

        setShowModal(false);
        setEditId(null);
        setForm({
            nama_kategori: '',
            deskripsi: '',
            is_active: true,
        });
    };

    // PENCARIAN KATEGORI
    const filteredCategories = categories.filter((category) => {
        const keyword = search.toLowerCase();

        return (
            category.nama_kategori?.toLowerCase().includes(keyword) ||
            category.deskripsi?.toLowerCase().includes(keyword)
        );
    });

    // STATISTIK KATEGORI
    const totalKategori = categories.length;

    const kategoriAktif = categories.filter(
        (category) => category.is_active
    ).length;

    const kategoriNonaktif = categories.filter(
        (category) => !category.is_active
    ).length;

    const totalProduk = categories.reduce(
        (total, category) =>
            total + Number(category.products_count ?? 0),
        0
    );

    return (
        <div className="kategori-page">

            {/* HEADER */}
            <div className="kategori-header">
                <div className="kategori-header-info">
                    <div className="kategori-header-icon">
                        <Shapes size={25} />
                    </div>

                    <div>
                        <h1>Manajemen Kategori</h1>
                        <p>
                            Kelola kategori produk UMKM Desa Gilang.
                        </p>
                    </div>
                </div>

                <div className="kategori-header-actions">
                    <button
                        type="button"
                        className="kategori-refresh-btn"
                        onClick={fetchCategories}
                        disabled={loading || processing}
                    >
                        <RefreshCw
                            size={17}
                            className={loading ? 'kategori-spin' : ''}
                        />
                        Muat Ulang
                    </button>

                    <button
                        type="button"
                        className="kategori-add-btn"
                        onClick={openAddModal}
                        disabled={processing}
                    >
                        <Plus size={18} />
                        Tambah Kategori
                    </button>
                </div>
            </div>

            {/* ALERT */}
            {message && (
                <div className="kategori-alert kategori-alert-success">
                    <CheckCircle2 size={19} />
                    <span>{message}</span>

                    <button
                        type="button"
                        onClick={() => setMessage('')}
                        aria-label="Tutup pesan"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {error && (
                <div className="kategori-alert kategori-alert-danger">
                    <AlertCircle size={19} />
                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={() => setError('')}
                        aria-label="Tutup pesan"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* SUMMARY CARDS */}
            <div className="kategori-summary-grid">

                <div className="kategori-summary-card summary-total">
                    <div className="kategori-summary-content">
                        <div>
                            <p>Total Kategori</p>
                            <h2>{totalKategori}</h2>
                            <span>Seluruh kategori produk</span>
                        </div>

                        <div className="kategori-summary-icon">
                            <Shapes size={24} />
                        </div>
                    </div>
                </div>

                <div className="kategori-summary-card summary-active">
                    <div className="kategori-summary-content">
                        <div>
                            <p>Kategori Aktif</p>
                            <h2>{kategoriAktif}</h2>
                            <span>Kategori dapat digunakan</span>
                        </div>

                        <div className="kategori-summary-icon">
                            <CheckCircle2 size={24} />
                        </div>
                    </div>
                </div>

                <div className="kategori-summary-card summary-inactive">
                    <div className="kategori-summary-content">
                        <div>
                            <p>Kategori Nonaktif</p>
                            <h2>{kategoriNonaktif}</h2>
                            <span>Kategori dinonaktifkan</span>
                        </div>

                        <div className="kategori-summary-icon">
                            <XCircle size={24} />
                        </div>
                    </div>
                </div>

                <div className="kategori-summary-card summary-products">
                    <div className="kategori-summary-content">
                        <div>
                            <p>Total Produk</p>
                            <h2>{totalProduk}</h2>
                            <span>Produk dalam kategori</span>
                        </div>

                        <div className="kategori-summary-icon">
                            <Package size={24} />
                        </div>
                    </div>
                </div>

            </div>

            {/* TABLE CARD */}
            <div className="kategori-table-card">

                <div className="kategori-table-header">
                    <div>
                        <h3>Daftar Kategori</h3>
                        <p>
                            Kelola seluruh kategori produk UMKM.
                        </p>
                    </div>

                    <div className="kategori-total-badge">
                        <Tag size={15} />
                        {totalKategori} Kategori
                    </div>
                </div>

                {/* SEARCH */}
                <div className="kategori-toolbar">
                    <div className="kategori-search">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Cari nama atau deskripsi kategori..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {/* TABLE */}
                {loading ? (
                    <div className="kategori-state">
                        <RefreshCw
                            size={30}
                            className="kategori-spin"
                        />
                        <h3>Memuat Data Kategori</h3>
                        <p>Mohon tunggu sebentar...</p>
                    </div>
                ) : filteredCategories.length === 0 ? (
                    <div className="kategori-state">
                        <div className="kategori-empty-icon">
                            {search ? (
                                <Search size={30} />
                            ) : (
                                <Shapes size={30} />
                            )}
                        </div>

                        <h3>
                            {search
                                ? 'Kategori Tidak Ditemukan'
                                : 'Belum Ada Kategori'}
                        </h3>

                        <p>
                            {search
                                ? 'Coba gunakan kata kunci pencarian lainnya.'
                                : 'Silakan tambahkan kategori produk terlebih dahulu.'}
                        </p>

                        {!search && (
                            <button
                                type="button"
                                className="kategori-empty-btn"
                                onClick={openAddModal}
                            >
                                <Plus size={16} />
                                Tambah Kategori
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="kategori-table-responsive">
                        <table className="kategori-table">
                            <thead>
                                <tr>
                                    <th>No.</th>
                                    <th>Nama Kategori</th>
                                    <th>Deskripsi</th>
                                    <th>Jumlah Produk</th>
                                    <th>Status</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredCategories.map((category, index) => (
                                    <tr key={category.id}>
                                        <td className="kategori-number">
                                            {index + 1}
                                        </td>

                                        <td>
                                            <div className="kategori-name">
                                                <div className="kategori-avatar">
                                                    <Tag size={19} />
                                                </div>

                                                <div>
                                                    <strong>
                                                        {category.nama_kategori}
                                                    </strong>
                                                    <span>
                                                        ID: {category.id}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="kategori-description">
                                                {category.deskripsi || (
                                                    <span className="kategori-no-description">
                                                        Tidak ada deskripsi
                                                    </span>
                                                )}
                                            </div>
                                        </td>

                                        <td>
                                            <div className="kategori-product-count">
                                                <Package size={16} />
                                                <strong>
                                                    {category.products_count ?? 0}
                                                </strong>
                                                <span>Produk</span>
                                            </div>
                                        </td>

                                        <td>
                                            <span
                                                className={
                                                    category.is_active
                                                        ? 'kategori-status kategori-status-active'
                                                        : 'kategori-status kategori-status-inactive'
                                                }
                                            >
                                                <span></span>

                                                {category.is_active
                                                    ? 'Aktif'
                                                    : 'Nonaktif'}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="kategori-actions">

                                                <button
                                                    type="button"
                                                    className="kategori-action-edit"
                                                    title="Edit kategori"
                                                    onClick={() =>
                                                        openEditModal(category.id)
                                                    }
                                                    disabled={processing}
                                                >
                                                    <Pencil size={15} />
                                                </button>

                                                <button
                                                    type="button"
                                                    className={
                                                        category.is_active
                                                            ? 'kategori-action-toggle'
                                                            : 'kategori-action-activate'
                                                    }
                                                    title={
                                                        category.is_active
                                                            ? 'Nonaktifkan'
                                                            : 'Aktifkan'
                                                    }
                                                    onClick={() =>
                                                        handleToggleStatus(category)
                                                    }
                                                    disabled={processing}
                                                >
                                                    <Power size={15} />
                                                </button>

                                                <button
                                                    type="button"
                                                    className="kategori-action-delete"
                                                    title="Hapus kategori"
                                                    onClick={() =>
                                                        handleDelete(category)
                                                    }
                                                    disabled={processing}
                                                >
                                                    <Trash2 size={15} />
                                                </button>

                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* FOOTER */}
                {!loading && filteredCategories.length > 0 && (
                    <div className="kategori-table-footer">
                        Menampilkan <strong>{filteredCategories.length}</strong>{' '}
                        dari <strong>{totalKategori}</strong> kategori
                    </div>
                )}
            </div>

            {/* MODAL TAMBAH / EDIT */}
            {showModal && (
                <div
                    className="kategori-modal-overlay"
                    onClick={closeModal}
                >
                    <div
                        className="kategori-modal-content"
                        onClick={(e) => e.stopPropagation()}
                    >

                        {/* MODAL HEADER */}
                        <div className="kategori-modal-header">
                            <div className="kategori-modal-title">
                                <div className="kategori-modal-icon">
                                    {editId ? (
                                        <Pencil size={21} />
                                    ) : (
                                        <Plus size={22} />
                                    )}
                                </div>

                                <div>
                                    <h2>
                                        {editId
                                            ? 'Edit Kategori'
                                            : 'Tambah Kategori'}
                                    </h2>

                                    <p>
                                        {editId
                                            ? 'Perbarui informasi kategori produk.'
                                            : 'Tambahkan kategori produk UMKM baru.'}
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="kategori-modal-close"
                                onClick={closeModal}
                                disabled={processing}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* MODAL FORM */}
                        <form
                            onSubmit={handleSubmit}
                            className="kategori-form"
                        >

                            <div className="kategori-form-group">
                                <label htmlFor="nama_kategori">
                                    Nama Kategori
                                    <span>*</span>
                                </label>

                                <div className="kategori-input-wrapper">
                                    <Tag size={17} />

                                    <input
                                        type="text"
                                        id="nama_kategori"
                                        name="nama_kategori"
                                        value={form.nama_kategori}
                                        onChange={handleChange}
                                        placeholder="Contoh: Makanan dan Minuman"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="kategori-form-group">
                                <label htmlFor="deskripsi">
                                    Deskripsi Kategori
                                </label>

                                <div className="kategori-textarea-wrapper">
                                    <FileText size={17} />

                                    <textarea
                                        id="deskripsi"
                                        name="deskripsi"
                                        value={form.deskripsi}
                                        onChange={handleChange}
                                        placeholder="Masukkan deskripsi kategori..."
                                        rows="4"
                                    />
                                </div>
                            </div>

                            <div className="kategori-active-option">
                                <label>
                                    <input
                                        type="checkbox"
                                        name="is_active"
                                        checked={form.is_active}
                                        onChange={handleChange}
                                    />

                                    <span className="kategori-custom-check">
                                        <CheckCircle2 size={16} />
                                    </span>

                                    <span className="kategori-active-text">
                                        <strong>Kategori Aktif</strong>
                                        <small>
                                            Kategori dapat digunakan pada produk UMKM.
                                        </small>
                                    </span>
                                </label>
                            </div>

                            {/* MODAL FOOTER */}
                            <div className="kategori-modal-actions">
                                <button
                                    type="button"
                                    className="kategori-cancel-btn"
                                    onClick={closeModal}
                                    disabled={processing}
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    className="kategori-save-btn"
                                    disabled={processing}
                                >
                                    {processing ? (
                                        <>
                                            <RefreshCw
                                                size={16}
                                                className="kategori-spin"
                                            />
                                            Menyimpan...
                                        </>
                                    ) : (
                                        <>
                                            <Save size={16} />
                                            {editId
                                                ? 'Simpan Perubahan'
                                                : 'Tambah Kategori'}
                                        </>
                                    )}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Kategori;
