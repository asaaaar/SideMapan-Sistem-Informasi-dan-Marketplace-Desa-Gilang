import { useCallback, useEffect, useState } from 'react';
import {
    ChartNoAxesCombined,
    ShoppingBag,
    Receipt,
    Package,
    Search,
    RefreshCw,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    TrendingUp,
    Filter,
    AlertCircle,
} from 'lucide-react';
import API_URL from '../../services/api';
import './LaporanPenjualanUmkm.css';

const formatRupiah = (value) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);
};

const formatAngka = (value) => {
    return new Intl.NumberFormat('id-ID').format(Number(value) || 0);
};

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

function LaporanPenjualanUmkm() {
    const token = localStorage.getItem('token');

    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');

    const [tanggalMulai, setTanggalMulai] = useState('');
    const [tanggalAkhir, setTanggalAkhir] = useState('');
    const [appliedStart, setAppliedStart] = useState('');
    const [appliedEnd, setAppliedEnd] = useState('');

    const [search, setSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);

    const fetchReport = useCallback(async (page = 1, showRefresh = false) => {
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

            if (appliedStart) {
                params.append('tanggal_mulai', appliedStart);
            }

            if (appliedEnd) {
                params.append('tanggal_akhir', appliedEnd);
            }

            const response = await fetch(
                `${API_URL}/umkm/reports/sales?${params.toString()}`,
                {
                    headers: {
                        Accept: 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const result = await response.json();

            if (!response.ok) {
                const validationMessage =
                    result.errors?.tanggal_akhir?.[0] ||
                    result.errors?.tanggal_mulai?.[0];

                throw new Error(
                    validationMessage ||
                    result.message ||
                    'Gagal mengambil laporan penjualan.'
                );
            }

            setReport(result.data || null);

            const history = result.data?.riwayat_penjualan;

            setCurrentPage(history?.current_page || 1);
            setLastPage(history?.last_page || 1);
        } catch (err) {
            setError(err.message || 'Terjadi kesalahan saat mengambil laporan.');
            setReport(null);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token, appliedStart, appliedEnd]);

    useEffect(() => {
        fetchReport(1);
    }, [fetchReport]);

    const handleApplyFilter = () => {
        if (tanggalMulai && tanggalAkhir && tanggalAkhir < tanggalMulai) {
            setError('Tanggal akhir tidak boleh lebih awal dari tanggal mulai.');
            return;
        }

        setAppliedStart(tanggalMulai);
        setAppliedEnd(tanggalAkhir);
        setCurrentPage(1);
    };

    const handleResetFilter = () => {
        setTanggalMulai('');
        setTanggalAkhir('');
        setAppliedStart('');
        setAppliedEnd('');
        setSearch('');
        setCurrentPage(1);
    };

    const handlePageChange = (page) => {
        if (page < 1 || page > lastPage) return;
        fetchReport(page);
    };

    const ringkasan = report?.ringkasan || {};
    const rincianProduk = report?.rincian_produk || [];
    const riwayat = report?.riwayat_penjualan?.data || [];

    const filteredHistory = riwayat.filter((item) => {
        const keyword = search.toLowerCase();

        const namaProduk =
            item.nama_produk ||
            item.product?.nama_produk ||
            '';

        const namaPembeli =
            item.order?.user?.name ||
            item.order?.user?.nama ||
            '';

        const orderId = String(item.order_id || item.order?.id || '');

        return (
            namaProduk.toLowerCase().includes(keyword) ||
            namaPembeli.toLowerCase().includes(keyword) ||
            orderId.includes(keyword)
        );
    });

    return (
        <div className="laporan-umkm-page">
            <div className="laporan-umkm-header">
                <div>
                    <span className="laporan-umkm-eyebrow">ANALISIS TOKO</span>
                    <h1>Laporan Penjualan</h1>
                    <p>
                        Pantau hasil penjualan dan produk yang berhasil terjual.
                    </p>
                    {report?.nama_umkm && (
                        <div className="laporan-umkm-store">
                            <ShoppingBag size={15} />
                            {report.nama_umkm}
                        </div>
                    )}
                </div>

                <button
                    className="laporan-umkm-refresh"
                    onClick={() => fetchReport(currentPage, true)}
                    disabled={refreshing}
                >
                    <RefreshCw
                        size={17}
                        className={refreshing ? 'laporan-spin' : ''}
                    />
                    {refreshing ? 'Memuat...' : 'Muat Ulang'}
                </button>
            </div>

            <div className="laporan-umkm-filter-card">
                <div className="laporan-umkm-filter-title">
                    <div className="laporan-umkm-filter-icon">
                        <Filter size={18} />
                    </div>
                    <div>
                        <h3>Filter Periode</h3>
                        <p>Pilih rentang tanggal laporan penjualan.</p>
                    </div>
                </div>

                <div className="laporan-umkm-filter-fields">
                    <div className="laporan-umkm-date-field">
                        <label htmlFor="tanggalMulai">Tanggal Mulai</label>
                        <div>
                            <CalendarDays size={17} />
                            <input
                                id="tanggalMulai"
                                type="date"
                                value={tanggalMulai}
                                max={tanggalAkhir || undefined}
                                onChange={(e) => setTanggalMulai(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="laporan-umkm-date-field">
                        <label htmlFor="tanggalAkhir">Tanggal Akhir</label>
                        <div>
                            <CalendarDays size={17} />
                            <input
                                id="tanggalAkhir"
                                type="date"
                                value={tanggalAkhir}
                                min={tanggalMulai || undefined}
                                onChange={(e) => setTanggalAkhir(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="laporan-umkm-filter-actions">
                        <button
                            className="laporan-umkm-apply"
                            onClick={handleApplyFilter}
                        >
                            Terapkan
                        </button>
                        <button
                            className="laporan-umkm-reset"
                            onClick={handleResetFilter}
                        >
                            Reset
                        </button>
                    </div>
                </div>

                {(appliedStart || appliedEnd) && (
                    <div className="laporan-umkm-active-period">
                        Periode aktif: {appliedStart ? formatTanggal(appliedStart) : 'Semua tanggal'}
                        {' — '}
                        {appliedEnd ? formatTanggal(appliedEnd) : 'Sekarang'}
                    </div>
                )}
            </div>

            {error && (
                <div className="laporan-umkm-error">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                    <button onClick={() => fetchReport(1)}>Coba Lagi</button>
                </div>
            )}

            {loading ? (
                <div className="laporan-umkm-loading">
                    <RefreshCw size={27} className="laporan-spin" />
                    <p>Memuat laporan penjualan...</p>
                </div>
            ) : report ? (
                <>
                    <div className="laporan-umkm-summary-grid">
                        <div className="laporan-umkm-summary-card laporan-summary-sales">
                            <div className="laporan-umkm-summary-top">
                                <div className="laporan-umkm-summary-icon">
                                    <TrendingUp size={22} />
                                </div>
                                <span>Total Penjualan</span>
                            </div>
                            <strong>{formatRupiah(ringkasan.total_penjualan)}</strong>
                            <small>Akumulasi penjualan selesai</small>
                        </div>

                        <div className="laporan-umkm-summary-card">
                            <div className="laporan-umkm-summary-top">
                                <div className="laporan-umkm-summary-icon">
                                    <Package size={22} />
                                </div>
                                <span>Produk Terjual</span>
                            </div>
                            <strong>
                                {formatAngka(ringkasan.total_produk_terjual)}
                            </strong>
                            <small>Total kuantitas produk terjual</small>
                        </div>

                        <div className="laporan-umkm-summary-card">
                            <div className="laporan-umkm-summary-top">
                                <div className="laporan-umkm-summary-icon">
                                    <Receipt size={22} />
                                </div>
                                <span>Total Transaksi</span>
                            </div>
                            <strong>
                                {formatAngka(ringkasan.total_transaksi)}
                            </strong>
                            <small>Jumlah pesanan yang selesai</small>
                        </div>
                    </div>

                    <div className="laporan-umkm-section-card">
                        <div className="laporan-umkm-section-header">
                            <div>
                                <h3>Rincian Penjualan Produk</h3>
                                <p>Rekap jumlah produk dan hasil penjualan.</p>
                            </div>
                            <span>{rincianProduk.length} produk</span>
                        </div>

                        {rincianProduk.length === 0 ? (
                            <div className="laporan-umkm-empty">
                                <Package size={35} />
                                <h4>Belum Ada Penjualan</h4>
                                <p>Belum ada produk yang selesai terjual pada periode ini.</p>
                            </div>
                        ) : (
                            <div className="laporan-umkm-table-wrapper">
                                <table className="laporan-umkm-table">
                                    <thead>
                                        <tr>
                                            <th>No.</th>
                                            <th>Nama Produk</th>
                                            <th>Jumlah Terjual</th>
                                            <th>Total Penjualan</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {rincianProduk.map((product, index) => (
                                            <tr key={product.product_id || index}>
                                                <td>{index + 1}</td>
                                                <td>
                                                    <strong className="laporan-product-name">
                                                        {product.nama_produk || '-'}
                                                    </strong>
                                                </td>
                                                <td>
                                                    <span className="laporan-quantity">
                                                        {formatAngka(product.total_terjual)} unit
                                                    </span>
                                                </td>
                                                <td>
                                                    <strong className="laporan-sales-value">
                                                        {formatRupiah(product.total_penjualan)}
                                                    </strong>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    <div className="laporan-umkm-section-card">
                        <div className="laporan-umkm-section-header">
                            <div>
                                <h3>Riwayat Penjualan</h3>
                                <p>Daftar item pesanan yang telah selesai.</p>
                            </div>
                            <span>
                                {report.riwayat_penjualan?.total || 0} data
                            </span>
                        </div>

                        <div className="laporan-umkm-history-search">
                            <Search size={17} />
                            <input
                                type="text"
                                placeholder="Cari produk, pembeli, atau ID pesanan..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        {filteredHistory.length === 0 ? (
                            <div className="laporan-umkm-empty">
                                <Receipt size={35} />
                                <h4>Riwayat Tidak Ditemukan</h4>
                                <p>
                                    {search
                                        ? 'Coba gunakan kata kunci yang berbeda.'
                                        : 'Belum ada riwayat penjualan pada periode ini.'}
                                </p>
                            </div>
                        ) : (
                            <div className="laporan-umkm-table-wrapper">
                                <table className="laporan-umkm-table">
                                    <thead>
                                        <tr>
                                            <th>ID Pesanan</th>
                                            <th>Tanggal</th>
                                            <th>Produk</th>
                                            <th>Pembeli</th>
                                            <th>Jumlah</th>
                                            <th>Subtotal</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredHistory.map((item) => (
                                            <tr key={item.id}>
                                                <td>
                                                    <strong className="laporan-order-id">
                                                        #{item.order_id || item.order?.id || '-'}
                                                    </strong>
                                                </td>
                                                <td>
                                                    {formatTanggal(
                                                        item.order?.created_at || item.created_at
                                                    )}
                                                </td>
                                                <td>
                                                    <strong className="laporan-product-name">
                                                        {item.nama_produk ||
                                                            item.product?.nama_produk ||
                                                            '-'}
                                                    </strong>
                                                </td>
                                                <td>
                                                    {item.order?.user?.name ||
                                                        item.order?.user?.nama ||
                                                        '-'}
                                                </td>
                                                <td>
                                                    {formatAngka(item.quantity)} unit
                                                </td>
                                                <td>
                                                    <strong className="laporan-sales-value">
                                                        {formatRupiah(item.subtotal)}
                                                    </strong>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {lastPage > 1 && (
                            <div className="laporan-umkm-pagination">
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
                </>
            ) : (
                <div className="laporan-umkm-empty laporan-umkm-main-empty">
                    <ChartNoAxesCombined size={40} />
                    <h4>Laporan Belum Tersedia</h4>
                    <p>Data laporan penjualan belum dapat ditampilkan.</p>
                </div>
            )}
        </div>
    );
}

export default LaporanPenjualanUmkm;
