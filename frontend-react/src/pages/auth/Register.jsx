import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import API_URL from '../../services/api';
import './Auth.css';
import { Sprout, Handshake } from 'lucide-react';

function Register() {
    const [role, setRole] = useState('pembeli');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError('');

        const formData = new FormData(e.currentTarget);

        const data = Object.fromEntries(formData.entries());

        try {
            const response = await fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify(data),
            });

            const responseText = await response.text();

let result = {};

try {
    result = responseText ? JSON.parse(responseText) : {};
} catch {
    throw new Error(
        `Respons server bukan JSON yang valid. Status: ${response.status}`
    );
}

            if (!response.ok) {
                if (result.errors) {
                    const messages = Object.values(result.errors)
                        .flat()
                        .join('\n');

                    throw new Error(messages);
                }

                throw new Error(
                    result.message || 'Registrasi gagal.'
                );
            }

            alert('Registrasi berhasil! Silakan login.');
            navigate('/login');

        } catch (err) {
            setError(
                err.message || 'Terjadi kesalahan saat registrasi.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container register-page">

                {/* BAGIAN KIRI */}
                <div className="auth-side">

                    <Link to="/" className="auth-brand">
    <img
        src="/images/logo-1.png"
        alt="Logo SideMapan"
        className="auth-logo-image"
    />
</Link>

                    <div className="auth-side-content">

                        <span className="auth-tagline">
                            Marketplace UMKM Desa Gilang
                        </span>

                        <h1>
                            Bergabung dan
                            <br />
                            <span>Dukung UMKM</span>
                        </h1>

                        <p>
                            Buat akun SideMapan dan mulai jelajahi
                            berbagai produk unggulan UMKM Desa Gilang.
                        </p>

                        <div className="auth-illustration">

    <div className="illustration-circle">
        <Sprout size={85} strokeWidth={1.5} />
    </div>

    <div className="illustration-card">
        <Handshake size={30} strokeWidth={1.8} />

        <div>
            <strong>Bersama SideMapan</strong>
            <small>Majukan ekonomi desa</small>
        </div>
    </div>

</div>
                    </div>

                    <p className="auth-side-footer">
                        © 2026 SideMapan. Mendukung UMKM Desa Gilang.
                    </p>

                </div>

                {/* BAGIAN KANAN */}
                <div className="auth-form-section">

                    <div className="auth-form-wrapper">

                        <div className="auth-heading">

                            <span className="auth-welcome">
                                Selamat Datang!
                            </span>

                            <h2>Buat Akun Baru</h2>

                            <p>
                                Lengkapi data berikut untuk bergabung
                                dengan SideMapan.
                            </p>

                        </div>

                        <form onSubmit={handleSubmit}>

                            {/* JENIS AKUN */}
                            <div className="auth-field">

                                <label htmlFor="role">
                                    Jenis Akun
                                </label>

                                <select
                                    id="role"
                                    name="role"
                                    value={role}
                                    onChange={(e) => {
                                        setRole(e.target.value);
                                        setError('');
                                    }}
                                    required
                                >
                                    <option value="pembeli">
                                        Pembeli
                                    </option>

                                    <option value="umkm">
                                        Pelaku UMKM
                                    </option>

                                </select>

                            </div>

                            {/* NAMA LENGKAP */}
                            <div className="auth-field">

                                <label htmlFor="name">
                                    Nama Lengkap
                                </label>

                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    placeholder="Masukkan nama lengkap"
                                    autoComplete="name"
                                    required
                                />

                            </div>

                            {/* EMAIL */}
                            <div className="auth-field">

                                <label htmlFor="email">
                                    Email
                                </label>

                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    placeholder="Masukkan email"
                                    autoComplete="email"
                                    required
                                />

                            </div>

                            {/* NOMOR TELEPON */}
                            <div className="auth-field">

                                <label htmlFor="phone">
                                    Nomor Telepon
                                </label>

                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    placeholder="Masukkan nomor telepon"
                                    autoComplete="tel"
                                    required
                                />

                            </div>

                            {/* FORM KHUSUS UMKM */}
                            {role === 'umkm' && (
                                <>
                                    <div className="auth-field">

                                        <label htmlFor="nama_umkm">
                                            Nama UMKM
                                        </label>

                                        <input
                                            type="text"
                                            id="nama_umkm"
                                            name="nama_umkm"
                                            placeholder="Masukkan nama UMKM"
                                            required
                                        />

                                    </div>

                                    <div className="auth-field">

                                        <label htmlFor="alamat">
                                            Alamat UMKM
                                        </label>

                                        <textarea
                                            id="alamat"
                                            name="alamat"
                                            placeholder="Masukkan alamat UMKM"
                                            rows="3"
                                            required
                                        />

                                    </div>

                                    <div className="auth-field">

                                        <label htmlFor="tentang_umkm">
                                            Tentang UMKM
                                        </label>

                                        <textarea
                                            id="tentang_umkm"
                                            name="tentang_umkm"
                                            placeholder="Ceritakan tentang usaha kamu"
                                            rows="3"
                                        />

                                    </div>
                                </>
                            )}

                            {/* PASSWORD */}
                            <div className="auth-field">

                                <label htmlFor="password">
                                    Password
                                </label>

                                <input
                                    type="password"
                                    id="password"
                                    name="password"
                                    placeholder="Buat password"
                                    autoComplete="new-password"
                                    minLength="8"
                                    required
                                />

                            </div>

                            {/* KONFIRMASI PASSWORD */}
                            <div className="auth-field">

                                <label htmlFor="password_confirmation">
                                    Konfirmasi Password
                                </label>

                                <input
                                    type="password"
                                    id="password_confirmation"
                                    name="password_confirmation"
                                    placeholder="Ulangi password"
                                    autoComplete="new-password"
                                    minLength="8"
                                    required
                                />

                            </div>

                            {/* PESAN ERROR */}
                            {error && (
                                <div className="auth-error">
                                    {error}
                                </div>
                            )}

                            {/* TOMBOL DAFTAR */}
                            <button
                                type="submit"
                                className="auth-submit"
                                disabled={loading}
                            >
                                {loading
                                    ? 'Memproses...'
                                    : 'Daftar Sekarang'
                                }
                            </button>

                        </form>

                        <div className="auth-divider">
                            <span>Sudah punya akun?</span>
                        </div>

                        <Link
                            to="/login"
                            className="auth-register"
                        >
                            Masuk ke Akun
                        </Link>

                        <Link
                            to="/"
                            className="auth-back"
                        >
                            ← Kembali ke Beranda
                        </Link>

                    </div>
                </div>

            </div>
        </div>
    );
}

export default Register;
