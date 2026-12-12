import { useEffect, useState, useCallback } from 'react';
import {
    Plus,
    Search,
    Package,
    Pencil,
    Trash2,
    Eye,
    X,
    ImagePlus,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    Power,
    AlertCircle,
    CheckCircle2,
    Boxes,
} from 'lucide-react';

import API_URL from '../../services/api';
import './ProdukUmkm.css';

const ProdukUmkm = () => {
    const token = localStorage.getItem('token');

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('semua');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);

    const [showModal, setShowModal] = useState(false);
    const [showDetail, setShowDetail] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [preview, setPreview] = useState('');

    const [form, setForm] = useState({
        nama_produk: '',
        category_id: '',
        deskripsi: '',
        harga: '',
        stok: '',
        gambar: null,
    });

    const [formError, setFormError] = useState('');

    const headers = {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
    };

    const getImageUrl = (path) => {
        if (!path) return '';

        if (path.startsWith('http')) return path;

        const baseUrl = API_URL.replace(/\/api\/?$/, '');

        return `${baseUrl}/storage/${path}`;
    };

    // AMBIL DATA PRODUK
    const fetchProducts = useCallback(async (currentPage = 1) => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(
                `${API_URL}/umkm/products?page=${currentPage}`,
                { headers }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Gagal mengambil data produk.');
            }

            const pagination = result.data;

            setProducts(pagination.data || []);
            setPage(pagination.current_page || currentPage);
            setLastPage(pagination.last_page || 1);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [token]);

    // AMBIL KATEGORI
    const fetchCategories = useCallback(async () => {
        try {
            const response = await fetch(
                `${API_URL}/umkm/categories`,
                { headers }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Gagal mengambil kategori.');
            }

            const categoryData = result.data;

            setCategories(
                Array.isArray(categoryData)
                    ? categoryData
                    : categoryData?.data || []
            );

        } catch (err) {
            console.error('Gagal mengambil kategori:', err.message);
        }
    }, [token]);

    useEffect(() => {
        fetchProducts(1);
        fetchCategories();
    }, [fetchProducts, fetchCategories]);

    // RESET FORM
    const resetForm = () => {
        setForm({
            nama_produk: '',
            category_id: '',
            deskripsi: '',
            harga: '',
            stok: '',
            gambar: null,
        });

        setPreview('');
        setFormError('');
        setSelectedProduct(null);
    };

    // BUKA MODAL TAMBAH
    const handleAdd = () => {
        resetForm();
        setShowModal(true);
    };

    // BUKA MODAL EDIT
    const handleEdit = (product) => {
        setSelectedProduct(product);

        setForm({
            nama_produk: product.nama_produk || '',
            category_id: product.category_id || '',
            deskripsi: product.deskripsi || '',
            harga: product.harga || '',
            stok: product.stok ?? '',
            gambar: null,
        });

        setPreview(
            product.gambar ? getImageUrl(product.gambar) : ''
        );

        setFormError('');
        setShowModal(true);
    };

    // INPUT FORM
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    // PILIH GAMBAR
    const handleImageChange = (e) => {
        const file = e.target.files[0];

        if (!file) return;

        if (file.size > 2 * 1024 * 1024) {
            setFormError('Ukuran gambar maksimal 2 MB.');
            e.target.value = '';
            return;
        }

        setForm((prev) => ({
            ...prev,
            gambar: file,
        }));

        setPreview(URL.createObjectURL(file));
        setFormError('');
    };

    // SIMPAN PRODUK
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setFormError('');

            const formData = new FormData();

            formData.append('nama_produk', form.nama_produk);
            formData.append('category_id', form.category_id || '');
            formData.append('deskripsi', form.deskripsi);
            formData.append('harga', form.harga);
            formData.append('stok', form.stok);

            if (form.gambar) {
                formData.append('gambar', form.gambar);
            }

            const isEdit = Boolean(selectedProduct);

            const url = isEdit
                ? `${API_URL}/umkm/products/${selectedProduct.id}`
                : `${API_URL}/umkm/products`;

            // Method spoofing untuk update FormData Laravel
            if (isEdit) {
                formData.append('_method', 'PUT');
            }

            const response = await fetch(url, {
                method: 'POST',
                headers,
                body: formData,
            });

            const result = await response.json();

            if (!response.ok) {
                const validationMessage = result.errors
                    ? Object.values(result.errors).flat().join('\n')
                    : result.message;

                throw new Error(
                    validationMessage || 'Gagal menyimpan produk.'
                );
            }

            alert(result.message || 'Produk berhasil disimpan.');

            setShowModal(false);
            resetForm();

            fetchProducts(isEdit ? page : 1);

        } catch (err) {
            setFormError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // LIHAT DETAIL
    const handleDetail = async (product) => {
        try {
            const response = await fetch(
                `${API_URL}/umkm/products/${product.id}`,
                { headers }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Gagal mengambil detail produk.');
            }

            setSelectedProduct(result.data);
            setShowDetail(true);

        } catch (err) {
            alert(err.message);
        }
    };

    // UBAH STATUS
    const handleToggleStatus = async (product) => {
        const nextStatus = product.status === 'aktif'
            ? 'nonaktif'
            : 'aktif';

        const confirmed = window.confirm(
            `Yakin ingin mengubah status produk menjadi ${nextStatus}?`
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `${API_URL}/umkm/products/${product.id}/status`,
                {
                    method: 'PATCH',
                    headers,
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Gagal mengubah status produk.');
            }

            fetchProducts(page);

        } catch (err) {
            alert(err.message);
        }
    };

    // HAPUS PRODUK
    const handleDelete = async (product) => {
        const confirmed = window.confirm(
            `Apakah kamu yakin ingin menghapus produk "${product.nama_produk}"?`
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `${API_URL}/umkm/products/${product.id}`,
                {
                    method: 'DELETE',
                    headers,
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Gagal menghapus produk.');
            }

            alert(result.message || 'Produk berhasil dihapus.');

            fetchProducts(products.length === 1 && page > 1 ? page - 1 : page);

        } catch (err) {
            alert(err.message);
        }
    };

    // FILTER PRODUK
    const filteredProducts = products.filter((product) => {
        const keyword = search.toLowerCase();

        const matchSearch =
            product.nama_produk?.toLowerCase().includes(keyword);

        const matchStatus =
            filterStatus === 'semua' || product.status === filterStatus;

        return matchSearch && matchStatus;
    });

    const formatRupiah = (value) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(value || 0);
    };

    return (
        <div className="produk-page">

            {/* HEADER */}
            <div className="produk-header">
                <div>
                    <span className="produk-eyebrow">
                        MANAJEMEN TOKO
                    </span>

                    <h1>Produk Saya</h1>

                    <p>
                        Kelola produk UMKM yang kamu jual di SideMapan.
                    </p>
                </div>

                <button
                    className="produk-add-button"
                    onClick={handleAdd}
                >
                    <Plus size={19} />
                    Tambah Produk
                </button>
            </div>

            {/* INFORMASI */}
            <div className="produk-info-banner">
                <div className="produk-info-icon">
                    <Package size={22} />
                </div>

                <div>
                    <h3>Kelola Produk UMKM</h3>
                    <p>
                        Pastikan nama, harga, stok, dan informasi produk
                        selalu diperbarui agar pembeli mudah menemukan produkmu.
                    </p>
                </div>
            </div>

            {/* STATISTIK */}
            <div className="produk-summary">
                <div className="produk-summary-card">
                    <div className="produk-summary-icon green">
                        <Boxes size={21} />
                    </div>

                    <div>
                        <span>Produk Ditampilkan</span>
                        <h3>{filteredProducts.length}</h3>
                    </div>
                </div>

                <div className="produk-summary-card">
                    <div className="produk-summary-icon blue">
                        <CheckCircle2 size={21} />
                    </div>

                    <div>
                        <span>Produk Aktif</span>
                        <h3>
                            {filteredProducts.filter(
                                (item) => item.status === 'aktif'
                            ).length}
                        </h3>
                    </div>
                </div>

                <div className="produk-summary-card">
                    <div className="produk-summary-icon orange">
                        <AlertCircle size={21} />
                    </div>

                    <div>
                        <span>Produk Nonaktif</span>
                        <h3>
                            {filteredProducts.filter(
                                (item) => item.status === 'nonaktif'
                            ).length}
                        </h3>
                    </div>
                </div>
            </div>

            {/* DAFTAR PRODUK */}
            <div className="produk-content-card">

                <div className="produk-content-header">
                    <div>
                        <h2>Daftar Produk</h2>
                        <p>Daftar produk yang dikelola tokomu.</p>
                    </div>

                    <button
                        className="produk-refresh-button"
                        onClick={() => fetchProducts(page)}
                        title="Muat ulang"
                    >
                        <RefreshCw size={17} />
                    </button>
                </div>

                {/* FILTER */}
                <div className="produk-filter">
                    <div className="produk-search">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Cari nama produk..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                    >
                        <option value="semua">Semua Status</option>
                        <option value="aktif">Aktif</option>
                        <option value="nonaktif">Nonaktif</option>
                    </select>
                </div>

                {/* ERROR */}
                {error && (
                    <div className="produk-error">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                {/* LOADING */}
                {loading ? (
                    <div className="produk-loading">
                        <RefreshCw className="spin" size={28} />
                        <p>Memuat data produk...</p>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="produk-empty">
                        <div className="produk-empty-icon">
                            <Package size={35} />
                        </div>

                        <h3>Belum Ada Produk</h3>

                        <p>
                            {search || filterStatus !== 'semua'
                                ? 'Produk yang kamu cari tidak ditemukan.'
                                : 'Mulai tambahkan produk pertama untuk tokomu.'}
                        </p>

                        {!search && filterStatus === 'semua' && (
                            <button
                                className="produk-add-button"
                                onClick={handleAdd}
                            >
                                <Plus size={18} />
                                Tambah Produk
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        <div className="produk-table-wrapper">
                            <table className="produk-table">
                                <thead>
                                    <tr>
                                        <th>Produk</th>
                                        <th>Kategori</th>
                                        <th>Harga</th>
                                        <th>Stok</th>
                                        <th>Status</th>
                                        <th>Aksi</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredProducts.map((product) => (
                                        <tr key={product.id}>
                                            <td>
                                                <div className="produk-name-cell">
                                                    <div className="produk-thumbnail">
                                                        {product.gambar ? (
                                                            <img
                                                                src={getImageUrl(product.gambar)}
                                                                alt={product.nama_produk}
                                                            />
                                                        ) : (
                                                            <Package size={22} />
                                                        )}
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {product.nama_produk}
                                                        </strong>

                                                        <span>
                                                            ID Produk: #{product.id}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                {product.category?.nama_kategori || '-'}
                                            </td>

                                            <td className="produk-price">
                                                {formatRupiah(product.harga)}
                                            </td>

                                            <td>{product.stok}</td>

                                            <td>
                                                <span className={`produk-status ${product.status}`}>
                                                    {product.status === 'aktif'
                                                        ? 'Aktif'
                                                        : 'Nonaktif'}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="produk-actions">
                                                    <button
                                                        className="action-detail"
                                                        title="Detail"
                                                        onClick={() => handleDetail(product)}
                                                    >
                                                        <Eye size={17} />
                                                    </button>

                                                    <button
                                                        className="action-edit"
                                                        title="Edit"
                                                        onClick={() => handleEdit(product)}
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        className="action-status"
                                                        title="Ubah status"
                                                        onClick={() => handleToggleStatus(product)}
                                                    >
                                                        <Power size={17} />
                                                    </button>

                                                    <button
                                                        className="action-delete"
                                                        title="Hapus"
                                                        onClick={() => handleDelete(product)}
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* PAGINATION */}
                        <div className="produk-pagination">
                            <span>
                                Halaman {page} dari {lastPage}
                            </span>

                            <div>
                                <button
                                    disabled={page <= 1}
                                    onClick={() => fetchProducts(page - 1)}
                                >
                                    <ChevronLeft size={17} />
                                    Sebelumnya
                                </button>

                                <button
                                    disabled={page >= lastPage}
                                    onClick={() => fetchProducts(page + 1)}
                                >
                                    Selanjutnya
                                    <ChevronRight size={17} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* MODAL TAMBAH / EDIT */}
            {showModal && (
                <div
                    className="produk-modal-overlay"
                    onClick={() => {
                        setShowModal(false);
                        resetForm();
                    }}
                >
                    <div
                        className="produk-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="produk-modal-header">
                            <div>
                                <h2>
                                    {selectedProduct ? 'Edit Produk' : 'Tambah Produk'}
                                </h2>

                                <p>
                                    Lengkapi informasi produk tokomu.
                                </p>
                            </div>

                            <button
                                onClick={() => {
                                    setShowModal(false);
                                    resetForm();
                                }}
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            {formError && (
                                <div className="produk-form-error">
                                    <AlertCircle size={17} />
                                    <span>{formError}</span>
                                </div>
                            )}

                            <div className="produk-form-group">
                                <label>Nama Produk *</label>

                                <input
                                    type="text"
                                    name="nama_produk"
                                    value={form.nama_produk}
                                    onChange={handleChange}
                                    placeholder="Masukkan nama produk"
                                    required
                                />
                            </div>

                            <div className="produk-form-group">
                                <label>Kategori</label>

                                <select
                                    name="category_id"
                                    value={form.category_id}
                                    onChange={handleChange}
                                >
                                    <option value="">Pilih kategori</option>

                                    {categories.map((category) => (
                                        <option
                                            key={category.id}
                                            value={category.id}
                                        >
                                            {category.nama_kategori}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="produk-form-group">
                                <label>Deskripsi Produk</label>

                                <textarea
                                    name="deskripsi"
                                    value={form.deskripsi}
                                    onChange={handleChange}
                                    placeholder="Jelaskan produk yang kamu jual..."
                                    rows="4"
                                />
                            </div>

                            <div className="produk-form-row">
                                <div className="produk-form-group">
                                    <label>Harga (Rp) *</label>

                                    <input
                                        type="number"
                                        name="harga"
                                        value={form.harga}
                                        onChange={handleChange}
                                        min="0"
                                        placeholder="Contoh: 15000"
                                        required
                                    />
                                </div>

                                <div className="produk-form-group">
                                    <label>Stok *</label>

                                    <input
                                        type="number"
                                        name="stok"
                                        value={form.stok}
                                        onChange={handleChange}
                                        min="0"
                                        placeholder="Jumlah stok"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="produk-form-group">
                                <label>Foto Produk</label>

                                <label className="produk-upload-area">
                                    {preview ? (
                                        <img
                                            src={preview}
                                            alt="Preview produk"
                                        />
                                    ) : (
                                        <>
                                            <ImagePlus size={30} />

                                            <strong>
                                                Klik untuk memilih gambar
                                            </strong>

                                            <span>
                                                JPG, PNG, WEBP (maksimal 2 MB)
                                            </span>
                                        </>
                                    )}

                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleImageChange}
                                    />
                                </label>
                            </div>

                            <div className="produk-modal-footer">
                                <button
                                    type="button"
                                    className="produk-cancel-button"
                                    onClick={() => {
                                        setShowModal(false);
                                        resetForm();
                                    }}
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    className="produk-save-button"
                                    disabled={saving}
                                >
                                    {saving
                                        ? 'Menyimpan...'
                                        : selectedProduct
                                            ? 'Simpan Perubahan'
                                            : 'Tambah Produk'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL DETAIL */}
            {showDetail && selectedProduct && (
                <div
                    className="produk-modal-overlay"
                    onClick={() => setShowDetail(false)}
                >
                    <div
                        className="produk-modal produk-detail-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="produk-modal-header">
                            <div>
                                <h2>Detail Produk</h2>
                                <p>Informasi lengkap produk tokomu.</p>
                            </div>

                            <button onClick={() => setShowDetail(false)}>
                                <X size={21} />
                            </button>
                        </div>

                        <div className="produk-detail-image">
                            {selectedProduct.gambar ? (
                                <img
                                    src={getImageUrl(selectedProduct.gambar)}
                                    alt={selectedProduct.nama_produk}
                                />
                            ) : (
                                <Package size={45} />
                            )}
                        </div>

                        <h3 className="produk-detail-name">
                            {selectedProduct.nama_produk}
                        </h3>

                        <div className="produk-detail-grid">
                            <div>
                                <span>Kategori</span>
                                <strong>
                                    {selectedProduct.category?.nama_kategori || '-'}
                                </strong>
                            </div>

                            <div>
                                <span>Harga</span>
                                <strong>
                                    {formatRupiah(selectedProduct.harga)}
                                </strong>
                            </div>

                            <div>
                                <span>Stok</span>
                                <strong>{selectedProduct.stok}</strong>
                            </div>

                            <div>
                                <span>Status</span>
                                <strong>
                                    {selectedProduct.status === 'aktif'
                                        ? 'Aktif'
                                        : 'Nonaktif'}
                                </strong>
                            </div>
                        </div>

                        <div className="produk-detail-description">
                            <span>Deskripsi</span>
                            <p>
                                {selectedProduct.deskripsi || 'Tidak ada deskripsi produk.'}
                            </p>
                        </div>

                        <button
                            className="produk-save-button produk-detail-close"
                            onClick={() => setShowDetail(false)}
                        >
                            Tutup
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProdukUmkm;
