import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

import {
    MapPin,
    Factory,
    Store,
    Handshake,
    Megaphone,
    MessageCircle,
    Building2,
    Play,
    Globe,
    Clock,
    Phone,
    ArrowRight,
    Sparkles,
    ShoppingBag,
    Users,
    Ruler
} from 'lucide-react';

import './App.css';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

import AdminLayout from './layouts/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import DataUMKM from './pages/admin/DataUMKM';
import VerifikasiUMKM from './pages/admin/VerifikasiUMKM';
import Kategori from './pages/admin/Kategori';
import LaporanPenjualan from './pages/admin/LaporanPenjualan';
import Aspirasi from './pages/admin/Aspirasi';
import ManajemenPengguna from './pages/admin/ManajemenPengguna';

import DashboardUmkm from './pages/umkm/DashboardUmkm';
import ProfilToko from './pages/umkm/ProfilToko';
import ProdukUmkm from './pages/umkm/ProdukUmkm';
import PesananUmkm from './pages/umkm/PesananUmkm';
import LaporanPenjualanUmkm from './pages/umkm/LaporanPenjualanUmkm';

import PembeliLayout from './layouts/PembeliLayout';
import MarketplacePembeli from './pages/pembeli/MarketplacePembeli';
import DetailProdukPembeli from './pages/pembeli/DetailProdukPembeli';
import DashboardPembeli from './pages/pembeli/DashboardPembeli';
import CartPembeli from './pages/pembeli/CartPembeli';
import CheckoutPembeli from './pages/pembeli/CheckoutPembeli';
import PesananPembeli from './pages/pembeli/PesananPembeli';
import AspirasiPembeli from './pages/pembeli/AspirasiPembeli';
import ProfilPembeli from './pages/pembeli/ProfilPembeli';

import UmkmLayout from './layouts/UmkmLayout';

const EXPRESS_API_URL = import.meta.env.VITE_EXPRESS_API_URL;
const BACKEND_URL = 'http://127.0.0.1:8000';

const VIDEO_PROFIL =
    'https://youtu.be/mrX5ezlgm6I?si=Kp2PDvouNszHow6a';

// Membentuk URL foto UMKM
const getFotoUmkm = (foto) => {
    if (!foto) return null;

    if (foto.startsWith('http://') || foto.startsWith('https://')) {
        return foto;
    }

    const cleanPath = foto
        .replace(/^\/+/, '')
        .replace(/^storage\//, '');

    return `${BACKEND_URL}/storage/${cleanPath}`;
};

function Home() {
    const [umkmList, setUmkmList] = useState([]);
    const [loadingUmkm, setLoadingUmkm] = useState(true);
    const [errorUmkm, setErrorUmkm] = useState('');

    // MENGAMBIL DATA UMKM DARI API
    useEffect(() => {
        const fetchUMKM = async () => {
            try {
                setLoadingUmkm(true);
                setErrorUmkm('');

                const response = await fetch(
    `${EXPRESS_API_URL}/umkm?status_verifikasi=disetujui`
);

                if (!response.ok) {
                    throw new Error(
                        `Gagal mengambil data UMKM. Status: ${response.status}`
                    );
                }

                const result = await response.json();

                console.log('RESPONS API UMKM:', result);

                const dataUMKM = Array.isArray(result.data)
                    ? result.data
                    : Array.isArray(result.data?.data)
                        ? result.data.data
                        : [];

                setUmkmList(dataUMKM);

            } catch (error) {
                console.error('Error mengambil data UMKM:', error);
                setErrorUmkm(
                    'Data UMKM belum dapat ditampilkan. Silakan coba kembali.'
                );
            } finally {
                setLoadingUmkm(false);
            }
        };

        fetchUMKM();
    }, []);

    return (
        <div className="app">

            {/* NAVBAR */}
            {/* NAVBAR */}
<header className="navbar">
    <a href="#beranda" className="logo">
        <img
            src="/images/logo-1.png"
            alt="Logo SideMapan"
            className="logo-image"
        />
    </a>

    <nav className="nav-menu">
        <a href="#beranda">Beranda</a>
        <a href="#tentang">Tentang Desa</a>
        <a href="#kegiatan">Kegiatan Desa</a>
        <a href="#umkm">UMKM Desa</a>
        <a href="#kontak">Kontak</a>
    </nav>

    <div className="nav-actions">
        <Link to="/login" className="btn-login">
            Masuk
        </Link>

        <Link to="/register" className="btn-register">
            Daftar
        </Link>
    </div>
</header>

            <main>

                {/* HERO */}
                <section className="hero" id="beranda">
    <img
        src="/images/desa-gilang.jpg"
        alt="Kantor Kepala Desa Gilang"
        className="hero-background"
    />

    <div className="hero-overlay"></div>

                    <div className="hero-content">
                        <span className="hero-label">
                            <MapPin size={15} />
                            Desa Gilang, Kecamatan Taman, Sidoarjo
                        </span>

                        <h1>
                            Selamat Datang di
                            <span> SideMapan</span>
                        </h1>

                        <p>
                            Mengenal potensi desa, menemukan produk unggulan
                            UMKM lokal, serta mendapatkan informasi Desa Gilang
                            melalui satu platform digital.
                        </p>

                        <div className="hero-buttons">
                            <a href="#umkm" className="btn-explore">
                                Jelajahi UMKM Desa
                                <ArrowRight size={17} />
                            </a>

                            <a
                                href={VIDEO_PROFIL}
                                target="_blank"
                                rel="noreferrer"
                                className="btn-video"
                            >
                                <Play size={15} />
                                Video Profil Desa
                            </a>
                        </div>

                        <div className="hero-stats">
                            <div>
                                <strong>±5.950</strong>
                                <span>Jumlah Penduduk</span>
                            </div>

                            <div>
                                <strong>107,98 Ha</strong>
                                <span>Luas Wilayah</span>
                            </div>

                            <div>
                                <strong>Potensial</strong>
                                <span>UMKM dan Industri</span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* TENTANG DESA */}
                <section
                    className="about-section section-padding"
                    id="tentang"
                >
                    <div className="section-heading">
                        <span className="section-label">Profil Desa</span>
                        <h2>Mengenal Desa Gilang</h2>
                        <p>
                            Desa Gilang merupakan salah satu desa di Kecamatan
                            Taman, Kabupaten Sidoarjo, yang memiliki potensi
                            wilayah, industri, dan usaha masyarakat.
                        </p>
                    </div>

                    <div className="about-content">
                        <div className="about-highlight">
                            <div className="about-icon">
                                <Building2 size={29} />
                            </div>

                            <h3>Desa Gilang</h3>

                            <p>
                                Membangun potensi lokal melalui informasi,
                                pemberdayaan masyarakat, dan pengembangan UMKM.
                            </p>

                            <div className="about-numbers">
                                <div>
                                    <Users size={20} />
                                    <strong>5.950</strong>
                                    <span>Jiwa</span>
                                </div>

                                <div>
                                    <Ruler size={20} />
                                    <strong>107,98</strong>
                                    <span>Hektare</span>
                                </div>
                            </div>
                        </div>

                        <div className="potential-grid">
                            <article className="potential-card">
                                <span>
                                    <MapPin size={24} />
                                </span>

                                <h3>Lokasi Strategis</h3>

                                <p>
                                    Berada di wilayah Kecamatan Taman,
                                    Kabupaten Sidoarjo.
                                </p>
                            </article>

                            <article className="potential-card">
                                <span>
                                    <Factory size={24} />
                                </span>

                                <h3>Potensi Industri</h3>

                                <p>
                                    Memiliki potensi industri dan aktivitas
                                    ekonomi yang berkembang.
                                </p>
                            </article>

                            <article className="potential-card">
                                <span>
                                    <Store size={24} />
                                </span>

                                <h3>Pemberdayaan UMKM</h3>

                                <p>
                                    Mendukung pengenalan dan pemasaran produk
                                    usaha masyarakat desa.
                                </p>
                            </article>
                        </div>
                    </div>

                    <div className="industry-note">
                        <Sparkles size={22} />

                        <p>
                            <strong>Potensi Desa:</strong> SideMapan hadir
                            sebagai sarana digital untuk membantu masyarakat
                            mengenal UMKM dan potensi ekonomi Desa Gilang.
                        </p>
                    </div>
                </section>

                {/* KEGIATAN DAN INFORMASI */}
                <section
                    className="activity-section section-padding"
                    id="kegiatan"
                >
                    <div className="section-heading">
                        <span className="section-label">Informasi Desa</span>
                        <h2>Kegiatan dan Informasi Desa</h2>
                        <p>
                            Ruang untuk mengenal aktivitas masyarakat dan
                            mendapatkan informasi seputar Desa Gilang.
                        </p>
                    </div>

                    <div className="activity-grid">
                        <article className="activity-card">
                            <div className="activity-icon">
                                <Handshake size={28} />
                            </div>

                            <h3>Kegiatan Masyarakat</h3>

                            <p>
                                Mengenal berbagai kegiatan dan aktivitas
                                masyarakat di lingkungan Desa Gilang.
                            </p>
                        </article>

                        <article className="activity-card">
                            <div className="activity-icon">
                                <Megaphone size={28} />
                            </div>

                            <h3>Informasi Desa</h3>

                            <p>
                                Mendapatkan informasi dan kabar seputar
                                lingkungan serta kegiatan desa.
                            </p>
                        </article>

                        <article className="activity-card">
                            <div className="activity-icon">
                                <MessageCircle size={28} />
                            </div>

                            <h3>Aspirasi Warga</h3>

                            <p>
                                Menjadi sarana bagi masyarakat untuk
                                menyampaikan aspirasi dan pengaduan.
                            </p>
                        </article>
                    </div>
                </section>

                {/* VIDEO PROFIL */}
                <section className="video-section">
                    <div className="video-content">
                        <span className="section-label">
                            Kenali Lebih Dekat
                        </span>

                        <h2>Video Profil Desa Gilang</h2>

                        <p>
                            Kenali lingkungan, potensi, dan kehidupan
                            masyarakat Desa Gilang melalui video profil desa.
                        </p>

                        <a
                            href={VIDEO_PROFIL}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-video-primary"
                        >
                            <Play size={16} />
                            Tonton Video Profil
                        </a>
                    </div>

                    <a
                        href={VIDEO_PROFIL}
                        target="_blank"
                        rel="noreferrer"
                        className="video-decoration"
                    >
                        <div className="video-play">
                            <Play size={27} fill="currentColor" />
                        </div>

                        <span>Desa Gilang</span>

                        <small>
                            Kecamatan Taman · Kabupaten Sidoarjo
                        </small>
                    </a>
                </section>

                {/* UMKM DESA */}
                <section
                    className="umkm-section section-padding"
                    id="umkm"
                >
                    <div className="section-heading">
                        <span className="section-label">Produk Lokal</span>

                        <h2>UMKM Desa Gilang</h2>

                        <p>
                            Temukan berbagai usaha lokal masyarakat Desa
                            Gilang dan dukung perkembangan UMKM desa.
                        </p>
                    </div>

                    {loadingUmkm ? (
                        <div className="umkm-message">
                            <ShoppingBag size={28} />
                            <p>Memuat data UMKM...</p>
                        </div>
                    ) : errorUmkm ? (
                        <div className="umkm-message error-message">
                            <p>{errorUmkm}</p>
                        </div>
                    ) : umkmList.length > 0 ? (
                        <div className="umkm-grid">
                            {umkmList.map((umkm) => (
                                <article
                                    className="umkm-card"
                                    key={umkm.id}
                                >
                                    <div className="umkm-image-placeholder">
                                        {umkm.foto_umkm ? (
                                            <img
                                                src={getFotoUmkm(umkm.foto_umkm)}
                                                alt={umkm.nama_umkm}
                                                onError={(event) => {
                                                    event.currentTarget.style.display = 'none';
                                                }}
                                            />
                                        ) : (
                                            <ShoppingBag size={43} />
                                        )}
                                    </div>

                                    <div className="umkm-card-content">
                                        <span className="umkm-tag">
                                            UMKM Desa Gilang
                                        </span>

                                        <h3>{umkm.nama_umkm}</h3>

                                        <p>
                                            {umkm.tentang_umkm ||
                                                'UMKM lokal Desa Gilang.'}
                                        </p>

                                        <div className="umkm-address">
                                            <MapPin size={15} />

                                            <span>
                                                {umkm.alamat ||
                                                    'Desa Gilang, Sidoarjo'}
                                            </span>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className="umkm-message">
                            <ShoppingBag size={35} />

                            <p>
                                Belum ada data UMKM yang tersedia.
                            </p>

                            <span>
                                Data UMKM yang sudah diverifikasi akan
                                ditampilkan di halaman ini.
                            </span>
                        </div>
                    )}

                    <div className="umkm-more">
                        <Link
                            to="/login"
                            className="btn-explore"
                        >
                            Jelajahi Marketplace
                            <ArrowRight size={17} />
                        </Link>
                    </div>
                </section>

                {/* CTA */}
                <section className="cta-section">
                    <div className="cta-content">
                        <span className="cta-label">
                            <Sparkles size={16} />
                            Bersama Membangun Desa
                        </span>

                        <h2>Jelajahi Potensi Desa Gilang</h2>

                        <p>
                            Kenali produk lokal, dukung UMKM, dan ikut
                            berpartisipasi dalam perkembangan desa melalui
                            SideMapan.
                        </p>

                        <div className="cta-buttons">
                            <Link
                                to="/register"
                                className="btn-cta-light"
                            >
                                Daftar Sekarang
                            </Link>

                            <Link
                                to="/login"
                                className="btn-cta-outline"
                            >
                                Masuk Akun
                            </Link>
                        </div>
                    </div>
                </section>

            </main>

            {/* FOOTER */}
            <footer className="footer" id="kontak">
                <div className="footer-main">

                    <div className="footer-brand">
                        <div className="footer-logo">
    <img
        src="/images/logo-1.png"
        alt="Logo SideMapan"
        className="footer-logo-image"
    />
</div>

                        <p>
                            Platform digital untuk memperkenalkan potensi
                            Desa Gilang, mendukung UMKM lokal, dan
                            menghubungkan masyarakat dengan informasi desa.
                        </p>

                        <a
                            href={VIDEO_PROFIL}
                            target="_blank"
                            rel="noreferrer"
                            className="footer-video-link"
                        >
                            <Play size={15} />
                            Lihat Video Profil Desa
                        </a>
                    </div>

                    <div className="footer-links">
                        <h3>Navigasi</h3>

                        <a href="#beranda">Beranda</a>
                        <a href="#tentang">Tentang Desa</a>
                        <a href="#kegiatan">Kegiatan Desa</a>
                        <a href="#umkm">UMKM Desa</a>
                    </div>

                    <div className="footer-contact">
                        <h3>Kontak Desa</h3>

                        <p>
                            <MapPin size={17} />
                            <span>
                                Jl. Raya Gilang 05 No.136, Gilang Selatan,
                                Gilang, Kec. Taman, Kabupaten Sidoarjo,
                                Jawa Timur 61257
                            </span>
                        </p>

                        <p>
                            <Phone size={16} />
                            <span>0317883846</span>
                        </p>

                        <p>
                            <Clock size={16} />
                            <span>Senin–Jumat, 08.00–15.30 WIB</span>
                        </p>

                        <a
                            href="http://www.sidoarjokab.go.id/"
                            target="_blank"
                            rel="noreferrer"
                        >
                            <Globe size={16} />
                            sidoarjokab.go.id
                        </a>

                        <a
                            href="https://maps.app.goo.gl/7ifY6mmz9HbmbDrS7"
                            target="_blank"
                            rel="noreferrer"
                        >
                            <MapPin size={16} />
                            Lihat Lokasi Desa
                        </a>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>
                        © 2026 SideMapan. Mendukung UMKM Desa Gilang.
                    </p>

                    <span>
                        Dibuat untuk Desa Gilang, Sidoarjo.
                    </span>
                </div>
            </footer>

        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* HALAMAN UTAMA */}
                <Route path="/" element={<Home />} />

                {/* AUTENTIKASI */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* ADMIN */}
                <Route path="/admin" element={<AdminLayout />}>
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="umkm" element={<DataUMKM />} />

                    <Route
                        path="verifikasi-umkm"
                        element={<VerifikasiUMKM />}
                    />

                    <Route path="kategori" element={<Kategori />} />

                    <Route
                        path="laporan"
                        element={<LaporanPenjualan />}
                    />

                    <Route path="aspirasi" element={<Aspirasi />} />

                    <Route
                        path="pengguna"
                        element={<ManajemenPengguna />}
                    />
                </Route>

                {/* PELAKU UMKM */}
                <Route path="/umkm" element={<UmkmLayout />}>
                    <Route
                        path="dashboard"
                        element={<DashboardUmkm />}
                    />

                    <Route path="profil" element={<ProfilToko />} />

                    <Route path="produk" element={<ProdukUmkm />} />

                    <Route path="pesanan" element={<PesananUmkm />} />

                    <Route
                        path="laporan"
                        element={<LaporanPenjualanUmkm />}
                    />
                </Route>

                {/* PEMBELI */}
                <Route path="/pembeli" element={<PembeliLayout />}>
                    <Route
                        path="dashboard"
                        element={<DashboardPembeli />}
                    />

                    <Route
                        path="marketplace"
                        element={<MarketplacePembeli />}
                    />

                    <Route
                        path="marketplace/:id"
                        element={<DetailProdukPembeli />}
                    />

                    <Route path="cart" element={<CartPembeli />} />

                    <Route
                        path="checkout"
                        element={<CheckoutPembeli />}
                    />

                    <Route
                        path="pesanan"
                        element={<PesananPembeli />}
                    />

                    <Route
                        path="aspirasi"
                        element={<AspirasiPembeli />}
                    />

                    <Route path="profil" element={<ProfilPembeli />} />
                </Route>

            </Routes>
        </BrowserRouter>
    );
}

export default App;
