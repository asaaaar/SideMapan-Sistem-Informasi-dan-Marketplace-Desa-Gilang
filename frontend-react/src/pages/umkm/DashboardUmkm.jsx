import { useEffect, useState, useCallback } from "react";
import {
    Store,
    Package,
    ShoppingBag,
    ShieldCheck,
    Clock,
    XCircle,
    RefreshCw,
    AlertCircle,
    CheckCircle2,
    ArrowRight,
    TrendingUp,
} from "lucide-react";

import API_URL from "../../services/api";
import "./DashboardUmkm.css";

function DashboardUmkm() {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboard = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const token = localStorage.getItem("token");

            if (!token) {
                throw new Error("Sesi login tidak ditemukan. Silakan login kembali.");
            }

            const response = await fetch(`${API_URL}/umkm/dashboard`, {
                method: "GET",
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Gagal mengambil data dashboard."
                );
            }

            setDashboard(result.data);
        } catch (err) {
            setError(err.message || "Terjadi kesalahan saat mengambil data.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboard();
    }, [fetchDashboard]);

    const getStatus = (status) => {
        switch (status) {
            case "disetujui":
                return {
                    label: "Terverifikasi",
                    className: "status-approved",
                    icon: CheckCircle2,
                    description: "Toko kamu sudah disetujui oleh Admin.",
                };

            case "menunggu":
                return {
                    label: "Menunggu Verifikasi",
                    className: "status-pending",
                    icon: Clock,
                    description: "Toko kamu sedang menunggu proses verifikasi.",
                };

            case "ditolak":
                return {
                    label: "Ditolak",
                    className: "status-rejected",
                    icon: XCircle,
                    description: "Silakan periksa kembali informasi toko kamu.",
                };

            default:
                return {
                    label: status || "Belum diketahui",
                    className: "status-unknown",
                    icon: AlertCircle,
                    description: "Status toko belum tersedia.",
                };
        }
    };

    if (loading) {
        return (
            <div className="umkm-dashboard-loading">
                <div className="umkm-loading-spinner"></div>
                <p>Memuat dashboard UMKM...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="umkm-dashboard-page">
                <div className="umkm-dashboard-error">
                    <AlertCircle size={35} />

                    <h3>Data Dashboard Tidak Dapat Dimuat</h3>

                    <p>{error}</p>

                    <button onClick={fetchDashboard}>
                        <RefreshCw size={17} />
                        Coba Lagi
                    </button>
                </div>
            </div>
        );
    }

    if (!dashboard) {
        return null;
    }

    const status = getStatus(dashboard.status_verifikasi);
    const StatusIcon = status.icon;

    const statistics = [
        {
            title: "Total Produk",
            value: dashboard.total_produk ?? 0,
            description: "Produk milik toko kamu",
            icon: Package,
            color: "green",
            link: "/umkm/produk",
        },
        {
            title: "Total Pesanan",
            value: dashboard.total_pesanan ?? 0,
            description: "Pesanan yang melibatkan produkmu",
            icon: ShoppingBag,
            color: "orange",
            link: "/umkm/pesanan",
        },
    ];

    return (
        <div className="umkm-dashboard-page">

            {/* PAGE HEADER */}
            <div className="umkm-dashboard-heading">
                <div>
                    <span className="umkm-dashboard-eyebrow">
                        PANEL PENGELOLAAN TOKO
                    </span>

                    <h2>Dashboard UMKM</h2>

                    <p>
                        Pantau aktivitas dan perkembangan toko UMKM kamu
                        melalui SideMapan.
                    </p>
                </div>

                <button
                    className="umkm-dashboard-refresh"
                    onClick={fetchDashboard}
                >
                    <RefreshCw size={17} />
                    <span>Refresh Data</span>
                </button>
            </div>

            {/* WELCOME CARD */}
            <div className="umkm-welcome-card">
                <div className="umkm-welcome-content">
                    <div className="umkm-welcome-icon">
                        <Store size={27} />
                    </div>

                    <div>
                        <span>SELAMAT DATANG DI SIDEMAPAN</span>

                        <h2>{dashboard.nama_umkm}</h2>

                        <p>
                            Kelola toko dan pantau aktivitas UMKM kamu
                            dalam satu tempat.
                        </p>
                    </div>
                </div>

                <div className="umkm-welcome-decoration">
                    <Store size={105} />
                </div>
            </div>

            {/* VERIFICATION STATUS */}
            <div className={`umkm-verification-card ${status.className}`}>
                <div className="umkm-verification-icon">
                    <StatusIcon size={23} />
                </div>

                <div className="umkm-verification-content">
                    <span>STATUS VERIFIKASI TOKO</span>

                    <h3>{status.label}</h3>

                    <p>{status.description}</p>
                </div>

                <div className="umkm-verification-badge">
                    <StatusIcon size={15} />
                    {status.label}
                </div>
            </div>

            {/* STATISTICS */}
            <div className="umkm-dashboard-section-heading">
                <div>
                    <h3>Ringkasan Toko</h3>
                    <p>Informasi aktivitas toko kamu saat ini.</p>
                </div>
            </div>

            <div className="umkm-statistics-grid">
                {statistics.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            className="umkm-stat-card"
                            key={item.title}
                        >
                            <div className="umkm-stat-top">
                                <div className={`umkm-stat-icon ${item.color}`}>
                                    <Icon size={23} />
                                </div>

                                <span className="umkm-stat-label">
                                    {item.title}
                                </span>
                            </div>

                            <h2>{item.value}</h2>

                            <div className="umkm-stat-bottom">
                                <span>{item.description}</span>

                                <a href={item.link} title={`Lihat ${item.title}`}>
                                    <ArrowRight size={17} />
                                </a>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* INFORMATION */}
            <div className="umkm-dashboard-information">
                <div className="umkm-information-icon">
                    <TrendingUp size={22} />
                </div>

                <div>
                    <h3>Terus Kembangkan UMKM Kamu!</h3>

                    <p>
                        Pastikan informasi toko dan produk selalu diperbarui
                        agar masyarakat lebih mudah mengenal produk UMKM
                        Desa Gilang.
                    </p>
                </div>
            </div>

            <div className="umkm-dashboard-note">
                <ShieldCheck size={16} />
                <span>
                    Data dashboard ditampilkan berdasarkan akun UMKM
                    yang sedang login.
                </span>
            </div>
        </div>
    );
}

export default DashboardUmkm;
