import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import API_URL from '../../services/api';
import './Auth.css';
import { Sprout, ShoppingBag } from 'lucide-react';

function Login() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [remember, setRemember] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    email,
                    password,
                    remember,
                }),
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
                    result.message || 'Email atau password salah.'
                );
            }

            // Simpan token dan data pengguna
            localStorage.setItem('token', result.token);
            localStorage.setItem(
                'user',
                JSON.stringify(result.user)
            );

            // Ambil role pengguna
            const role = result.user.role?.slug;

            // Arahkan sesuai role
            if (role === 'admin') {
                navigate('/admin/dashboard');
            } else if (role === 'umkm') {
                navigate('/umkm/dashboard');
            } else if (role === 'pembeli') {
                navigate('/pembeli/dashboard');
            } else {
                throw new Error('Role pengguna tidak dikenali.');
            }

        } catch (err) {
            setError(
                err.message || 'Terjadi kesalahan saat login.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">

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
                            Bersama Kita
                            <br />
                            <span>Majukan UMKM</span>
                        </h1>

                        <p>
                            Kenali, temukan, dan dukung produk unggulan
                            UMKM Desa Gilang melalui SideMapan.
                        </p>

                        <div className="auth-illustration">

    <div className="illustration-circle">
        <Sprout size={85} strokeWidth={1.5} />
    </div>

    <div className="illustration-card">
        <ShoppingBag size={30} strokeWidth={1.8} />

        <div>
            <strong>Produk Lokal</strong>
            <small>Dari desa untuk semua</small>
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
                                Selamat Datang Kembali!
                            </span>

                            <h2>Masuk ke Akun</h2>

                            <p>
                                Silakan masukkan email dan password
                                untuk melanjutkan.
                            </p>

                        </div>

                        <form onSubmit={handleSubmit}>

                            {/* EMAIL */}
                            <div className="auth-field">

                                <label htmlFor="email">
                                    Email
                                </label>

                                <input
                                    type="email"
                                    id="email"
                                    placeholder="Masukkan email kamu"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoComplete="email"
                                    required
                                />

                            </div>

                            {/* PASSWORD */}
                            <div className="auth-field">

                                <label htmlFor="password">
                                    Password
                                </label>

                                <input
                                    type="password"
                                    id="password"
                                    placeholder="Masukkan password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoComplete="current-password"
                                    required
                                />

                            </div>

                            {/* INGAT SAYA */}
                            <div className="auth-options">

                                <label className="remember-option">
                                    <input
                                        type="checkbox"
                                        checked={remember}
                                        onChange={(e) =>
                                            setRemember(e.target.checked)
                                        }
                                    />

                                    <span>Ingat saya</span>
                                </label>

                                <span className="auth-forgot">
                                    Lupa password?
                                </span>

                            </div>

                            {/* PESAN ERROR */}
                            {error && (
                                <div className="auth-error">
                                    {error}
                                </div>
                            )}

                            {/* TOMBOL LOGIN */}
                            <button
                                type="submit"
                                className="auth-submit"
                                disabled={loading}
                            >
                                {loading
                                    ? 'Memproses...'
                                    : 'Masuk Sekarang'
                                }
                            </button>

                        </form>

                        <div className="auth-divider">
                            <span>Belum punya akun?</span>
                        </div>

                        <Link
                            to="/register"
                            className="auth-register"
                        >
                            Daftar Akun Baru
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

export default Login;
