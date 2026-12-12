import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    ShoppingBag,
    Store,
    Package,
    Plus,
    Minus,
    Trash2,
    RefreshCw,
    ShoppingCart,
    AlertCircle,
    CheckCircle2,
    ArrowRight,
    Tag,
} from 'lucide-react';

import API_URL from '../../services/api';
import './CartPembeli.css';

function CartPembeli() {
    const navigate = useNavigate();

    const [items, setItems] = useState([]);
    const [totalItem, setTotalItem] = useState(0);
    const [totalHarga, setTotalHarga] = useState(0);

    const [loading, setLoading] = useState(true);
    const [updatingItem, setUpdatingItem] = useState(null);
    const [deletingItem, setDeletingItem] = useState(null);
    const [clearing, setClearing] = useState(false);

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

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

        if (gambar.startsWith('http')) return gambar;

        const cleanPath = gambar
            .replace(/^\/+/, '')
            .replace(/^storage\//, '');

        return `${storageBase}/storage/${cleanPath}`;
    };

    const fetchCart = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(`${API_URL}/pembeli/cart`, {
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Gagal mengambil data keranjang.'
                );
            }

            const cart = result.data || {};

            setItems(cart.items || []);
            setTotalItem(Number(cart.total_item) || 0);
            setTotalHarga(Number(cart.total_harga) || 0);
        } catch (err) {
            setError(err.message || 'Terjadi kesalahan saat mengambil keranjang.');
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchCart();
    }, [fetchCart]);

    // MENGUBAH JUMLAH PRODUK
    const handleQuantityChange = async (item, newQuantity) => {
        const product = item.product || {};
        const stok = Number(product.stok) || 0;

        if (newQuantity < 1) return;

        if (newQuantity > stok) {
            setError(`Stok ${product.nama_produk} hanya tersedia ${stok}.`);
            return;
        }

        try {
            setUpdatingItem(item.id);
            setError('');
            setSuccess('');

            const response = await fetch(
                `${API_URL}/pembeli/cart/${item.id}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        quantity: newQuantity,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Gagal mengubah jumlah produk.'
                );
            }

            await fetchCart();
            setSuccess('Jumlah produk berhasil diperbarui.');
        } catch (err) {
            setError(err.message);
        } finally {
            setUpdatingItem(null);
        }
    };

    // MENGHAPUS SATU PRODUK
    const handleDeleteItem = async (item) => {
        const namaProduk = item.product?.nama_produk || 'produk ini';

        if (!window.confirm(`Hapus ${namaProduk} dari keranjang?`)) {
            return;
        }

        try {
            setDeletingItem(item.id);
            setError('');
            setSuccess('');

            const response = await fetch(
                `${API_URL}/pembeli/cart/${item.id}`,
                {
                    method: 'DELETE',
                    headers: {
                        Accept: 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Gagal menghapus produk.'
                );
            }

            await fetchCart();
            setSuccess('Produk berhasil dihapus dari keranjang.');
        } catch (err) {
            setError(err.message);
        } finally {
            setDeletingItem(null);
        }
    };

    // MENGOSONGKAN SELURUH KERANJANG
    const handleClearCart = async () => {
        if (items.length === 0) return;

        if (!window.confirm('Yakin ingin mengosongkan seluruh keranjang?')) {
            return;
        }

        try {
            setClearing(true);
            setError('');
            setSuccess('');

            const response = await fetch(`${API_URL}/pembeli/cart`, {
                method: 'DELETE',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Gagal mengosongkan keranjang.'
                );
            }

            await fetchCart();
            setSuccess('Seluruh keranjang berhasil dikosongkan.');
        } catch (err) {
            setError(err.message);
        } finally {
            setClearing(false);
        }
    };

    // MENUJU HALAMAN CHECKOUT
    const handleCheckout = () => {
        if (items.length === 0) {
            setError('Keranjang belanja masih kosong.');
            return;
        }

        navigate('/pembeli/checkout');
    };

    if (loading) {
        return (
            <div className="cart-loading">
                <RefreshCw size={30} className="cart-loading-icon" />
                <p>Memuat keranjang belanja...</p>
            </div>
        );
    }

    return (
        <div className="cart-page">

            {/* HEADER */}
            <div className="cart-header">
                <div>
                    <span className="cart-eyebrow">
                        <ShoppingCart size={15} />
                        KERANJANG BELANJA
                    </span>

                    <h1>Keranjang Saya</h1>

                    <p>
                        Periksa produk pilihanmu sebelum melanjutkan
                        ke proses checkout.
                    </p>
                </div>

                <div className="cart-header-icon">
                    <ShoppingBag size={31} />
                </div>
            </div>

            {/* ALERT ERROR */}
            {error && (
                <div className="cart-alert cart-alert-error">
                    <AlertCircle size={19} />
                    <span>{error}</span>
                    <button onClick={() => setError('')}>×</button>
                </div>
            )}

            {/* ALERT SUCCESS */}
            {success && (
                <div className="cart-alert cart-alert-success">
                    <CheckCircle2 size={19} />
                    <span>{success}</span>
                    <button onClick={() => setSuccess('')}>×</button>
                </div>
            )}

            {items.length === 0 ? (
                /* KERANJANG KOSONG */
                <div className="cart-empty">
                    <div className="cart-empty-icon">
                        <ShoppingBag size={48} />
                    </div>

                    <h2>Keranjang Masih Kosong</h2>

                    <p>
                        Kamu belum menambahkan produk ke keranjang.
                        Yuk, temukan produk UMKM menarik dari Desa Gilang!
                    </p>

                    <button
                        onClick={() => navigate('/pembeli/marketplace')}
                    >
                        <ArrowLeft size={17} />
                        Mulai Belanja
                    </button>
                </div>
            ) : (
                <div className="cart-content">

                    {/* DAFTAR PRODUK */}
                    <div className="cart-left">

                        <div className="cart-list-heading">
                            <div>
                                <h2>Produk dalam Keranjang</h2>
                                <p>{totalItem} produk dipilih</p>
                            </div>

                            <button
                                type="button"
                                className="cart-clear-button"
                                onClick={handleClearCart}
                                disabled={clearing}
                            >
                                {clearing ? (
                                    <RefreshCw size={15} className="cart-loading-icon" />
                                ) : (
                                    <Trash2 size={15} />
                                )}
                                Kosongkan
                            </button>
                        </div>

                        <div className="cart-items">
                            {items.map((item) => {
                                const product = item.product || {};
                                const quantity = Number(item.quantity) || 0;
                                const price = Number(product.harga) || 0;
                                const stock = Number(product.stok) || 0;
                                const subtotal = price * quantity;

                                const imageUrl = getImageUrl(product.gambar);

                                return (
                                    <div className="cart-item" key={item.id}>

                                        {/* GAMBAR PRODUK */}
                                        <div className="cart-product-image">
                                            {imageUrl ? (
                                                <img
                                                    src={imageUrl}
                                                    alt={product.nama_produk || 'Produk UMKM'}
                                                    onError={(e) => {
                                                        e.currentTarget.style.display = 'none';
                                                    }}
                                                />
                                            ) : (
                                                <Package size={32} />
                                            )}
                                        </div>

                                        {/* INFORMASI PRODUK */}
                                        <div className="cart-product-info">
                                            <span className="cart-category">
                                                <Tag size={12} />
                                                {product.category?.nama_kategori || 'Produk UMKM'}
                                            </span>

                                            <h3>
                                                {product.nama_produk || 'Produk tidak tersedia'}
                                            </h3>

                                            <div className="cart-store">
                                                <Store size={14} />
                                                {product.umkm?.nama_umkm || 'UMKM Desa Gilang'}
                                            </div>

                                            <strong className="cart-product-price">
                                                {formatRupiah(price)}
                                            </strong>

                                            <span className="cart-stock">
                                                Stok tersedia: {stock}
                                            </span>
                                        </div>

                                        {/* JUMLAH DAN SUBTOTAL */}
                                        <div className="cart-item-action">

                                            <div className="cart-quantity-control">
                                                <button
                                                    type="button"
                                                    aria-label="Kurangi jumlah"
                                                    disabled={
                                                        quantity <= 1 ||
                                                        updatingItem === item.id
                                                    }
                                                    onClick={() =>
                                                        handleQuantityChange(
                                                            item,
                                                            quantity - 1
                                                        )
                                                    }
                                                >
                                                    <Minus size={15} />
                                                </button>

                                                <span>
                                                    {updatingItem === item.id ? (
                                                        <RefreshCw
                                                            size={14}
                                                            className="cart-loading-icon"
                                                        />
                                                    ) : quantity}
                                                </span>

                                                <button
                                                    type="button"
                                                    aria-label="Tambah jumlah"
                                                    disabled={
                                                        quantity >= stock ||
                                                        updatingItem === item.id
                                                    }
                                                    onClick={() =>
                                                        handleQuantityChange(
                                                            item,
                                                            quantity + 1
                                                        )
                                                    }
                                                >
                                                    <Plus size={15} />
                                                </button>
                                            </div>

                                            <strong className="cart-item-subtotal">
                                                {formatRupiah(subtotal)}
                                            </strong>

                                            <button
                                                type="button"
                                                className="cart-delete-button"
                                                onClick={() => handleDeleteItem(item)}
                                                disabled={deletingItem === item.id}
                                            >
                                                {deletingItem === item.id ? (
                                                    <RefreshCw
                                                        size={15}
                                                        className="cart-loading-icon"
                                                    />
                                                ) : (
                                                    <Trash2 size={15} />
                                                )}
                                                Hapus
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <button
                            type="button"
                            className="cart-back-marketplace"
                            onClick={() => navigate('/pembeli/marketplace')}
                        >
                            <ArrowLeft size={16} />
                            Lanjut Belanja
                        </button>
                    </div>

                    {/* RINGKASAN KERANJANG */}
                    <aside className="cart-summary">
                        <div className="cart-summary-heading">
                            <h2>Ringkasan Belanja</h2>
                            <ShoppingBag size={21} />
                        </div>

                        <div className="cart-summary-row">
                            <span>Total Produk</span>
                            <strong>{totalItem} item</strong>
                        </div>

                        <div className="cart-summary-row">
                            <span>Jumlah Jenis Produk</span>
                            <strong>{items.length} produk</strong>
                        </div>

                        <div className="cart-summary-divider"></div>

                        <div className="cart-summary-total">
                            <span>Total Harga</span>
                            <strong>{formatRupiah(totalHarga)}</strong>
                        </div>

                        <p className="cart-summary-note">
                            Total dihitung berdasarkan harga dan jumlah
                            produk dalam keranjang. Biaya pengiriman,
                            jika ada, belum termasuk.
                        </p>

                        <button
                            type="button"
                            className="cart-checkout-button"
                            onClick={handleCheckout}
                            disabled={items.length === 0}
                        >
                            Lanjut ke Checkout
                            <ArrowRight size={18} />
                        </button>

                        <div className="cart-secure-note">
                            <CheckCircle2 size={15} />
                            Periksa kembali produk sebelum checkout.
                        </div>
                    </aside>
                </div>
            )}
        </div>
    );
}

export default CartPembeli;
