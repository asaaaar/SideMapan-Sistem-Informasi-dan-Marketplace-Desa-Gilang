import { useCallback, useEffect, useState } from 'react';
import {
    Search,
    Eye,
    Package,
    RefreshCw,
    X,
    ChevronLeft,
    ChevronRight,
    Clock,
    Truck,
    CheckCircle,
    XCircle,
    CreditCard,
    User,
    CalendarDays,
    ShoppingBag,
    AlertCircle,
} from 'lucide-react';

import API_URL from '../../services/api';
import './PesananUmkm.css';

// FILTER STATUS PESANAN
const statusOptions = [
    { value: '', label: 'Semua Status' },
    { value: 'menunggu', label: 'Menunggu' },
    { value: 'diproses', label: 'Diproses' },
    { value: 'dikirim', label: 'Dikirim' },
    { value: 'selesai', label: 'Selesai' },
    { value: 'ditolak', label: 'Ditolak' },
];

// LABEL STATUS
const statusLabels = {
    menunggu: 'Menunggu',
    disetujui: 'Disetujui',
    diproses: 'Diproses',
    dikirim: 'Dikirim',
    selesai: 'Selesai',
    ditolak: 'Ditolak',
};

// FORMAT RUPIAH
const formatRupiah = (value) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);
};

// FORMAT TANGGAL
const formatTanggal = (value) => {
    if (!value) return '-';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '-';

    return date.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });
};

// CLASS STATUS
const getStatusClass = (status) => {
    return `status-${String(status || 'menunggu').toLowerCase()}`;
};

// STATUS PEMBAYARAN PER ITEM
const getItemPaymentStatus = (item) => {
    return item?.status_pembayaran_umkm || 'menunggu';
};

// RINGKASAN STATUS PEMBAYARAN PESANAN
const getOrderPaymentSummary = (order) => {
    const items = order?.items || [];

    if (!order?.payment) {
        return 'Belum Dibayar';
    }

    if (items.length === 0) {
        return 'Menunggu';
    }

    if (
        items.every(
            (item) => item.status_pembayaran_umkm === 'disetujui'
        )
    ) {
        return 'Semua Disetujui';
    }

    if (
        items.every(
            (item) => item.status_pembayaran_umkm === 'ditolak'
        )
    ) {
        return 'Semua Ditolak';
    }

    if (
        items.some(
            (item) => item.status_pembayaran_umkm === 'disetujui'
        )
    ) {
        return 'Sebagian Disetujui';
    }

    if (
        items.some(
            (item) => item.status_pembayaran_umkm === 'ditolak'
        )
    ) {
        return 'Ada yang Ditolak';
    }

    return 'Menunggu';
};

// KODE PESANAN
const getOrderCode = (order) => {
    return (
        order?.kode_pesanan ||
        order?.nomor_pesanan ||
        order?.order_code ||
        `#${order?.id}`
    );
};

// NAMA PEMBELI
const getCustomerName = (order) => {
    return order?.user?.name || order?.user?.nama || 'Pembeli';
};

// NAMA PRODUK
const getProductName = (item) => {
    return item?.product?.nama_produk || item?.nama_produk || 'Produk';
};

// JUMLAH PRODUK
const getQuantity = (item) => {
    return item?.quantity ?? item?.jumlah ?? item?.qty ?? 0;
};

// HARGA PRODUK
const getItemPrice = (item) => {
    return item?.harga ?? item?.price ?? item?.product?.harga ?? 0;
};

// SUBTOTAL PRODUK
const getItemSubtotal = (item) => {
    return (
        item?.subtotal ??
        Number(getItemPrice(item)) * Number(getQuantity(item))
    );
};

function PesananUmkm() {
    const token = localStorage.getItem('token');

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');

    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [totalOrders, setTotalOrders] = useState(0);

    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showDetail, setShowDetail] = useState(false);
    const [detailLoading, setDetailLoading] = useState(false);

    const [updatingItem, setUpdatingItem] = useState(null);
    const [updatingPaymentItem, setUpdatingPaymentItem] = useState(null);

    // HEADER REQUEST
    const headers = {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
    };

    // MENGAMBIL DAFTAR PESANAN
    const fetchOrders = useCallback(async (page = 1, showRefresh = false) => {
        try {
            if (showRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError('');

            const params = new URLSearchParams({
                page: String(page),
            });

            if (statusFilter) {
                params.append('status', statusFilter);
            }

            const response = await fetch(
                `${API_URL}/umkm/orders?${params.toString()}`,
                { headers }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Gagal mengambil data pesanan.'
                );
            }

            const pagination = result.data || {};

            setOrders(
                Array.isArray(pagination.data)
                    ? pagination.data
                    : []
            );

            setCurrentPage(pagination.current_page || 1);
            setLastPage(pagination.last_page || 1);
            setTotalOrders(pagination.total || 0);

        } catch (err) {
            setError(
                err.message || 'Terjadi kesalahan saat mengambil pesanan.'
            );

            setOrders([]);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token, statusFilter]);

    // LOAD AWAL
    useEffect(() => {
        fetchOrders(1);
    }, [fetchOrders]);

    // FILTER STATUS
    const handleFilterChange = (value) => {
        setStatusFilter(value);
        setCurrentPage(1);
    };

    // PENCARIAN
    const handleSearchChange = (value) => {
        setSearch(value);
    };

    const filteredOrders = orders.filter((order) => {
        const keyword = search.toLowerCase();

        return (
            getOrderCode(order).toLowerCase().includes(keyword) ||
            getCustomerName(order).toLowerCase().includes(keyword)
        );
    });

    // MELIHAT DETAIL PESANAN
    const handleDetail = async (id) => {
        try {
            setShowDetail(true);
            setDetailLoading(true);
            setSelectedOrder(null);

            const response = await fetch(
                `${API_URL}/umkm/orders/${id}`,
                { headers }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Gagal mengambil detail pesanan.'
                );
            }

            setSelectedOrder(result.data);

        } catch (err) {
            alert(err.message);
            setShowDetail(false);
        } finally {
            setDetailLoading(false);
        }
    };

    // KONFIRMASI PEMBAYARAN PER PRODUK OLEH UMKM
    const handleUpdatePayment = async (item, newStatus) => {
        const itemId = item?.id;

        if (!itemId) {
            alert('ID item pesanan tidak ditemukan.');
            return;
        }

        if (!selectedOrder?.payment) {
            alert('Data pembayaran belum tersedia.');
            return;
        }

        if (getItemPaymentStatus(item) !== 'menunggu') {
            alert('Pembayaran produk ini sudah dikonfirmasi.');
            return;
        }

        let catatanPembayaran = '';

        // ALASAN WAJIB JIKA PEMBAYARAN DITOLAK
        if (newStatus === 'ditolak') {
            catatanPembayaran = window.prompt(
                'Masukkan alasan penolakan pembayaran:'
            );

            if (catatanPembayaran === null) {
                return;
            }

            if (!catatanPembayaran.trim()) {
                alert('Alasan penolakan wajib diisi.');
                return;
            }
        }

        const confirmation = window.confirm(
            newStatus === 'disetujui'
                ? 'Apakah kamu yakin ingin menyetujui pembayaran produk ini?'
                : 'Apakah kamu yakin ingin menolak pembayaran produk ini?'
        );

        if (!confirmation) return;

        try {
            setUpdatingPaymentItem(itemId);

            const response = await fetch(
                `${API_URL}/umkm/orders/items/${itemId}/payment`,
                {
                    method: 'PUT',
                    headers: {
                        ...headers,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        status: newStatus,
                        catatan_pembayaran: catatanPembayaran || null,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                const validationMessage =
                    result.errors?.catatan_pembayaran?.[0] ||
                    result.errors?.status?.[0] ||
                    result.errors?.payment?.[0];

                throw new Error(
                    validationMessage ||
                    result.message ||
                    'Gagal memperbarui pembayaran.'
                );
            }

            alert(
                result.message || 'Pembayaran berhasil diperbarui.'
            );

            // MUAT ULANG DETAIL
            if (selectedOrder?.id) {
                await handleDetail(selectedOrder.id);
            }

            // MUAT ULANG DAFTAR
            await fetchOrders(currentPage, true);

        } catch (err) {
            alert(err.message);
        } finally {
            setUpdatingPaymentItem(null);
        }
    };

    // MEMPERBARUI STATUS PESANAN
    const handleUpdateStatus = async (item, newStatus) => {
        const itemId = item?.id;

        if (!itemId) {
            alert('ID item pesanan tidak ditemukan.');
            return;
        }

        // PEMBAYARAN HARUS DISETUJUI TERLEBIH DAHULU
        if (
            ['diproses', 'dikirim', 'selesai'].includes(newStatus) &&
            getItemPaymentStatus(item) !== 'disetujui'
        ) {
            alert(
                'Produk hanya dapat diproses setelah pembayaran disetujui oleh UMKM.'
            );
            return;
        }

        const confirmation = window.confirm(
            `Apakah kamu yakin ingin mengubah status item menjadi "${statusLabels[newStatus]}"?`
        );

        if (!confirmation) return;

        try {
            setUpdatingItem(itemId);

            const response = await fetch(
                `${API_URL}/umkm/orders/items/${itemId}/status`,
                {
                    method: 'PUT',
                    headers: {
                        ...headers,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        status: newStatus,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                const validationMessage = result.errors?.status?.[0];

                throw new Error(
                    validationMessage ||
                    result.message ||
                    'Gagal memperbarui status.'
                );
            }

            alert(
                result.message || 'Status item berhasil diperbarui.'
            );

            if (selectedOrder?.id) {
                await handleDetail(selectedOrder.id);
            }

            await fetchOrders(currentPage, true);

        } catch (err) {
            alert(err.message);
        } finally {
            setUpdatingItem(null);
        }
    };

    // PAGINATION
    const handlePageChange = (page) => {
        if (page < 1 || page > lastPage) return;

        fetchOrders(page);
    };

    // STATUS YANG BISA DIPILIH
    const getAvailableStatuses = (item) => {
        // PEMBAYARAN HARUS DISETUJUI
        if (getItemPaymentStatus(item) !== 'disetujui') {
            return [];
        }

        // STATUS FINAL
        if (['selesai', 'ditolak'].includes(item?.status)) {
            return [];
        }

        if (item?.status === 'diproses') {
            return ['dikirim', 'ditolak'];
        }

        if (item?.status === 'dikirim') {
            return ['selesai', 'ditolak'];
        }

        if (!item?.status || item.status === 'menunggu') {
            return ['diproses', 'ditolak'];
        }

        return [];
    };

    return (
        <div className="pesanan-page">

            {/* HEADER */}
            <div className="pesanan-header">
                <div>
                    <span className="pesanan-eyebrow">
                        KELOLA TOKO
                    </span>

                    <h1>Pesanan Masuk</h1>

                    <p>
                        Kelola dan pantau pesanan produk dari pembeli.
                    </p>
                </div>

                <button
                    className="pesanan-refresh"
                    onClick={() => fetchOrders(currentPage, true)}
                    disabled={refreshing}
                >
                    <RefreshCw
                        size={17}
                        className={refreshing ? 'spin' : ''}
                    />

                    {refreshing ? 'Memuat...' : 'Muat Ulang'}
                </button>
            </div>

            {/* SUMMARY */}
            <div className="pesanan-summary">
                <div className="pesanan-summary-icon">
                    <ShoppingBag size={23} />
                </div>

                <div>
                    <span>Total Pesanan pada Halaman Ini</span>
                    <strong>{totalOrders}</strong>
                </div>
            </div>

            {/* TOOLBAR */}
            <div className="pesanan-toolbar">
                <div className="pesanan-search">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Cari kode pesanan atau nama pembeli..."
                        value={search}
                        onChange={(e) => handleSearchChange(e.target.value)}
                    />
                </div>

                <select
                    className="pesanan-filter"
                    value={statusFilter}
                    onChange={(e) => handleFilterChange(e.target.value)}
                >
                    {statusOptions.map((option) => (
                        <option
                            key={option.value}
                            value={option.value}
                        >
                            {option.label}
                        </option>
                    ))}
                </select>
            </div>

            {/* ERROR */}
            {error && (
                <div className="pesanan-error">
                    <AlertCircle size={18} />

                    <span>{error}</span>

                    <button
                        onClick={() => fetchOrders(currentPage)}
                    >
                        Coba Lagi
                    </button>
                </div>
            )}

            {/* TABLE */}
            <div className="pesanan-table-card">
                <div className="pesanan-table-heading">
                    <div>
                        <h3>Daftar Pesanan</h3>

                        <p>
                            Daftar pesanan yang berisi produk tokomu.
                        </p>
                    </div>

                    <span className="pesanan-count">
                        {filteredOrders.length} data
                    </span>
                </div>

                {loading ? (
                    <div className="pesanan-state">
                        <RefreshCw size={25} className="spin" />
                        <p>Memuat data pesanan...</p>
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="pesanan-state">
                        <Package size={38} />

                        <h3>Belum Ada Pesanan</h3>

                        <p>
                            {search
                                ? 'Pesanan yang kamu cari tidak ditemukan.'
                                : 'Pesanan dari pembeli akan muncul di halaman ini.'}
                        </p>
                    </div>
                ) : (
                    <div className="pesanan-table-wrapper">
                        <table className="pesanan-table">
                            <thead>
                                <tr>
                                    <th>Kode Pesanan</th>
                                    <th>Pembeli</th>
                                    <th>Tanggal</th>
                                    <th>Jumlah Item</th>
                                    <th>Pembayaran</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredOrders.map((order) => (
                                    <tr key={order.id}>
                                        <td>
                                            <strong className="pesanan-code">
                                                {getOrderCode(order)}
                                            </strong>
                                        </td>

                                        <td>
                                            <div className="pesanan-customer">
                                                <div className="pesanan-avatar">
                                                    <User size={16} />
                                                </div>

                                                <span>
                                                    {getCustomerName(order)}
                                                </span>
                                            </div>
                                        </td>

                                        <td>
                                            {formatTanggal(order.created_at)}
                                        </td>

                                        <td>
                                            <span className="pesanan-item-count">
                                                {order.items?.length || 0} item
                                            </span>
                                        </td>

                                        <td>
                                            <span className={`pesanan-status ${getStatusClass('menunggu')}`}>
                                                {getOrderPaymentSummary(order)}
                                            </span>
                                        </td>

                                        <td>
                                            <button
                                                className="pesanan-detail-button"
                                                onClick={() => handleDetail(order.id)}
                                            >
                                                <Eye size={16} />
                                                Detail
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* PAGINATION */}
                {!loading && lastPage > 1 && (
                    <div className="pesanan-pagination">
                        <span>
                            Halaman {currentPage} dari {lastPage}
                        </span>

                        <div>
                            <button
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage <= 1}
                            >
                                <ChevronLeft size={18} />
                            </button>

                            <button
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage >= lastPage}
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* MODAL DETAIL */}
            {showDetail && (
                <div
                    className="pesanan-modal-overlay"
                    onClick={() => setShowDetail(false)}
                >
                    <div
                        className="pesanan-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* MODAL HEADER */}
                        <div className="pesanan-modal-header">
                            <div>
                                <span>INFORMASI PESANAN</span>
                                <h2>Detail Pesanan</h2>
                            </div>

                            <button
                                className="pesanan-modal-close"
                                onClick={() => setShowDetail(false)}
                            >
                                <X size={21} />
                            </button>
                        </div>

                        {detailLoading ? (
                            <div className="pesanan-state">
                                <RefreshCw size={25} className="spin" />
                                <p>Memuat detail pesanan...</p>
                            </div>
                        ) : selectedOrder ? (
                            <div className="pesanan-modal-body">

                                {/* DETAIL ATAS */}
                                <div className="pesanan-detail-top">
                                    <div>
                                        <span>Kode Pesanan</span>

                                        <strong>
                                            {getOrderCode(selectedOrder)}
                                        </strong>
                                    </div>

                                    <span className={`pesanan-status ${getStatusClass('menunggu')}`}>
                                        {getOrderPaymentSummary(selectedOrder)}
                                    </span>
                                </div>

                                {/* INFORMASI PESANAN */}
                                <div className="pesanan-info-grid">
                                    <div className="pesanan-info-box">
                                        <User size={18} />

                                        <div>
                                            <span>Nama Pembeli</span>

                                            <strong>
                                                {getCustomerName(selectedOrder)}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="pesanan-info-box">
                                        <CalendarDays size={18} />

                                        <div>
                                            <span>Tanggal Pesanan</span>

                                            <strong>
                                                {formatTanggal(selectedOrder.created_at)}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="pesanan-info-box">
                                        <CreditCard size={18} />

                                        <div>
                                            <span>Status Pembayaran</span>

                                            <strong>
                                                {getOrderPaymentSummary(selectedOrder)}
                                            </strong>
                                        </div>
                                    </div>
                                </div>

                                {/* PRODUK */}
                                <div className="pesanan-products-heading">
                                    <h3>Produk yang Dipesan</h3>

                                    <span>
                                        {selectedOrder.items?.length || 0} item
                                    </span>
                                </div>

                                <div className="pesanan-product-list">
                                    {(selectedOrder.items || []).map((item) => {
                                        const availableStatuses =
                                            getAvailableStatuses(item);

                                        const paymentStatus =
                                            getItemPaymentStatus(item);

                                        return (
                                            <div
                                                className="pesanan-product-card"
                                                key={item.id}
                                            >
                                                {/* INFORMASI PRODUK */}
                                                <div className="pesanan-product-main">
                                                    <div className="pesanan-product-icon">
                                                        <Package size={22} />
                                                    </div>

                                                    <div className="pesanan-product-info">
                                                        <strong>
                                                            {getProductName(item)}
                                                        </strong>

                                                        <span>
                                                            {getQuantity(item)} × {formatRupiah(getItemPrice(item))}
                                                        </span>

                                                        <b>
                                                            {formatRupiah(getItemSubtotal(item))}
                                                        </b>
                                                    </div>

                                                    <span className={`pesanan-status ${getStatusClass(item.status)}`}>
                                                        {statusLabels[item.status] || item.status || 'Menunggu'}
                                                    </span>
                                                </div>

                                                {/* STATUS PEMBAYARAN PRODUK */}
                                                <div className="pesanan-product-payment-status">
                                                    <span className={`pesanan-status ${getStatusClass(paymentStatus)}`}>
                                                        Pembayaran: {statusLabels[paymentStatus] || 'Menunggu'}
                                                    </span>
                                                </div>

                                                {/* TOMBOL KONFIRMASI PEMBAYARAN */}
                                                {paymentStatus === 'menunggu' &&
                                                    selectedOrder.payment && (
                                                        <div className="pesanan-item-actions">
                                                            <label>
                                                                Konfirmasi pembayaran produk:
                                                            </label>

                                                            <div>
                                                                <button
                                                                    className="pesanan-action-diproses"
                                                                    disabled={updatingPaymentItem === item.id}
                                                                    onClick={() =>
                                                                        handleUpdatePayment(item, 'disetujui')
                                                                    }
                                                                >
                                                                    <CheckCircle size={15} />

                                                                    {updatingPaymentItem === item.id
                                                                        ? 'Memproses...'
                                                                        : 'Setujui Pembayaran'}
                                                                </button>

                                                                <button
                                                                    className="pesanan-action-ditolak"
                                                                    disabled={updatingPaymentItem === item.id}
                                                                    onClick={() =>
                                                                        handleUpdatePayment(item, 'ditolak')
                                                                    }
                                                                >
                                                                    <XCircle size={15} />

                                                                    {updatingPaymentItem === item.id
                                                                        ? 'Memproses...'
                                                                        : 'Tolak Pembayaran'}
                                                                </button>
                                                            </div>
                                                        </div>
                                                    )}

                                                {/* CATATAN PENOLAKAN PEMBAYARAN */}
                                                {paymentStatus === 'ditolak' &&
                                                    item.catatan_pembayaran && (
                                                        <p className="pesanan-locked-note">
                                                            Alasan penolakan pembayaran: {item.catatan_pembayaran}
                                                        </p>
                                                    )}

                                                {/* UBAH STATUS PESANAN */}
                                                {availableStatuses.length > 0 && (
                                                    <div className="pesanan-item-actions">
                                                        <label>
                                                            Ubah status item:
                                                        </label>

                                                        <div>
                                                            {availableStatuses.map((status) => (
                                                                <button
                                                                    key={status}
                                                                    className={`pesanan-action-${status}`}
                                                                    disabled={updatingItem === item.id}
                                                                    onClick={() =>
                                                                        handleUpdateStatus(item, status)
                                                                    }
                                                                >
                                                                    {status === 'diproses' && (
                                                                        <Clock size={15} />
                                                                    )}

                                                                    {status === 'dikirim' && (
                                                                        <Truck size={15} />
                                                                    )}

                                                                    {status === 'selesai' && (
                                                                        <CheckCircle size={15} />
                                                                    )}

                                                                    {status === 'ditolak' && (
                                                                        <XCircle size={15} />
                                                                    )}

                                                                    {updatingItem === item.id
                                                                        ? 'Memproses...'
                                                                        : statusLabels[status]}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* STATUS FINAL */}
                                                {['selesai', 'ditolak'].includes(item.status) && (
                                                    <p className="pesanan-locked-note">
                                                        Status item ini sudah final dan tidak dapat diubah.
                                                    </p>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* PERINGATAN PEMBAYARAN */}
                                {selectedOrder.items?.some(
                                    (item) =>
                                        getItemPaymentStatus(item) === 'menunggu'
                                ) && (
                                    <div className="pesanan-payment-warning">
                                        <AlertCircle size={18} />

                                        <span>
                                            Terdapat pembayaran produk yang belum dikonfirmasi.
                                            Silakan periksa dan konfirmasi pembayaran setiap produk.
                                        </span>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="pesanan-state">
                                <p>Detail pesanan tidak tersedia.</p>
                            </div>
                        )}

                        {/* MODAL FOOTER */}
                        <div className="pesanan-modal-footer">
                            <button
                                onClick={() => setShowDetail(false)}
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default PesananUmkm;
