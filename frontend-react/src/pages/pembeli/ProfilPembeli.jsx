import React, { useEffect, useState } from 'react';
import {
    UserRound,
    Mail,
    Phone,
    Pencil,
    Save,
    X,
    ShieldCheck,
    LoaderCircle,
    CheckCircle,
    AlertCircle,
} from 'lucide-react';

import API_URL from '../../services/api';
import './ProfilPembeli.css';

const ProfilPembeli = () => {
    const [user, setUser] = useState(null);
    const [form, setForm] = useState({
        name: '',
        phone: '',
    });

    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const token = localStorage.getItem('token');

    const fetchProfile = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(`${API_URL}/user`, {
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Gagal mengambil data profil.');
            }

            const profile = result.user;

            setUser(profile);
            setForm({
                name: profile.name || '',
                phone: profile.phone || '',
            });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleCancel = () => {
        setForm({
            name: user?.name || '',
            phone: user?.phone || '',
        });

        setIsEditing(false);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError('');
            setMessage('');

            const response = await fetch(`${API_URL}/profile`, {
                method: 'PUT',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    name: form.name,
                    phone: form.phone,
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                if (result.errors) {
                    const firstError = Object.values(result.errors)[0]?.[0];
                    throw new Error(firstError || result.message);
                }

                throw new Error(result.message || 'Gagal memperbarui profil.');
            }

            setUser(result.user);

            setForm({
                name: result.user.name || '',
                phone: result.user.phone || '',
            });

            setIsEditing(false);
            setMessage(result.message || 'Profil berhasil diperbarui.');

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="profile-loading">
                <LoaderCircle size={30} className="profile-spinner" />
                <p>Memuat profil...</p>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="profile-page">
                <div className="profile-alert error">
                    <AlertCircle size={18} />
                    {error || 'Data profil tidak ditemukan.'}
                </div>
                <button className="profile-retry" onClick={fetchProfile}>
                    Coba Lagi
                </button>
            </div>
        );
    }

    return (
        <div className="profile-page">
            <div className="profile-heading">
                <div>
                    <span className="profile-eyebrow">AKUN SAYA</span>
                    <h1>Profil Saya</h1>
                    <p>Kelola informasi pribadi akun SideMapan kamu.</p>
                </div>

                {!isEditing && (
                    <button
                        className="profile-edit-button"
                        onClick={() => {
                            setMessage('');
                            setError('');
                            setIsEditing(true);
                        }}
                    >
                        <Pencil size={17} />
                        Edit Profil
                    </button>
                )}
            </div>

            {message && (
                <div className="profile-alert success">
                    <CheckCircle size={18} />
                    {message}
                </div>
            )}

            {error && (
                <div className="profile-alert error">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            <div className="profile-content">
                <div className="profile-card profile-identity">
                    <div className="profile-avatar">
                        <UserRound size={42} />
                    </div>

                    <h2>{user.name}</h2>
                    <p>{user.email}</p>

                    <span className="profile-role">
                        <ShieldCheck size={15} />
                        {user.role?.name || user.role?.slug || 'Pembeli'}
                    </span>

                    <div className="profile-divider"></div>

                    <div className="profile-account-status">
                        <span className={`status-dot ${user.is_active ? 'active' : 'inactive'}`}></span>
                        {user.is_active ? 'Akun Aktif' : 'Akun Tidak Aktif'}
                    </div>
                </div>

                <div className="profile-card profile-details">
                    <div className="profile-card-heading">
                        <div>
                            <h2>Informasi Pribadi</h2>
                            <p>Informasi yang terhubung dengan akun kamu.</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="profile-field">
                            <label htmlFor="name">Nama Lengkap</label>

                            <div className={`profile-input-wrapper ${isEditing ? 'editable' : ''}`}>
                                <UserRound size={19} />
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Masukkan nama lengkap"
                                    disabled={!isEditing}
                                    required
                                    maxLength={255}
                                />
                            </div>
                        </div>

                        <div className="profile-field">
                            <label htmlFor="email">Alamat Email</label>

                            <div className="profile-input-wrapper readonly">
                                <Mail size={19} />
                                <input
                                    type="email"
                                    id="email"
                                    value={user.email || ''}
                                    disabled
                                />
                                <span className="readonly-label">Tetap</span>
                            </div>

                            <small>Email tidak dapat diubah melalui halaman ini.</small>
                        </div>

                        <div className="profile-field">
                            <label htmlFor="phone">Nomor HP</label>

                            <div className={`profile-input-wrapper ${isEditing ? 'editable' : ''}`}>
                                <Phone size={19} />
                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    value={form.phone}
                                    onChange={handleChange}
                                    placeholder="Masukkan nomor HP"
                                    disabled={!isEditing}
                                    maxLength={20}
                                />
                            </div>
                        </div>

                        {isEditing && (
                            <div className="profile-form-actions">
                                <button
                                    type="button"
                                    className="profile-cancel-button"
                                    onClick={handleCancel}
                                    disabled={saving}
                                >
                                    <X size={17} />
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    className="profile-save-button"
                                    disabled={saving}
                                >
                                    {saving ? (
                                        <>
                                            <LoaderCircle size={17} className="profile-spinner" />
                                            Menyimpan...
                                        </>
                                    ) : (
                                        <>
                                            <Save size={17} />
                                            Simpan Perubahan
                                        </>
                                    )}
                                </button>
                            </div>
                        )}
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ProfilPembeli;
