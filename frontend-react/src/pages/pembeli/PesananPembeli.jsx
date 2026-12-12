import { useCallback, useEffect, useState } from 'react';
import API_URL from '../../services/api';
import {
    ClipboardList,
    Package,
    Clock,
    Truck,
    CheckCircle2,
    XCircle,
    ChevronDown,
    ChevronUp,
    RefreshCw,
    ShoppingBag,
    CreditCard,
    MapPin,
    CalendarDays,
    Banknote,
    Landmark,
    AlertCircle,
} from 'lucide-react';
import './PesananPembeli.css';

const statusLabels = {
    menunggu: 'Menunggu',
    diproses: 'Diproses',
    dikirim: 'Dikirim',
    selesai: 'Selesai',
    dibatalkan: 'Dibatalkan',
    ditolak: 'Ditolak',
};

const statusIcons = {
    menunggu: Clock,
    diproses: Package,
    dikirim: Truck,
    selesai: CheckCircle2,
    dibatalkan: XCircle,
    ditolak: XCircle,
};

// MENENTUKAN STATUS PESANAN BERDASARKAN STATUS SELURUH ITEM
const getOrderDisplayStatus = (order) => {
    if (order.status === 'dibatalkan') {
        return 'dibatalkan';
    }

    const items = order.items || [];

    if (items.length === 0) {
        return order.status || 'menunggu';
    }

    const statuses = items.map((item) => item.status);

    if (statuses.every((status) => status === 'selesai')) {
        return 'selesai';
    }

    if (statuses.every((status) => status === 'ditolak')) {
        return 'ditolak';
    }

    if (statuses.includes('dikirim')) {
        return 'dikirim';
    }

    if (statuses.includes('diproses')) {
        return 'diproses';
    }

    return order.status || 'menunggu';
};

const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(number || 0));
};

const formatTanggal = (date) => {
    if (!date) return '-';

    return new Date(date).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const getMetodePembayaran = (method) => {
    if (method === 'tunai') return 'COD';
    if (method === 'transfer') return 'Transfer Bank';
    return 'Belum ada pembayaran';
};

// LABEL STATUS PEMBAYARAN PER ITEM
const getStatusPembayaran = (status) => {
    if (!status || status === 'menunggu') {
        return 'Menunggu konfirmasi';
    }

    if (status === 'disetujui') {
        return 'Disetujui';
    }

    if (status === 'ditolak') {
        return 'Ditolak';
    }

    if (status === 'berhasil' || status === 'dikonfirmasi') {
        return 'Dikonfirmasi';
    }

    return status;
};

// CLASS STATUS PEMBAYARAN
const getPaymentStatusClass = (status) => {
    if (status === 'ditolak') {
        return 'payment-ditolak';
    }

    if (status === 'disetujui') {
        return 'payment-disetujui';
    }

    return 'payment-menunggu';
};

function PesananPembeli() {
    const [orders, setOrders] = useState([]);
    const [activeFilter, setActiveFilter] = useState('semua');
    const [expandedOrder, setExpandedOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [cancellingId, setCancellingId] = useState(null);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const token = localStorage.getItem('token');

    // MENGAMBIL DATA PESANAN PEMBELI
    const fetchOrders = useCallback(async (showLoading = true) => {
        if (showLoading) {
            setLoading(true);
        } else {
            setRefreshing(true);
        }

        setError('');

        try {
            const response = await fetch(`${API_URL}/pembeli/orders`, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Gagal mengambil data pesanan.'
                );
            }

            setOrders(result.data?.data || []);
        } catch (err) {
            setError(
                err.message || 'Terjadi kesalahan saat mengambil pesanan.'
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token]);

    // LOAD DATA PERTAMA KALI
    useEffect(() => {
        fetchOrders();

        const message = window.history.state?.usr?.successMessage;

        if (message) {
            setSuccessMessage(message);
        }
    }, [fetchOrders]);

    // MEMPERBARUI STATUS SECARA OTOMATIS
    useEffect(() => {
        const handleFocus = () => {
            fetchOrders(false);
        };

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                fetchOrders(false);
            }
        };

        window.addEventListener('focus', handleFocus);

        document.addEventListener(
            'visibilitychange',
            handleVisibilityChange
        );

        const interval = setInterval(() => {
            if (document.visibilityState === 'visible') {
                fetchOrders(false);
            }
        }, 10000);

        return () => {
            window.removeEventListener('focus', handleFocus);

            document.removeEventListener(
                'visibilitychange',
                handleVisibilityChange
            );

            clearInterval(interval);
        };
    }, [fetchOrders]);

    // MEMBATALKAN PESANAN
    const handleCancelOrder = async (orderId) => {
        const confirmed = window.confirm(
            'Apakah kamu yakin ingin membatalkan pesanan ini? Stok produk akan dikembalikan.'
        );

        if (!confirmed) return;

        setCancellingId(orderId);
        setError('');
        setSuccessMessage('');

        try {
            const response = await fetch(
                `${API_URL}/pembeli/orders/${orderId}/cancel`,
                {
                    method: 'PUT',
                    headers: {
                        Accept: 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Pesanan gagal dibatalkan.'
                );
            }

            setSuccessMessage(
                result.message || 'Pesanan berhasil dibatalkan.'
            );

            await fetchOrders(false);
        } catch (err) {
            setError(
                err.message || 'Terjadi kesalahan saat membatalkan pesanan.'
            );
        } finally {
            setCancellingId(null);
        }
    };

    // MEMBUKA DAN MENUTUP DETAIL PESANAN
    const handleToggleDetail = (orderId) => {
        setExpandedOrder((current) =>
            current === orderId ? null : orderId
        );
    };

    // FILTER PESANAN
    const filters = [
        { value: 'semua', label: 'Semua' },
        { value: 'menunggu', label: 'Menunggu' },
        { value: 'diproses', label: 'Diproses' },
        { value: 'dikirim', label: 'Dikirim' },
        { value: 'selesai', label: 'Selesai' },
        { value: 'dibatalkan', label: 'Dibatalkan' },
        { value: 'ditolak', label: 'Ditolak' },
    ];

    const filteredOrders = activeFilter === 'semua'
        ? orders
        : orders.filter(
            (order) => getOrderDisplayStatus(order) === activeFilter
        );

    // CLASS STATUS PESANAN
    const getStatusClass = (status) => {
        return `order-status status-${status || 'menunggu'}`;
    };

    // URL GAMBAR PRODUK
    const getImageUrl = (gambar) => {
        if (!gambar) return null;

        if (
            gambar.startsWith('http://') ||
            gambar.startsWith('https://')
        ) {
            return gambar;
        }

        const apiBase = API_URL.replace(/\/+$/, '');
        const storageBase = apiBase.replace(/\/api$/, '');

        const cleanPath = gambar
            .replace(/^\/+/, '')
            .replace(/^storage\//, '');

        return `${storageBase}/storage/${cleanPath}`;
    };

    return (
        <div className="buyer-orders-page">

            {/* HEADER */}
            <div className="orders-page-header">
                <div className="orders-header-icon">
                    <ClipboardList size={25} />
                </div>

                <div className="orders-header-text">
                    <h1>Pesanan Saya</h1>
                    <p>
                        Pantau dan kelola pesanan produk UMKM Desa Gilang.
                    </p>
                </div>

                <button
                    type="button"
                    className="orders-refresh-btn"
                    onClick={() => fetchOrders(false)}
                    disabled={refreshing}
                    title="Muat ulang pesanan"
                >
                    <RefreshCw
                        size={17}
                        className={refreshing ? 'spin-icon' : ''}
                    />
                    <span>Muat Ulang</span>
                </button>
            </div>

            {/* SUCCESS MESSAGE */}
            {successMessage && (
                <div className="orders-alert orders-alert-success">
                    <CheckCircle2 size={19} />
                    <span>{successMessage}</span>

                    <button
                        type="button"
                        onClick={() => setSuccessMessage('')}
                        aria-label="Tutup pesan"
                    >
                        <XCircle size={17} />
                    </button>
                </div>
            )}

            {/* ERROR MESSAGE */}
            {error && (
                <div className="orders-alert orders-alert-error">
                    <AlertCircle size={19} />
                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={() => setError('')}
                        aria-label="Tutup pesan"
                    >
                        <XCircle size={17} />
                    </button>
                </div>
            )}

            {/* FILTER */}
            <div className="orders-filter-wrapper">
                <div className="orders-filter-heading">
                    <h3>Daftar Pesanan</h3>
                    <span>{orders.length} pesanan</span>
                </div>

                <div className="orders-filter-list">
                    {filters.map((filter) => (
                        <button
                            type="button"
                            key={filter.value}
                            className={`orders-filter-btn ${
                                activeFilter === filter.value ? 'active' : ''
                            }`}
                            onClick={() => setActiveFilter(filter.value)}
                        >
                            {filter.label}

                            {filter.value === 'semua' && (
                                <span className="filter-count">
                                    {orders.length}
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            </div>

            {/* LOADING */}
            {loading ? (
                <div className="orders-loading">
                    <div className="orders-spinner"></div>
                    <p>Memuat daftar pesanan...</p>
                </div>
            ) : filteredOrders.length === 0 ? (

                /* EMPTY STATE */
                <div className="orders-empty">
                    <div className="orders-empty-icon">
                        <ShoppingBag size={38} />
                    </div>

                    <h3>
                        {activeFilter === 'semua'
                            ? 'Belum Ada Pesanan'
                            : 'Pesanan Tidak Ditemukan'}
                    </h3>

                    <p>
                        {activeFilter === 'semua'
                            ? 'Kamu belum memiliki pesanan. Yuk, temukan produk UMKM favoritmu!'
                            : `Belum ada pesanan dengan status ${statusLabels[activeFilter] || activeFilter}.`}
                    </p>

                    {activeFilter === 'semua' && (
                        <a
                            href="/pembeli/marketplace"
                            className="orders-shop-btn"
                        >
                            <ShoppingBag size={17} />
                            Belanja Sekarang
                        </a>
                    )}
                </div>
            ) : (

                /* ORDER LIST */
                <div className="orders-list">
                    {filteredOrders.map((order) => {
                        const displayStatus = getOrderDisplayStatus(order);

                        const StatusIcon =
                            statusIcons[displayStatus] || Clock;

                        const isExpanded = expandedOrder === order.id;
                        const items = order.items || [];
                        const payment = order.payment;

                        return (
                            <div className="order-card" key={order.id}>

                                {/* ORDER TOP */}
                                <div className="order-card-top">
                                    <div className="order-code-group">
                                        <div className="order-icon-box">
                                            <Package size={20} />
                                        </div>

                                        <div>
                                            <span className="order-code-label">
                                                Kode Pesanan
                                            </span>

                                            <h3>
                                                {order.kode_pesanan || `#${order.id}`}
                                            </h3>
                                        </div>
                                    </div>

                                    {/* STATUS PESANAN */}
                                    <span className={getStatusClass(displayStatus)}>
                                        <StatusIcon size={15} />
                                        {statusLabels[displayStatus] || displayStatus}
                                    </span>
                                </div>

                                {/* ORDER INFO */}
                                <div className="order-card-info">
                                    <div className="order-info-item">
                                        <CalendarDays size={16} />
                                        <span>
                                            {formatTanggal(order.created_at)}
                                        </span>
                                    </div>

                                    <div className="order-info-item">
                                        <CreditCard size={16} />
                                        <span>
                                            {getMetodePembayaran(
                                                payment?.metode_pembayaran
                                            )}
                                        </span>
                                    </div>

                                    <div className="order-info-item">
                                        <ShoppingBag size={16} />
                                        <span>
                                            {items.length} jenis produk
                                        </span>
                                    </div>
                                </div>

                                {/* PRODUCT PREVIEW */}
                                <div className="order-products-preview">
                                    {items.slice(0, 2).map((item) => (
                                        <div
                                            className="order-product-row"
                                            key={item.id}
                                        >
                                            <div className="order-product-image">
                                                {item.product?.gambar ? (
                                                    <img
                                                        src={getImageUrl(item.product.gambar)}
                                                        alt={item.nama_produk}
                                                        onError={(e) => {
                                                            e.currentTarget.style.display = 'none';
                                                        }}
                                                    />
                                                ) : (
                                                    <Package size={23} />
                                                )}
                                            </div>

                                            <div className="order-product-description">
                                                <h4>
                                                    {item.nama_produk ||
                                                        item.product?.nama_produk ||
                                                        'Produk'}
                                                </h4>

                                                <p>
                                                    {item.quantity} produk
                                                </p>
                                            </div>

                                            <strong>
                                                {formatRupiah(item.subtotal)}
                                            </strong>
                                        </div>
                                    ))}

                                    {items.length > 2 && (
                                        <p className="order-more-items">
                                            +{items.length - 2} produk lainnya
                                        </p>
                                    )}
                                </div>

                                {/* ORDER BOTTOM */}
                                <div className="order-card-bottom">
                                    <div className="order-total">
                                        <span>Total Pesanan</span>

                                        <strong>
                                            {formatRupiah(order.total_harga)}
                                        </strong>
                                    </div>

                                    <div className="order-actions">
                                        <button
                                            type="button"
                                            className="order-detail-btn"
                                            onClick={() =>
                                                handleToggleDetail(order.id)
                                            }
                                        >
                                            {isExpanded
                                                ? 'Tutup Detail'
                                                : 'Detail Pesanan'}

                                            {isExpanded ? (
                                                <ChevronUp size={17} />
                                            ) : (
                                                <ChevronDown size={17} />
                                            )}
                                        </button>

                                        {/* PESANAN HANYA BISA DIBATALKAN SAAT MENUNGGU */}
                                        {displayStatus === 'menunggu' && (
                                            <button
                                                type="button"
                                                className="btn-cancel-order"
                                                onClick={() =>
                                                    handleCancelOrder(order.id)
                                                }
                                                disabled={
                                                    cancellingId === order.id
                                                }
                                            >
                                                {cancellingId === order.id ? (
                                                    <>
                                                        <RefreshCw
                                                            size={16}
                                                            className="spin-icon"
                                                        />
                                                        Membatalkan...
                                                    </>
                                                ) : (
                                                    <>
                                                        <XCircle size={16} />
                                                        Batalkan Pesanan
                                                    </>
                                                )}
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* EXPANDED DETAIL */}
                                {isExpanded && (
                                    <div className="order-detail-panel">
                                        <h4>Informasi Pesanan</h4>

                                        <div className="order-detail-grid">

                                            {/* METODE PEMBAYARAN */}
                                            <div className="order-detail-item">
                                                <span>Metode Pembayaran</span>

                                                <strong>
                                                    {payment?.metode_pembayaran === 'transfer' ? (
                                                        <>
                                                            <Landmark size={15} />
                                                            Transfer Bank
                                                        </>
                                                    ) : payment?.metode_pembayaran === 'tunai' ? (
                                                        <>
                                                            <Banknote size={15} />
                                                            COD
                                                        </>
                                                    ) : (
                                                        'Belum ada pembayaran'
                                                    )}
                                                </strong>
                                            </div>

                                            {/* STATUS PEMBAYARAN PER PRODUK */}
                                            <div className="order-detail-item full">
                                                <span>Status Pembayaran</span>

                                                <div className="order-payment-status-list">
                                                    {items.map((item) => (
                                                        <div
                                                            className="order-payment-status-item"
                                                            key={item.id}
                                                        >
                                                            <span>
                                                                {item.nama_produk ||
                                                                    item.product?.nama_produk ||
                                                                    'Produk'}
                                                            </span>

                                                            <strong
                                                                className={`payment-status ${getPaymentStatusClass(item.status_pembayaran_umkm)}`}
                                                            >
                                                                {getStatusPembayaran(
                                                                    item.status_pembayaran_umkm
                                                                )}
                                                            </strong>

                                                            {item.catatan_pembayaran && (
                                                                <p>
                                                                    Catatan UMKM: {item.catatan_pembayaran}
                                                                </p>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* ALAMAT PENGIRIMAN */}
                                            <div className="order-detail-item full">
                                                <span>Alamat Pengiriman</span>

                                                <strong>
                                                    <MapPin size={15} />
                                                    {order.alamat_pengiriman || '-'}
                                                </strong>
                                            </div>

                                            {/* CATATAN PESANAN */}
                                            <div className="order-detail-item full">
                                                <span>Catatan Pesanan</span>

                                                <strong>
                                                    {order.catatan ||
                                                        'Tidak ada catatan'}
                                                </strong>
                                            </div>
                                        </div>

                                        {/* RINCIAN PRODUK */}
                                        <div className="order-detail-products">
                                            <h4>Rincian Produk</h4>

                                            {items.map((item) => (
                                                <div
                                                    className="order-detail-product"
                                                    key={item.id}
                                                >
                                                    <div>
                                                        <strong>
                                                            {item.nama_produk ||
                                                                item.product?.nama_produk ||
                                                                'Produk'}
                                                        </strong>

                                                        <span>
                                                            {item.quantity} x{' '}
                                                            {formatRupiah(item.harga)}
                                                        </span>
                                                    </div>

                                                    <strong>
                                                        {formatRupiah(item.subtotal)}
                                                    </strong>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default PesananPembeli;
