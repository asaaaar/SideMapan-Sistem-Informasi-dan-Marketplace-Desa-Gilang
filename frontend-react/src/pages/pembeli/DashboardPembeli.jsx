import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ShoppingBag,
    MessageSquare,
    Store,
    ShoppingCart,
    ClipboardList,
    ArrowRight,
    Leaf,
    Package,
    Heart,
    RefreshCw
} from 'lucide-react';

import API_URL from '../../services/api';
import './DashboardPembeli.css';

function DashboardPembeli() {
    const [dashboard, setDashboard] = useState({
        nama_pembeli: 'Pembeli',
        total_pesanan: 0,
        total_aspirasi: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const token = localStorage.getItem('token');

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(`${API_URL}/pembeli/dashboard`, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`
                }
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Gagal mengambil data dashboard.');
            }

            setDashboard({
                nama_pembeli: result.data?.nama_pembeli || 'Pembeli',
                total_pesanan: result.data?.total_pesanan || 0,
                total_aspirasi: result.data?.total_aspirasi || 0
            });
        } catch (err) {
            setError(err.message || 'Terjadi kesalahan saat mengambil data.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const stats = [
        {
            label: 'Total Pesanan',
            value: dashboard.total_pesanan,
            icon: ShoppingBag,
            description: 'Pesanan yang kamu miliki',
            color: 'green'
        },
        {
            label: 'Total Aspirasi',
            value: dashboard.total_aspirasi,
            icon: MessageSquare,
            description: 'Aspirasi yang telah dikirim',
            color: 'orange'
        }
    ];

    const quickMenus = [
        {
            title: 'Marketplace',
            description: 'Temukan produk UMKM lokal',
            icon: Store,
            path: '/pembeli/marketplace',
            color: 'green'
        },
        {
            title: 'Keranjang Belanja',
            description: 'Lihat produk pilihanmu',
            icon: ShoppingCart,
            path: '/pembeli/cart',
            color: 'orange'
        },
        {
            title: 'Pesanan Saya',
            description: 'Pantau status pesanan',
            icon: ClipboardList,
            path: '/pembeli/pesanan',
            color: 'blue'
        },
        {
            title: 'Aspirasi',
            description: 'Sampaikan ide dan masukan',
            icon: MessageSquare,
            path: '/pembeli/aspirasi',
            color: 'purple'
        }
    ];

    return (
        <div className="dashboard-pembeli">

            {/* WELCOME */}
            <section className="pembeli-welcome-card">
                <div className="pembeli-welcome-content">
                    <span className="pembeli-welcome-label">
                        <Leaf size={14} />
                        MARKETPLACE UMKM DESA GILANG
                    </span>

                    <h2>
                        Selamat datang,
                        <br />
                        <span>{dashboard.nama_pembeli}!</span>
                    </h2>

                    <p>
                        Temukan berbagai produk unggulan dari pelaku UMKM
                        Desa Gilang dan dukung pertumbuhan ekonomi lokal
                        melalui setiap pembelianmu.
                    </p>

                    <Link
                        to="/pembeli/marketplace"
                        className="pembeli-welcome-button"
                    >
                        Mulai Belanja
                        <ArrowRight size={17} />
                    </Link>
                </div>

                <div className="pembeli-welcome-decoration">
                    <div className="pembeli-decoration-circle circle-one"></div>
                    <div className="pembeli-decoration-circle circle-two"></div>
                    <div className="pembeli-decoration-icon">
                        <ShoppingBag size={76} strokeWidth={1.3} />
                        <Leaf size={30} className="pembeli-decoration-leaf" />
                    </div>
                </div>
            </section>

            {/* PAGE INTRO */}
            <section className="pembeli-dashboard-heading">
                <div>
                    <h3>Ringkasan Aktivitas</h3>
                    <p>Pantau aktivitas belanja dan partisipasimu di SideMapan.</p>
                </div>

                <button
                    type="button"
                    className="pembeli-refresh-button"
                    onClick={fetchDashboard}
                    disabled={loading}
                    title="Muat ulang data"
                >
                    <RefreshCw size={16} className={loading ? 'refresh-spin' : ''} />
                    <span>Perbarui</span>
                </button>
            </section>

            {/* ERROR */}
            {error && (
                <div className="pembeli-dashboard-error">
                    <span>{error}</span>
                    <button type="button" onClick={fetchDashboard}>
                        Coba Lagi
                    </button>
                </div>
            )}

            {/* STATISTICS */}
            <section className="pembeli-stat-grid">
                {stats.map((item, index) => {
                    const Icon = item.icon;

                    return (
                        <div className="pembeli-stat-card" key={index}>
                            <div className={`pembeli-stat-icon ${item.color}`}>
                                <Icon size={23} />
                            </div>

                            <div className="pembeli-stat-info">
                                <span>{item.label}</span>
                                <h3>
                                    {loading ? '...' : item.value}
                                </h3>
                                <p>{item.description}</p>
                            </div>
                        </div>
                    );
                })}
            </section>

            {/* QUICK MENU */}
            <section className="pembeli-quick-section">
                <div className="pembeli-section-heading">
                    <div>
                        <h3>Akses Cepat</h3>
                        <p>Pilih layanan yang ingin kamu gunakan.</p>
                    </div>
                </div>

                <div className="pembeli-quick-grid">
                    {quickMenus.map((item, index) => {
                        const Icon = item.icon;

                        return (
                            <Link
                                to={item.path}
                                className="pembeli-quick-card"
                                key={index}
                            >
                                <div className={`pembeli-quick-icon ${item.color}`}>
                                    <Icon size={23} />
                                </div>

                                <div className="pembeli-quick-info">
                                    <h4>{item.title}</h4>
                                    <p>{item.description}</p>
                                </div>

                                <div className="pembeli-quick-arrow">
                                    <ArrowRight size={17} />
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>

            {/* BOTTOM INFORMATION */}
            <section className="pembeli-support-banner">
                <div className="pembeli-support-icon">
                    <Heart size={24} />
                </div>

                <div className="pembeli-support-text">
                    <h3>Dukung Produk Lokal Desa Gilang</h3>
                    <p>
                        Setiap pembelianmu membantu memperkenalkan produk
                        UMKM lokal dan mendukung perkembangan usaha masyarakat.
                    </p>
                </div>

                <Link to="/pembeli/marketplace">
                    Jelajahi Produk
                    <ArrowRight size={16} />
                </Link>
            </section>

        </div>
    );
}

export default DashboardPembeli;
