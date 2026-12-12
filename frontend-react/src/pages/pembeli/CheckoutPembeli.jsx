import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    ShoppingBag,
    MapPin,
    Package,
    Store,
    FileText,
    CheckCircle2,
    AlertCircle,
    RefreshCw,
    ClipboardCheck,
    Banknote,
    Landmark,
    Upload,
    CreditCard,
} from 'lucide-react';

import API_URL from '../../services/api';
import './CheckoutPembeli.css';

function CheckoutPembeli() {
    const navigate = useNavigate();

    const [items, setItems] = useState([]);
    const [totalItem, setTotalItem] = useState(0);
    const [totalHarga, setTotalHarga] = useState(0);

    const [alamat, setAlamat] = useState('');
    const [catatan, setCatatan] = useState('');

    const [orders, setOrders] = useState([]);
    const [paymentData, setPaymentData] = useState({});
    const [paidOrders, setPaidOrders] = useState([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [payingOrder, setPayingOrder] = useState(null);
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

    const fetchCart = async () => {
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
                throw new Error(result.message || 'Gagal mengambil keranjang.');
            }

            const cart = result.data || {};

            setItems(cart.items || []);
            setTotalItem(cart.total_item || 0);
            setTotalHarga(cart.total_harga || 0);
        } catch (err) {
            setError(err.message || 'Terjadi kesalahan saat mengambil keranjang.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    const handlePaymentChange = (orderId, field, value) => {
        setPaymentData((prev) => ({
            ...prev,
            [orderId]: {
                metode_pembayaran: 'transfer',
                ...prev[orderId],
                [field]: value,
            },
        }));
    };

    // MEMBUAT PESANAN
    const handleCheckout = async (e) => {
        e.preventDefault();

        if (!alamat.trim()) {
            setError('Alamat pengiriman wajib diisi.');
            return;
        }

        if (items.length === 0) {
            setError('Keranjang belanja masih kosong.');
            return;
        }

        try {
            setSubmitting(true);
            setError('');
            setSuccess('');

            const response = await fetch(`${API_URL}/pembeli/checkout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    alamat_pengiriman: alamat.trim(),
                    catatan: catatan.trim() || null,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                const validationErrors = result.errors
                    ? Object.values(result.errors).flat().join(' ')
                    : '';

                throw new Error(
                    validationErrors ||
                    result.message ||
                    'Checkout gagal dilakukan.'
                );
            }

            // Backend sekarang mengembalikan array pesanan
            const createdOrders = Array.isArray(result.data)
                ? result.data
                : [result.data];

            if (!createdOrders.length) {
                throw new Error('Data pesanan tidak ditemukan.');
            }

            setOrders(createdOrders);

            // Metode pembayaran awal setiap pesanan adalah transfer
            const initialPaymentData = {};

            createdOrders.forEach((order) => {
                initialPaymentData[order.id] = {
                    metode_pembayaran: 'transfer',
                    bukti_pembayaran: null,
                };
            });

            setPaymentData(initialPaymentData);
            setSuccess('Checkout berhasil. Silakan selesaikan pembayaran setiap UMKM.');
            window.scrollTo({ top: 0, behavior: 'smooth' });

        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    // MEMBAYAR SATU PESANAN
    const handlePayment = async (order) => {
        const selectedPayment = paymentData[order.id] || {};
        const metode = selectedPayment.metode_pembayaran || 'transfer';
        const bukti = selectedPayment.bukti_pembayaran;

        if (metode === 'transfer' && !bukti) {
            setError(`Silakan unggah bukti transfer untuk pesanan ${order.kode_pesanan}.`);
            return;
        }

        if (
            metode === 'transfer' &&
            (
                !order.umkm?.nama_bank ||
                !order.umkm?.nomor_rekening ||
                !order.umkm?.atas_nama_rekening
            )
        ) {
            setError(`Rekening ${order.umkm?.nama_umkm || 'UMKM'} belum lengkap.`);
            return;
        }

        try {
            setPayingOrder(order.id);
            setError('');
            setSuccess('');

            const formData = new FormData();

            formData.append('metode_pembayaran', metode);

            if (metode === 'transfer' && bukti) {
                formData.append('bukti_pembayaran', bukti);
            }

            const response = await fetch(
                `${API_URL}/pembeli/orders/${order.id}/payment`,
                {
                    method: 'POST',
                    headers: {
                        Accept: 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: formData,
                }
            );

            const result = await response.json();

            if (!response.ok) {
                const validationErrors = result.errors
                    ? Object.values(result.errors).flat().join(' ')
                    : '';

                throw new Error(
                    validationErrors ||
                    result.message ||
                    'Pembayaran gagal dikirim.'
                );
            }

            setPaidOrders((prev) => [...prev, order.id]);

            setSuccess(
                `Pembayaran untuk ${order.umkm?.nama_umkm || 'UMKM'} berhasil dikirim.`
            );

        } catch (err) {
            setError(err.message);
        } finally {
            setPayingOrder(null);
        }
    };

    const allOrdersPaid =
        orders.length > 0 &&
        orders.every((order) => paidOrders.includes(order.id));

    if (loading) {
        return (
            <div className="checkout-loading">
                <RefreshCw size={30} className="checkout-loading-icon" />
                <p>Memuat ringkasan pesanan...</p>
            </div>
        );
    }

    return (
        <div className="checkout-page">

            {/* HEADER */}
            <div className="checkout-header">
                <div>
                    <span className="checkout-eyebrow">
                        <ClipboardCheck size={15} />
                        KONFIRMASI PEMESANAN
                    </span>

                    <h1>Checkout</h1>
                    <p>
                        Lengkapi informasi pengiriman dan pembayaran
                        produk UMKM pilihanmu.
                    </p>
                </div>

                <div className="checkout-header-icon">
                    <ShoppingBag size={31} />
                </div>
            </div>

            {/* ERROR */}
            {error && (
                <div className="checkout-alert">
                    <AlertCircle size={19} />
                    <span>{error}</span>
                    <button onClick={() => setError('')}>×</button>
                </div>
            )}

            {/* SUCCESS */}
            {success && (
                <div className="checkout-alert checkout-alert-success">
                    <CheckCircle2 size={19} />
                    <span>{success}</span>
                    <button onClick={() => setSuccess('')}>×</button>
                </div>
            )}

            {/* TAHAP PEMBAYARAN SETELAH CHECKOUT */}
            {orders.length > 0 ? (
                <div className="checkout-payment-stage">

                    <div className="checkout-card">
                        <div className="checkout-card-heading">
                            <div className="checkout-heading-icon">
                                <CheckCircle2 size={20} />
                            </div>

                            <div>
                                <h2>Pesanan Berhasil Dibuat</h2>
                                <p>
                                    Pesanan telah dipisahkan berdasarkan UMKM.
                                    Selesaikan pembayaran untuk setiap pesanan.
                                </p>
                            </div>
                        </div>

                        <div className="checkout-summary-row">
                            <span>Jumlah pesanan</span>
                            <strong>{orders.length} UMKM</strong>
                        </div>

                        <div className="checkout-summary-row">
                            <span>Total belanja</span>
                            <strong>
                                {formatRupiah(
                                    orders.reduce(
                                        (total, order) =>
                                            total + Number(order.total_harga || 0),
                                        0
                                    )
                                )}
                            </strong>
                        </div>
                    </div>

                    {orders.map((order) => {
                        const umkm = order.umkm || {};
                        const payment = paymentData[order.id] || {};
                        const isPaid = paidOrders.includes(order.id);
                        const isPaying = payingOrder === order.id;

                        return (
                            <div className="checkout-card checkout-order-payment" key={order.id}>

                                <div className="checkout-card-heading">
                                    <div className="checkout-heading-icon">
                                        <Store size={20} />
                                    </div>

                                    <div>
                                        <h2>{umkm.nama_umkm || 'UMKM Desa Gilang'}</h2>
                                        <p>
                                            Kode pesanan: {order.kode_pesanan}
                                        </p>
                                    </div>
                                </div>

                                {/* PRODUK PESANAN */}
                                <div className="checkout-product-list">
                                    {(order.items || []).map((item) => (
                                        <div
                                            className="checkout-product-item"
                                            key={item.id}
                                        >
                                            <div className="checkout-product-image">
                                                <Package size={25} />
                                            </div>

                                            <div className="checkout-product-info">
                                                <h3>{item.nama_produk}</h3>
                                                <p>
                                                    {item.quantity} × {formatRupiah(item.harga)}
                                                </p>
                                            </div>

                                            <strong className="checkout-product-subtotal">
                                                {formatRupiah(item.subtotal)}
                                            </strong>
                                        </div>
                                    ))}
                                </div>

                                <div className="checkout-summary-total">
                                    <span>Total pesanan</span>
                                    <strong>{formatRupiah(order.total_harga)}</strong>
                                </div>

                                {isPaid ? (
                                    <div className="checkout-payment-selected">
                                        <CheckCircle2 size={19} />
                                        Pembayaran berhasil dikirim dan menunggu konfirmasi UMKM.
                                    </div>
                                ) : (
                                    <>
                                        <div className="checkout-payment-options">
                                            <button
                                                type="button"
                                                className={`checkout-payment-option ${
                                                    payment.metode_pembayaran === 'transfer' ? 'active' : ''
                                                }`}
                                                onClick={() =>
                                                    handlePaymentChange(
                                                        order.id,
                                                        'metode_pembayaran',
                                                        'transfer'
                                                    )
                                                }
                                            >
                                                <Landmark size={21} />
                                                <span>Transfer Bank</span>
                                            </button>

                                            <button
                                                type="button"
                                                className={`checkout-payment-option ${
                                                    payment.metode_pembayaran === 'tunai' ? 'active' : ''
                                                }`}
                                                onClick={() =>
                                                    handlePaymentChange(
                                                        order.id,
                                                        'metode_pembayaran',
                                                        'tunai'
                                                    )
                                                }
                                            >
                                                <Banknote size={21} />
                                                <span>Tunai / COD</span>
                                            </button>
                                        </div>

                                        {payment.metode_pembayaran === 'transfer' && (
                                            <>
                                                <div className="checkout-transfer-box">
                                                    <div className="checkout-transfer-title">
                                                        <Landmark size={19} />
                                                        <strong>Rekening Pembayaran UMKM</strong>
                                                    </div>

                                                    <div className="checkout-bank-card">
                                                        <span>Nama Bank</span>
                                                        <strong>{umkm.nama_bank || 'Belum tersedia'}</strong>

                                                        <span>Nomor Rekening</span>
                                                        <strong>{umkm.nomor_rekening || 'Belum tersedia'}</strong>

                                                        <span>Atas Nama</span>
                                                        <strong>{umkm.atas_nama_rekening || 'Belum tersedia'}</strong>
                                                    </div>

                                                    <p>
                                                        Transfer sesuai total pesanan ke rekening
                                                        milik UMKM tersebut.
                                                    </p>
                                                </div>

                                                <div className="checkout-form-group">
                                                    <label>
                                                        <Upload size={16} />
                                                        Bukti Transfer
                                                        <span>*</span>
                                                    </label>

                                                    <input
                                                        type="file"
                                                        accept="image/jpeg,image/png,image/webp"
                                                        onChange={(e) =>
                                                            handlePaymentChange(
                                                                order.id,
                                                                'bukti_pembayaran',
                                                                e.target.files?.[0] || null
                                                            )
                                                        }
                                                    />

                                                    {payment.bukti_pembayaran && (
                                                        <small>
                                                            File dipilih: {payment.bukti_pembayaran.name}
                                                        </small>
                                                    )}
                                                </div>
                                            </>
                                        )}

                                        {payment.metode_pembayaran === 'tunai' && (
                                            <div className="checkout-payment-description">
                                                <Banknote size={18} />
                                                Bayar secara tunai kepada penjual atau kurir
                                                sesuai ketentuan UMKM.
                                            </div>
                                        )}

                                        <button
                                            type="button"
                                            className="checkout-submit-button"
                                            disabled={isPaying}
                                            onClick={() => handlePayment(order)}
                                        >
                                            {isPaying ? (
                                                <>
                                                    <RefreshCw
                                                        size={17}
                                                        className="checkout-loading-icon"
                                                    />
                                                    Mengirim Pembayaran...
                                                </>
                                            ) : (
                                                <>
                                                    Kirim Pembayaran
                                                    <CreditCard size={18} />
                                                </>
                                            )}
                                        </button>
                                    </>
                                )}
                            </div>
                        );
                    })}

                    {allOrdersPaid && (
                        <div className="checkout-card checkout-complete">
                            <CheckCircle2 size={35} />
                            <h2>Semua Pembayaran Berhasil Dikirim!</h2>
                            <p>
                                Seluruh pembayaran pesanan telah dikirim
                                dan menunggu konfirmasi masing-masing UMKM.
                            </p>

                            <button
                                className="checkout-submit-button"
                                onClick={() => navigate('/pembeli/pesanan')}
                            >
                                Lihat Pesanan Saya
                                <ArrowLeft size={18} />
                            </button>
                        </div>
                    )}
                </div>
            ) : items.length === 0 ? (
                <div className="checkout-empty">
                    <div className="checkout-empty-icon">
                        <ShoppingBag size={45} />
                    </div>

                    <h2>Belum Ada Produk untuk Checkout</h2>
                    <p>
                        Keranjang belanjamu masih kosong. Pilih produk
                        terlebih dahulu dari Marketplace.
                    </p>

                    <button
                        onClick={() => navigate('/pembeli/marketplace')}
                    >
                        <ArrowLeft size={17} />
                        Kembali ke Marketplace
                    </button>
                </div>
            ) : (
                <form onSubmit={handleCheckout}>
                    <div className="checkout-content">

                        {/* FORM PENGIRIMAN */}
                        <div className="checkout-left">

                            <div className="checkout-card">
                                <div className="checkout-card-heading">
                                    <div className="checkout-heading-icon">
                                        <MapPin size={20} />
                                    </div>

                                    <div>
                                        <h2>Informasi Pengiriman</h2>
                                        <p>
                                            Masukkan alamat tujuan pesananmu.
                                        </p>
                                    </div>
                                </div>

                                <div className="checkout-form-group">
                                    <label htmlFor="alamat-pengiriman">
                                        Alamat Pengiriman
                                        <span>*</span>
                                    </label>

                                    <textarea
                                        id="alamat-pengiriman"
                                        rows="5"
                                        placeholder="Masukkan alamat lengkap, nama jalan, nomor rumah, RT/RW, desa/kelurahan, kecamatan, dan informasi lainnya..."
                                        value={alamat}
                                        onChange={(e) => setAlamat(e.target.value)}
                                        required
                                    />

                                    <small>
                                        Pastikan alamat yang dimasukkan sudah benar.
                                    </small>
                                </div>

                                <div className="checkout-form-group">
                                    <label htmlFor="catatan-pesanan">
                                        Catatan untuk Penjual
                                        <span className="optional-label">
                                            (Opsional)
                                        </span>
                                    </label>

                                    <textarea
                                        id="catatan-pesanan"
                                        rows="3"
                                        placeholder="Contoh: Mohon dikemas dengan aman..."
                                        value={catatan}
                                        onChange={(e) => setCatatan(e.target.value)}
                                    />
                                </div>
                            </div>

                            {/* DAFTAR PRODUK */}
                            <div className="checkout-card">
                                <div className="checkout-card-heading">
                                    <div className="checkout-heading-icon">
                                        <Package size={20} />
                                    </div>

                                    <div>
                                        <h2>Produk yang Dipesan</h2>
                                        <p>
                                            Periksa kembali produk pilihanmu.
                                        </p>
                                    </div>
                                </div>

                                <div className="checkout-product-list">
                                    {items.map((item) => {
                                        const product = item.product || {};
                                        const subtotal =
                                            Number(product.harga || 0) *
                                            Number(item.quantity || 0);

                                        return (
                                            <div
                                                className="checkout-product-item"
                                                key={item.id}
                                            >
                                                <div className="checkout-product-image">
                                                    {product.gambar ? (
                                                        <img
                                                            src={getImageUrl(product.gambar)}
                                                            alt={product.nama_produk}
                                                            onError={(e) => {
                                                                e.currentTarget.style.display = 'none';
                                                            }}
                                                        />
                                                    ) : (
                                                        <Package size={27} />
                                                    )}
                                                </div>

                                                <div className="checkout-product-info">
                                                    <span>
                                                        {product.category?.nama_kategori || 'Produk UMKM'}
                                                    </span>

                                                    <h3>{product.nama_produk}</h3>

                                                    <div className="checkout-product-store">
                                                        <Store size={13} />
                                                        {product.umkm?.nama_umkm || 'UMKM Desa Gilang'}
                                                    </div>

                                                    <p>
                                                        {item.quantity} × {formatRupiah(product.harga)}
                                                    </p>
                                                </div>

                                                <strong className="checkout-product-subtotal">
                                                    {formatRupiah(subtotal)}
                                                </strong>
                                            </div>
                                        );
                                    })}
                                </div>

                                <button
                                    type="button"
                                    className="checkout-edit-cart"
                                    onClick={() => navigate('/pembeli/cart')}
                                >
                                    <ArrowLeft size={15} />
                                    Ubah Keranjang
                                </button>
                            </div>
                        </div>

                        {/* RINGKASAN */}
                        <aside className="checkout-summary">
                            <div className="checkout-summary-heading">
                                <h2>Ringkasan Pesanan</h2>
                                <ShoppingBag size={21} />
                            </div>

                            <div className="checkout-summary-row">
                                <span>Total Produk</span>
                                <strong>{totalItem} item</strong>
                            </div>

                            <div className="checkout-summary-row">
                                <span>Subtotal Produk</span>
                                <strong>{formatRupiah(totalHarga)}</strong>
                            </div>

                            <div className="checkout-summary-divider"></div>

                            <div className="checkout-summary-total">
                                <span>Total Pembayaran</span>
                                <strong>{formatRupiah(totalHarga)}</strong>
                            </div>

                            <p className="checkout-summary-note">
                                Total dihitung berdasarkan harga dan jumlah
                                produk dalam keranjang. Biaya lain, jika ada,
                                belum termasuk.
                            </p>

                            <button
                                type="submit"
                                className="checkout-submit-button"
                                disabled={submitting || items.length === 0}
                            >
                                {submitting ? (
                                    <>
                                        <RefreshCw size={17} className="checkout-loading-icon" />
                                        Memproses Pesanan...
                                    </>
                                ) : (
                                    <>
                                        Buat Pesanan
                                        <CheckCircle2 size={18} />
                                    </>
                                )}
                            </button>

                            <div className="checkout-secure-note">
                                <FileText size={15} />
                                Periksa kembali data sebelum membuat pesanan.
                            </div>
                        </aside>
                    </div>
                </form>
            )}
        </div>
    );
}

export default CheckoutPembeli;
