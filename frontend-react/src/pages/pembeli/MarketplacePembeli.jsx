import { useEffect, useCallback, useState } from 'react';
import {
    Search,
    SlidersHorizontal,
    Store,
    ShoppingCart,
    Eye,
    ChevronLeft,
    ChevronRight,
    Package,
    X,
    RotateCcw
} from 'lucide-react';
import API_URL from '../../services/api';
import './MarketplacePembeli.css';

const MarketplacePembeli = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [search, setSearch] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [sort, setSort] = useState('terbaru');

    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState(null);

    const [showFilter, setShowFilter] = useState(false);

    const token = localStorage.getItem('token');

    const getImageUrl = (path) => {
        if (!path) return null;

        if (path.startsWith('http')) return path;

        const baseUrl = API_URL.replace(/\/api\/?$/, '');

        return `${baseUrl}/storage/${path}`;
    };

    const fetchCategories = useCallback(async () => {
        try {
            const response = await fetch(`${API_URL}/pembeli/categories`, {
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });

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
            console.error('Kategori:', err);
        }
    }, [token]);

    const fetchProducts = useCallback(async (currentPage = 1) => {
        setLoading(true);
        setError('');

        try {
            const params = new URLSearchParams();

            if (search.trim()) params.append('search', search.trim());
            if (categoryId) params.append('category_id', categoryId);
            if (minPrice !== '') params.append('min_price', minPrice);
            if (maxPrice !== '') params.append('max_price', maxPrice);

            params.append('sort', sort);
            params.append('page', currentPage);

            const response = await fetch(
                `${API_URL}/pembeli/marketplace?${params.toString()}`,
                {
                    headers: {
                        Accept: 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Gagal mengambil produk.');
            }

            const productData = result.data;

            setProducts(productData?.data || []);
            setPagination(productData || null);
            setPage(productData?.current_page || currentPage);

        } catch (err) {
            setError(err.message || 'Terjadi kesalahan saat mengambil produk.');
            setProducts([]);
            setPagination(null);
        } finally {
            setLoading(false);
        }
    }, [token, search, categoryId, minPrice, maxPrice, sort]);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchProducts(1);
        }, 350);

        return () => clearTimeout(timer);
    }, [fetchProducts]);

    const handleResetFilter = () => {
        setSearch('');
        setCategoryId('');
        setMinPrice('');
        setMaxPrice('');
        setSort('terbaru');
        setPage(1);
    };

    const handlePageChange = (newPage) => {
        if (
            newPage < 1 ||
            (pagination && newPage > pagination.last_page)
        ) {
            return;
        }

        fetchProducts(newPage);
    };

    const formatRupiah = (value) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(Number(value || 0));
    };

    return (
        <div className="marketplace-page">

            {/* HEADER */}
            <div className="marketplace-header">
                <div>
                    <span className="marketplace-eyebrow">
                        MARKETPLACE SIDEMAPAN
                    </span>

                    <h1>Temukan Produk Lokal</h1>

                    <p>
                        Dukung UMKM Desa Gilang dengan membeli produk
                        unggulan dari pelaku usaha lokal.
                    </p>
                </div>

                <div className="marketplace-header-icon">
                    <Store size={38} />
                </div>
            </div>

            {/* SEARCH */}
            <div className="marketplace-search-section">
                <div className="marketplace-search-box">
                    <Search size={20} />

                    <input
                        type="text"
                        placeholder="Cari nama produk..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                    />

                    {search && (
                        <button
                            type="button"
                            onClick={() => setSearch('')}
                            className="marketplace-clear-search"
                        >
                            <X size={17} />
                        </button>
                    )}
                </div>

                <button
                    type="button"
                    className={`marketplace-filter-button ${showFilter ? 'active' : ''}`}
                    onClick={() => setShowFilter(!showFilter)}
                >
                    <SlidersHorizontal size={18} />
                    Filter
                </button>
            </div>

            {/* FILTER */}
            {showFilter && (
                <div className="marketplace-filter-panel">

                    <div className="marketplace-filter-item">
                        <label>Kategori Produk</label>

                        <select
                            value={categoryId}
                            onChange={(e) => {
                                setCategoryId(e.target.value);
                                setPage(1);
                            }}
                        >
                            <option value="">Semua Kategori</option>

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

                    <div className="marketplace-filter-item">
                        <label>Harga Minimum</label>

                        <input
                            type="number"
                            min="0"
                            placeholder="Contoh: 10000"
                            value={minPrice}
                            onChange={(e) => {
                                setMinPrice(e.target.value);
                                setPage(1);
                            }}
                        />
                    </div>

                    <div className="marketplace-filter-item">
                        <label>Harga Maksimum</label>

                        <input
                            type="number"
                            min="0"
                            placeholder="Contoh: 100000"
                            value={maxPrice}
                            onChange={(e) => {
                                setMaxPrice(e.target.value);
                                setPage(1);
                            }}
                        />
                    </div>

                    <button
                        type="button"
                        className="marketplace-reset-button"
                        onClick={handleResetFilter}
                    >
                        <RotateCcw size={16} />
                        Reset Filter
                    </button>

                </div>
            )}

            {/* SORT AND TOTAL */}
            <div className="marketplace-toolbar">
                <div>
                    <h2>Produk UMKM</h2>

                    <span>
                        {pagination?.total ?? products.length} produk ditemukan
                    </span>
                </div>

                <div className="marketplace-sort">
                    <label>Urutkan:</label>

                    <select
                        value={sort}
                        onChange={(e) => {
                            setSort(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="terbaru">Terbaru</option>
                        <option value="termurah">Harga Terendah</option>
                        <option value="termahal">Harga Tertinggi</option>
                    </select>
                </div>
            </div>

            {/* ERROR */}
            {error && (
                <div className="marketplace-error">
                    {error}
                </div>
            )}

            {/* PRODUCT LIST */}
            {loading ? (
                <div className="marketplace-loading">
                    <div className="marketplace-spinner"></div>
                    <p>Memuat produk marketplace...</p>
                </div>
            ) : products.length > 0 ? (

                <div className="marketplace-product-grid">

                    {products.map((product) => (
                        <div
                            className="marketplace-product-card"
                            key={product.id}
                        >

                            <div className="marketplace-product-image">
                                {product.gambar ? (
                                    <img
                                        src={getImageUrl(product.gambar)}
                                        alt={product.nama_produk}
                                        onError={(e) => {
                                            e.currentTarget.style.display = 'none';
                                        }}
                                    />
                                ) : (
                                    <div className="marketplace-no-image">
                                        <Package size={38} />
                                        <span>Belum ada gambar</span>
                                    </div>
                                )}

                                {product.category?.nama_kategori && (
                                    <span className="marketplace-category-badge">
                                        {product.category.nama_kategori}
                                    </span>
                                )}
                            </div>

                            <div className="marketplace-product-content">

                                <div className="marketplace-product-store">
                                    <Store size={14} />

                                    <span>
                                        {product.umkm?.nama_umkm || 'UMKM Desa Gilang'}
                                    </span>
                                </div>

                                <h3>{product.nama_produk}</h3>

                                <div className="marketplace-product-price">
                                    {formatRupiah(product.harga)}
                                </div>

                                <div className="marketplace-product-stock">
                                    Stok: {product.stok}
                                </div>

                                <button
                                    type="button"
                                    className="marketplace-detail-button"
                                    onClick={() => {
                                        window.location.href = `/pembeli/marketplace/${product.id}`;
                                    }}
                                >
                                    <Eye size={17} />
                                    Lihat Detail
                                </button>

                            </div>
                        </div>
                    ))}

                </div>

            ) : (
                <div className="marketplace-empty">
                    <div className="marketplace-empty-icon">
                        <ShoppingCart size={36} />
                    </div>

                    <h3>Produk Tidak Ditemukan</h3>

                    <p>
                        Belum ada produk yang sesuai dengan pencarian atau filter kamu.
                    </p>

                    <button
                        type="button"
                        onClick={handleResetFilter}
                    >
                        Reset Pencarian
                    </button>
                </div>
            )}

            {/* PAGINATION */}
            {!loading && pagination && pagination.last_page > 1 && (
                <div className="marketplace-pagination">

                    <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => handlePageChange(page - 1)}
                    >
                        <ChevronLeft size={18} />
                        Sebelumnya
                    </button>

                    <span>
                        Halaman <strong>{page}</strong> dari{' '}
                        <strong>{pagination.last_page}</strong>
                    </span>

                    <button
                        type="button"
                        disabled={page >= pagination.last_page}
                        onClick={() => handlePageChange(page + 1)}
                    >
                        Selanjutnya
                        <ChevronRight size={18} />
                    </button>

                </div>
            )}

        </div>
    );
};

export default MarketplacePembeli;
