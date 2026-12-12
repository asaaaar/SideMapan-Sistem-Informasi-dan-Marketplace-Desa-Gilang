import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    ShoppingCart,
    Store,
    Package,
    Tag,
    Minus,
    Plus,
    CheckCircle2,
    AlertCircle,
    RefreshCw,
} from 'lucide-react';

import API_URL from '../../services/api';
import './DetailProdukPembeli.css';

function DetailProdukPembeli() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const token = localStorage.getItem('token');

    const apiBase = API_URL.replace(/\/+$/, '');
    const storageBase = apiBase.replace(/\/api$/, '');

    const formatRupiah = (value) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(Number(value) || 0);
    };

    const getImageUrl = (gambar) => {
        if (!gambar) return null;

        if (gambar.startsWith('http')) {
            return gambar;
        }

        const cleanPath = gambar
            .replace(/^\/+/, '')
            .replace(/^storage\//, '');

        return `${storageBase}/storage/${cleanPath}`;
    };

    const fetchProduct = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(
                `${API_URL}/pembeli/marketplace/${id}`,
                {
                    method: 'GET',
                    headers: {
                        Accept: 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Gagal mengambil detail produk.');
            }

            setProduct(result.data);
        } catch (err) {
            setError(err.message || 'Terjadi kesalahan saat mengambil produk.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProduct();
    }, [id]);

    const handleQuantity = (type) => {
        if (!product) return;

        if (type === 'minus') {
            setQuantity((prev) => Math.max(1, prev - 1));
        } else {
            setQuantity((prev) =>
                Math.min(Number(product.stok), prev + 1)
            );
        }
    };

    const handleAddToCart = async () => {
        if (!product || Number(product.stok) < 1) return;

        try {
            setAdding(true);
            setError('');
            setMessage('');

            const response = await fetch(`${API_URL}/pembeli/cart`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    product_id: product.id,
                    quantity: quantity,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Gagal menambahkan produk ke keranjang.');
            }

            setMessage('Produk berhasil ditambahkan ke keranjang!');
        } catch (err) {
            setError(err.message);
        } finally {
            setAdding(false);
        }
    };

    if (loading) {
        return (
            <div className="detail-product-loading">
                <RefreshCw size={30} className="detail-loading-icon" />
                <p>Memuat detail produk...</p>
            </div>
        );
    }

    if (error && !product) {
        return (
            <div className="detail-product-error">
                <AlertCircle size={42} />
                <h2>Produk Tidak Ditemukan</h2>
                <p>{error}</p>
                <button onClick={() => navigate('/pembeli/marketplace')}>
                    <ArrowLeft size={17} />
                    Kembali ke Marketplace
                </button>
            </div>
        );
    }

    if (!product) return null;

    const outOfStock = Number(product.stok) < 1;

    return (
        <div className="detail-product-page">

            {/* BREADCRUMB */}
            <div className="detail-product-breadcrumb">
                <button onClick={() => navigate('/pembeli/marketplace')}>
                    <ArrowLeft size={17} />
                    Kembali ke Marketplace
                </button>
                <span>/</span>
                <span>Detail Produk</span>
            </div>

            {/* NOTIFICATION */}
            {message && (
                <div className="detail-product-alert detail-alert-success">
                    <CheckCircle2 size={18} />
                    <span>{message}</span>
                    <button onClick={() => setMessage('')}>×</button>
                </div>
            )}

            {error && (
                <div className="detail-product-alert detail-alert-error">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                    <button onClick={() => setError('')}>×</button>
                </div>
            )}

            {/* PRODUCT DETAIL */}
            <div className="detail-product-container">

                {/* IMAGE */}
                <div className="detail-product-image-wrapper">
                    {product.gambar ? (
                        <img
                            src={getImageUrl(product.gambar)}
                            alt={product.nama_produk}
                            className="detail-product-image"
                            onError={(e) => {
                                e.currentTarget.style.display = 'none';
                            }}
                        />
                    ) : (
                        <div className="detail-product-image-placeholder">
                            <Package size={75} />
                            <span>Gambar produk belum tersedia</span>
                        </div>
                    )}

                    <span className={`detail-stock-badge ${outOfStock ? 'out' : ''}`}>
                        {outOfStock ? 'Stok Habis' : 'Produk Tersedia'}
                    </span>
                </div>

                {/* INFORMATION */}
                <div className="detail-product-information">

                    <div className="detail-product-category">
                        <Tag size={14} />
                        {product.category?.nama_kategori || 'Produk UMKM'}
                    </div>

                    <h1>{product.nama_produk}</h1>

                    <div className="detail-product-store">
                        <Store size={17} />
                        <span>
                            Dijual oleh <strong>{product.umkm?.nama_umkm || 'UMKM Desa Gilang'}</strong>
                        </span>
                    </div>

                    <div className="detail-product-price">
                        {formatRupiah(product.harga)}
                    </div>

                    <div className="detail-product-stock">
                        <Package size={17} />
                        <span>
                            Stok tersedia: <strong>{product.stok} produk</strong>
                        </span>
                    </div>

                    <div className="detail-product-divider"></div>

                    {/* DESCRIPTION */}
                    <div className="detail-product-description">
                        <h3>Deskripsi Produk</h3>
                        <p>
                            {product.deskripsi ||
                                'Belum ada deskripsi untuk produk ini.'}
                        </p>
                    </div>

                    <div className="detail-product-divider"></div>

                    {/* QUANTITY */}
                    <div className="detail-product-purchase">
                        <label>Jumlah Pembelian</label>

                        <div className="detail-quantity-control">
                            <button
                                onClick={() => handleQuantity('minus')}
                                disabled={quantity <= 1 || outOfStock}
                            >
                                <Minus size={17} />
                            </button>

                            <span>{quantity}</span>

                            <button
                                onClick={() => handleQuantity('plus')}
                                disabled={quantity >= Number(product.stok) || outOfStock}
                            >
                                <Plus size={17} />
                            </button>
                        </div>

                        <span className="detail-quantity-note">
                            Maksimal {product.stok} produk
                        </span>
                    </div>

                    {/* SUBTOTAL */}
                    <div className="detail-product-subtotal">
                        <span>Total Harga</span>
                        <strong>
                            {formatRupiah(Number(product.harga) * quantity)}
                        </strong>
                    </div>

                    {/* ACTION */}
                    <div className="detail-product-actions">
                        <button
                            className="detail-add-cart-button"
                            onClick={handleAddToCart}
                            disabled={adding || outOfStock}
                        >
                            <ShoppingCart size={19} />
                            {adding ? 'Menambahkan...' : 'Tambah ke Keranjang'}
                        </button>

                        <button
                            className="detail-buy-button"
                            onClick={() => navigate('/pembeli/cart')}
                        >
                            Lihat Keranjang
                        </button>
                    </div>
                </div>
            </div>

            {/* INFORMATION BANNER */}
            <div className="detail-product-banner">
                <div className="detail-banner-icon">
                    <Store size={25} />
                </div>
                <div>
                    <h3>Dukung UMKM Lokal Desa Gilang</h3>
                    <p>
                        Dengan membeli produk lokal, kamu ikut membantu
                        mengembangkan usaha masyarakat Desa Gilang.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default DetailProdukPembeli;
