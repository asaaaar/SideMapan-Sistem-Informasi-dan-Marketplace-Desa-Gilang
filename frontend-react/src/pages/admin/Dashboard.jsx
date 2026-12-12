import { useEffect, useState } from 'react';
import {
    Store,
    Package,
    ShoppingCart,
    Clock,
    CalendarDays,
    ChartNoAxesCombined,
    Users,
    ArrowRight,
    CheckCircle2,
    Leaf,
    ChartPie,
    ClipboardList,
    AlertCircle,
    TrendingUp,
    ShieldCheck,
} from 'lucide-react';

import API_URL from '../../services/api';
import './Dashboard.css';

function Dashboard() {
    const [stats, setStats] = useState({
        total_umkm: 0,
        umkm_menunggu: 0,
        umkm_disetujui: 0,
        total_produk: 0,
        total_pesanan: 0,
        total_aspirasi: 0,
        produk_per_kategori: [],
        grafik_pendapatan: [],
        umkm_teratas: [],
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const token = localStorage.getItem('token');

                const response = await fetch(`${API_URL}/admin/dashboard`, {
                    method: 'GET',
                    headers: {
                        Accept: 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                });

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || 'Gagal mengambil data dashboard.'
                    );
                }

                setStats({
                    total_umkm: result.data?.total_umkm ?? 0,
                    umkm_menunggu: result.data?.umkm_menunggu ?? 0,
                    umkm_disetujui: result.data?.umkm_disetujui ?? 0,
                    total_produk: result.data?.total_produk ?? 0,
                    total_pesanan: result.data?.total_pesanan ?? 0,
                    total_aspirasi: result.data?.total_aspirasi ?? 0,
                    produk_per_kategori: result.data?.produk_per_kategori ?? [],
                    grafik_pendapatan: result.data?.grafik_pendapatan ?? [],
                    umkm_teratas: result.data?.umkm_teratas ?? [],
                });
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    const formatNumber = (value) => {
        return Number(value || 0).toLocaleString('id-ID');
    };

    const formatRupiah = (value) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(Number(value || 0));
    };

    const formatCompactRupiah = (value) => {
        const total = Number(value || 0);

        if (total >= 1000000000) {
            return `Rp${(total / 1000000000).toFixed(1)} M`;
        }

        if (total >= 1000000) {
            return `Rp${(total / 1000000).toFixed(1)} jt`;
        }

        if (total >= 1000) {
            return `Rp${(total / 1000).toFixed(0)} rb`;
        }

        return `Rp${total.toLocaleString('id-ID')}`;
    };

    const today = new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    const kategori = stats.produk_per_kategori || [];
    const pendapatan = stats.grafik_pendapatan || [];
    const umkmTeratas = stats.umkm_teratas || [];

    const maxKategori = Math.max(
        ...kategori.map((item) => Number(item.total_produk || 0)),
        1
    );

    const maxPendapatan = Math.max(
        ...pendapatan.map((item) => Number(item.total_pendapatan || 0)),
        1
    );

    const totalProdukKategori = kategori.reduce(
        (total, item) => total + Number(item.total_produk || 0),
        0
    );

    const totalPendapatan = pendapatan.reduce(
        (total, item) => total + Number(item.total_pendapatan || 0),
        0
    );

    const cards = [
        {
            title: 'Total UMKM',
            value: stats.total_umkm,
            icon: Store,
            color: 'burgundy',
            description: 'Seluruh UMKM terdaftar',
        },
        {
            title: 'Total Produk',
            value: stats.total_produk,
            icon: Package,
            color: 'gold',
            description: 'Produk yang terdaftar',
        },
        {
            title: 'Total Pesanan',
            value: stats.total_pesanan,
            icon: ShoppingCart,
            color: 'rose',
            description: 'Pesanan dalam sistem',
        },
        {
            title: 'Verifikasi Menunggu',
            value: stats.umkm_menunggu,
            icon: Clock,
            color: 'purple',
            description: 'UMKM perlu ditinjau',
        },
    ];

    return (
        <div className="dashboard-page">

            {/* DASHBOARD HEADER */}
            <div className="dashboard-heading">
                <div className="dashboard-heading-left">
                    <span className="dashboard-label">
                        <ShieldCheck size={13} />
                        ADMINISTRATOR
                    </span>

                    <h1>Dashboard</h1>

                    <p>
                        Selamat datang di halaman administrasi SideMapan.
                        Pantau aktivitas dan perkembangan UMKM Desa Gilang
                        melalui ringkasan data berikut.
                    </p>
                </div>

                <div className="dashboard-date">
                    <div className="dashboard-date-icon">
                        <CalendarDays size={19} />
                    </div>

                    <div>
                        <span>Tanggal Hari Ini</span>
                        <strong>{today}</strong>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="dashboard-message">
                    <div className="loading-spinner"></div>
                    <span>Memuat data dashboard...</span>
                </div>
            ) : error ? (
                <div className="dashboard-error">
                    <AlertCircle size={20} />
                    <span>{error}</span>
                </div>
            ) : (
                <>
                    {/* STATISTICS */}
                    <div className="dashboard-section-heading">
                        <div>
                            <span className="section-eyebrow">RINGKASAN DATA</span>
                            <h2>Statistik Utama</h2>
                        </div>

                        <span className="section-caption">
                            Data keseluruhan SideMapan
                        </span>
                    </div>

                    <div className="dashboard-stats">
                        {cards.map((card) => {
                            const Icon = card.icon;

                            return (
                                <div className="stat-card" key={card.title}>
                                    <div className="stat-card-top">
                                        <div className={`stat-icon ${card.color}`}>
                                            <Icon size={24} strokeWidth={2} />
                                        </div>

                                        <span className="stat-card-indicator">
                                            <TrendingUp size={13} />
                                            Statistik
                                        </span>
                                    </div>

                                    <div className="stat-content">
                                        <p>{card.title}</p>
                                        <h3>{formatNumber(card.value)}</h3>
                                        <span>{card.description}</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* CHART SECTION */}
                    <div className="dashboard-section-heading chart-section-heading">
                        <div>
                            <span className="section-eyebrow">ANALISIS DATA</span>
                            <h2>Perkembangan UMKM</h2>
                        </div>

                        <span className="section-caption">
                            Visualisasi data produk dan penjualan
                        </span>
                    </div>

                    <div className="dashboard-main-grid">

                        {/* CATEGORY */}
                        <div className="dashboard-panel category-panel">
                            <div className="panel-heading">
                                <div>
                                    <h3>Produk per Kategori</h3>
                                    <p>Distribusi produk berdasarkan kategori</p>
                                </div>

                                <div className="panel-heading-icon">
                                    <ChartPie size={21} />
                                </div>
                            </div>

                            <div className="panel-highlight">
                                <div>
                                    <span>Total Produk Terdata</span>
                                    <strong>{formatNumber(totalProdukKategori)}</strong>
                                </div>

                                <div className="panel-highlight-icon">
                                    <Package size={20} />
                                </div>
                            </div>

                            {kategori.length > 0 ? (
                                <div className="category-chart">
                                    {kategori.map((item) => {
                                        const total = Number(item.total_produk || 0);
                                        const width = (total / maxKategori) * 100;

                                        return (
                                            <div
                                                className="category-chart-item"
                                                key={item.id}
                                            >
                                                <div className="category-chart-info">
                                                    <span>{item.nama_kategori}</span>
                                                    <strong>
                                                        {formatNumber(total)}
                                                    </strong>
                                                </div>

                                                <div className="category-progress">
                                                    <div
                                                        className="category-progress-fill"
                                                        style={{ width: `${width}%` }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="empty-chart">
                                    <div className="empty-chart-icon">
                                        <ChartPie size={28} />
                                    </div>

                                    <h4>Data kategori belum tersedia</h4>
                                    <p>
                                        Belum ada data produk berdasarkan kategori.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* REVENUE */}
                        <div className="dashboard-panel revenue-panel">
                            <div className="panel-heading">
                                <div>
                                    <h3>Pertumbuhan Pendapatan</h3>
                                    <p>Pendapatan enam bulan terakhir</p>
                                </div>

                                <div className="panel-heading-icon">
                                    <ChartNoAxesCombined size={21} />
                                </div>
                            </div>

                            <div className="revenue-highlight">
                                <div>
                                    <span>Total Pendapatan Periode Ini</span>
                                    <strong>{formatRupiah(totalPendapatan)}</strong>
                                </div>

                                <span className="revenue-period">
                                    <CalendarDays size={13} />
                                    6 Bulan
                                </span>
                            </div>

                            {pendapatan.length > 0 ? (
                                <div className="revenue-chart">
                                    <div className="revenue-chart-y-labels">
                                        <span>{formatCompactRupiah(maxPendapatan)}</span>
                                        <span>
                                            {formatCompactRupiah(maxPendapatan * 0.5)}
                                        </span>
                                        <span>Rp0</span>
                                    </div>

                                    <div className="revenue-chart-bars">
                                        {pendapatan.map((item) => {
                                            const total = Number(
                                                item.total_pendapatan || 0
                                            );

                                            const height = total > 0
                                                ? Math.max(
                                                    (total / maxPendapatan) * 100,
                                                    3
                                                )
                                                : 0;

                                            return (
                                                <div
                                                    className="revenue-bar-item"
                                                    key={item.periode}
                                                >
                                                    <div className="revenue-bar-tooltip">
                                                        {formatCompactRupiah(total)}
                                                    </div>

                                                    <div className="revenue-bar-track">
                                                        <div
                                                            className="revenue-bar-fill"
                                                            style={{
                                                                height: `${height}%`,
                                                            }}
                                                            title={formatRupiah(total)}
                                                        />
                                                    </div>

                                                    <span className="revenue-bar-label">
                                                        {item.label}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            ) : (
                                <div className="empty-chart">
                                    <div className="empty-chart-icon">
                                        <ChartNoAxesCombined size={28} />
                                    </div>

                                    <h4>Belum ada data grafik</h4>
                                    <p>
                                        Data pendapatan akan muncul setelah
                                        terdapat penjualan yang memenuhi kriteria.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* TOP UMKM */}
                        <div className="dashboard-panel top-umkm-panel">
                            <div className="panel-heading">
                                <div>
                                    <h3>UMKM Teratas</h3>
                                    <p>Berdasarkan penjualan bulan ini</p>
                                </div>

                                <div className="panel-heading-icon">
                                    <Users size={21} />
                                </div>
                            </div>

                            {umkmTeratas.length > 0 ? (
                                <div className="top-umkm-list">
                                    {umkmTeratas.map((item, index) => (
                                        <div
                                            className="top-umkm-item"
                                            key={item.id}
                                        >
                                            <div className={`top-umkm-rank rank-${index + 1}`}>
                                                {index + 1}
                                            </div>

                                            <div className="top-umkm-info">
                                                <strong>{item.nama_umkm}</strong>

                                                <span>
                                                    {formatNumber(item.total_transaksi)} transaksi
                                                    {' · '}
                                                    {formatNumber(item.total_produk_terjual)} produk
                                                </span>
                                            </div>

                                            <div className="top-umkm-sales">
                                                {formatCompactRupiah(item.total_penjualan)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="empty-list">
                                    <div className="empty-list-icon">
                                        <Store size={25} />
                                    </div>

                                    <h4>Belum ada peringkat UMKM</h4>
                                    <p>
                                        Belum ada penjualan selesai yang
                                        pembayarannya disetujui pada bulan ini.
                                    </p>
                                </div>
                            )}

                            <div className="top-umkm-footer">
                                <span>Data penjualan UMKM</span>
                                <span>SideMapan</span>
                            </div>
                        </div>
                    </div>

                    {/* BOTTOM SECTION */}
                    <div className="dashboard-section-heading">
                        <div>
                            <span className="section-eyebrow">PENGELOLAAN</span>
                            <h2>Aktivitas Administrasi</h2>
                        </div>
                    </div>

                    <div className="dashboard-bottom-grid">

                        {/* VERIFICATION */}
                        <div className="dashboard-panel bottom-panel">
                            <div className="panel-heading">
                                <div>
                                    <h3>Verifikasi UMKM</h3>
                                    <p>Ringkasan status verifikasi UMKM</p>
                                </div>

                                <span className="pending-badge">
                                    <Clock size={13} />
                                    {formatNumber(stats.umkm_menunggu)} Menunggu
                                </span>
                            </div>

                            <div className="verification-summary">
                                <div className="verification-item">
                                    <div className="verification-icon pending">
                                        <Clock size={20} />
                                    </div>

                                    <div>
                                        <span>Menunggu Verifikasi</span>
                                        <strong>
                                            {formatNumber(stats.umkm_menunggu)}
                                        </strong>
                                    </div>
                                </div>

                                <div className="verification-item">
                                    <div className="verification-icon approved">
                                        <CheckCircle2 size={20} />
                                    </div>

                                    <div>
                                        <span>UMKM Disetujui</span>
                                        <strong>
                                            {formatNumber(stats.umkm_disetujui)}
                                        </strong>
                                    </div>
                                </div>
                            </div>

                            <a
                                href="/admin/verifikasi-umkm"
                                className="panel-link"
                            >
                                Lihat Verifikasi
                                <ArrowRight size={17} />
                            </a>
                        </div>

                        {/* SALES REPORT */}
                        <div className="dashboard-panel bottom-panel">
                            <div className="panel-heading">
                                <div>
                                    <h3>Laporan Penjualan</h3>
                                    <p>Informasi laporan penjualan UMKM</p>
                                </div>

                                <div className="panel-heading-icon">
                                    <ClipboardList size={21} />
                                </div>
                            </div>

                            <div className="report-summary">
                                <div className="report-icon">
                                    <ChartNoAxesCombined size={24} />
                                </div>

                                <div>
                                    <h4>Kelola Laporan Penjualan</h4>
                                    <p>
                                        Pantau hasil penjualan dan perkembangan
                                        usaha UMKM Desa Gilang melalui laporan.
                                    </p>
                                </div>
                            </div>

                            <a
                                href="/admin/laporan"
                                className="panel-link"
                            >
                                Lihat Laporan
                                <ArrowRight size={17} />
                            </a>
                        </div>
                    </div>

                    {/* FOOTER INFORMATION */}
                    <div className="dashboard-footer-info">
                        <div className="footer-info-icon">
                            <Leaf size={23} />
                        </div>

                        <div>
                            <h4>
                                SideMapan - Sistem Informasi UMKM Desa Gilang
                            </h4>

                            <p>
                                Mendukung promosi dan pengembangan UMKM lokal
                                melalui platform digital yang terpusat.
                            </p>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default Dashboard;
