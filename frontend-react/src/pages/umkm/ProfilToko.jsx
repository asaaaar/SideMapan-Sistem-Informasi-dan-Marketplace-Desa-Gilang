import { useEffect, useState } from 'react';
import {
    Store,
    User,
    Mail,
    Phone,
    MapPin,
    FileText,
    Camera,
    Save,
    RefreshCw,
    AlertCircle,
    CheckCircle,
    Image as ImageIcon,
    X,
    CreditCard,
    Landmark,
    UserRound,
} from 'lucide-react';

import API_URL from '../../services/api';
import './ProfilToko.css';

function ProfilToko() {
    const token = localStorage.getItem('token');

    const [form, setForm] = useState({
        nama_umkm: '',
        no_telepon: '',
        alamat: '',
        tentang_umkm: '',
        nama_bank: '',
        nomor_rekening: '',
        atas_nama_rekening: '',
    });

    const [pemilik, setPemilik] = useState({
        name: '',
        email: '',
        phone: '',
    });

    const [fotoLama, setFotoLama] = useState('');
    const [fotoBaru, setFotoBaru] = useState(null);
    const [previewFoto, setPreviewFoto] = useState('');

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const getFotoUrl = (foto) => {
        if (!foto) return '';

        if (foto.startsWith('http://') || foto.startsWith('https://')) {
            return foto;
        }

        const baseURL = API_URL.replace(/\/api\/?$/, '');

        return `${baseURL}/storage/${foto.replace(/^\/+/, '')}`;
    };

    const fetchProfil = async () => {
        setLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_URL}/umkm/profile`, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Gagal mengambil profil UMKM.');
            }

            const data = result.data;

            setForm({
                nama_umkm: data.nama_umkm || '',
                no_telepon: data.no_telepon || '',
                alamat: data.alamat || '',
                tentang_umkm: data.tentang_umkm || '',
                nama_bank: data.nama_bank || '',
                nomor_rekening: data.nomor_rekening || '',
                atas_nama_rekening: data.atas_nama_rekening || '',
            });

            setPemilik({
                name: data.user?.name || '',
                email: data.user?.email || '',
                phone: data.user?.phone || '',
            });

            setFotoLama(data.foto_umkm || '');
            setPreviewFoto(getFotoUrl(data.foto_umkm));
            setFotoBaru(null);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfil();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleFotoChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp',
        ];

        if (!allowedTypes.includes(file.type)) {
            setError('Format foto harus JPG, JPEG, PNG, atau WEBP.');
            e.target.value = '';
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setError('Ukuran foto maksimal 2 MB.');
            e.target.value = '';
            return;
        }

        setError('');
        setFotoBaru(file);
        setPreviewFoto(URL.createObjectURL(file));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const formData = new FormData();

            // Informasi toko
            formData.append('nama_umkm', form.nama_umkm);
            formData.append('no_telepon', form.no_telepon);
            formData.append('alamat', form.alamat);
            formData.append('tentang_umkm', form.tentang_umkm);

            // Informasi rekening pembayaran
            formData.append('nama_bank', form.nama_bank);
            formData.append('nomor_rekening', form.nomor_rekening);
            formData.append('atas_nama_rekening', form.atas_nama_rekening);

            if (fotoBaru) {
                formData.append('foto_umkm', fotoBaru);
            }

            // Method spoofing untuk upload file Laravel
            formData.append('_method', 'PUT');

            const response = await fetch(`${API_URL}/umkm/profile`, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });

            const result = await response.json();

            if (!response.ok) {
                if (result.errors) {
                    const firstError = Object.values(result.errors)[0]?.[0];
                    throw new Error(firstError || result.message);
                }

                throw new Error(result.message || 'Gagal memperbarui profil.');
            }

            setSuccess(result.message || 'Profil toko berhasil diperbarui.');

            await fetchProfil();

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleReset = () => {
        fetchProfil();
        setError('');
        setSuccess('');
    };

    if (loading) {
        return (
            <div className="profil-loading">
                <RefreshCw size={28} className="loading-icon" />
                <p>Memuat profil toko...</p>
            </div>
        );
    }

    return (
        <div className="profil-toko-page">

            {/* HEADER */}
            <div className="profil-page-header">
                <div>
                    <div className="profil-breadcrumb">
                        Dashboard <span>/</span> Profil Toko
                    </div>

                    <h1>Profil Toko</h1>

                    <p>
                        Kelola informasi dan identitas toko UMKM kamu.
                    </p>
                </div>

                <div className="profil-header-icon">
                    <Store size={27} />
                </div>
            </div>

            {/* ALERT */}
            {error && (
                <div className="profil-alert profil-alert-error">
                    <AlertCircle size={19} />
                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={() => setError('')}
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {success && (
                <div className="profil-alert profil-alert-success">
                    <CheckCircle size={19} />
                    <span>{success}</span>

                    <button
                        type="button"
                        onClick={() => setSuccess('')}
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            <form onSubmit={handleSubmit}>

                <div className="profil-content-grid">

                    {/* KOLOM KIRI */}
                    <div className="profil-left-column">

                        {/* FOTO TOKO */}
                        <div className="profil-card profil-photo-card">
                            <div className="profil-card-heading">
                                <div className="profil-heading-icon">
                                    <Camera size={19} />
                                </div>

                                <div>
                                    <h3>Foto Toko</h3>
                                    <p>Identitas visual UMKM kamu</p>
                                </div>
                            </div>

                            <div className="profil-photo-preview">
                                {previewFoto ? (
                                    <img
                                        src={previewFoto}
                                        alt="Foto UMKM"
                                        onError={(e) => {
                                            e.currentTarget.style.display = 'none';
                                        }}
                                    />
                                ) : (
                                    <div className="profil-empty-photo">
                                        <ImageIcon size={42} />
                                        <span>Belum ada foto</span>
                                    </div>
                                )}
                            </div>

                            <label
                                htmlFor="foto_umkm"
                                className="profil-upload-button"
                            >
                                <Camera size={17} />
                                Pilih Foto
                            </label>

                            <input
                                type="file"
                                id="foto_umkm"
                                name="foto_umkm"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handleFotoChange}
                                hidden
                            />

                            <p className="profil-photo-note">
                                Format JPG, PNG, WEBP. Maksimal 2 MB.
                            </p>

                            {fotoBaru && (
                                <div className="profil-selected-file">
                                    <span>{fotoBaru.name}</span>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setFotoBaru(null);
                                            setPreviewFoto(getFotoUrl(fotoLama));

                                            const input = document.getElementById('foto_umkm');
                                            if (input) input.value = '';
                                        }}
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* INFORMASI PEMILIK */}
                        <div className="profil-card">
                            <div className="profil-card-heading">
                                <div className="profil-heading-icon">
                                    <User size={19} />
                                </div>

                                <div>
                                    <h3>Informasi Pemilik</h3>
                                    <p>Informasi akun pengelola toko</p>
                                </div>
                            </div>

                            <div className="profil-owner-list">

                                <div className="profil-owner-item">
                                    <div className="profil-owner-icon">
                                        <User size={18} />
                                    </div>

                                    <div>
                                        <span>Nama Pemilik</span>
                                        <strong>{pemilik.name || '-'}</strong>
                                    </div>
                                </div>

                                <div className="profil-owner-item">
                                    <div className="profil-owner-icon">
                                        <Mail size={18} />
                                    </div>

                                    <div>
                                        <span>Email Akun</span>
                                        <strong>{pemilik.email || '-'}</strong>
                                    </div>
                                </div>

                                <div className="profil-owner-item">
                                    <div className="profil-owner-icon">
                                        <Phone size={18} />
                                    </div>

                                    <div>
                                        <span>Nomor Telepon Akun</span>
                                        <strong>{pemilik.phone || '-'}</strong>
                                    </div>
                                </div>

                            </div>

                            <div className="profil-owner-note">
                                Informasi pemilik diambil dari akun yang
                                sedang login dan tidak dapat diubah melalui
                                halaman ini.
                            </div>
                        </div>

                    </div>

                    {/* KOLOM KANAN */}
                    <div className="profil-right-column">

                        {/* INFORMASI TOKO */}
                        <div className="profil-card profil-form-card">

                            <div className="profil-card-heading">
                                <div className="profil-heading-icon">
                                    <Store size={19} />
                                </div>

                                <div>
                                    <h3>Informasi Toko</h3>
                                    <p>Perbarui informasi usaha kamu</p>
                                </div>
                            </div>

                            <div className="profil-form-group">
                                <label htmlFor="nama_umkm">
                                    Nama UMKM <span>*</span>
                                </label>

                                <div className="profil-input-wrapper">
                                    <Store size={18} />

                                    <input
                                        type="text"
                                        id="nama_umkm"
                                        name="nama_umkm"
                                        value={form.nama_umkm}
                                        onChange={handleChange}
                                        placeholder="Masukkan nama UMKM"
                                        maxLength={255}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="profil-form-group">
                                <label htmlFor="no_telepon">
                                    Nomor Telepon
                                </label>

                                <div className="profil-input-wrapper">
                                    <Phone size={18} />

                                    <input
                                        type="text"
                                        id="no_telepon"
                                        name="no_telepon"
                                        value={form.no_telepon}
                                        onChange={handleChange}
                                        placeholder="Contoh: 081234567890"
                                        maxLength={20}
                                    />
                                </div>
                            </div>

                            <div className="profil-form-group">
                                <label htmlFor="alamat">
                                    Alamat UMKM <span>*</span>
                                </label>

                                <div className="profil-textarea-wrapper">
                                    <MapPin size={18} />

                                    <textarea
                                        id="alamat"
                                        name="alamat"
                                        value={form.alamat}
                                        onChange={handleChange}
                                        placeholder="Masukkan alamat lengkap UMKM"
                                        rows="4"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="profil-form-group">
                                <label htmlFor="tentang_umkm">
                                    Tentang UMKM
                                </label>

                                <div className="profil-textarea-wrapper">
                                    <FileText size={18} />

                                    <textarea
                                        id="tentang_umkm"
                                        name="tentang_umkm"
                                        value={form.tentang_umkm}
                                        onChange={handleChange}
                                        placeholder="Ceritakan tentang usaha dan produk UMKM kamu..."
                                        rows="6"
                                    />
                                </div>

                                <small>
                                    Ceritakan keunggulan atau informasi
                                    mengenai usaha kamu.
                                </small>
                            </div>

                        </div>

                        {/* REKENING PEMBAYARAN */}
                        <div className="profil-card profil-form-card profil-bank-card">

                            <div className="profil-card-heading">
                                <div className="profil-heading-icon">
                                    <CreditCard size={19} />
                                </div>

                                <div>
                                    <h3>Rekening Pembayaran</h3>
                                    <p>
                                        Informasi rekening untuk menerima
                                        pembayaran dari pembeli
                                    </p>
                                </div>
                            </div>

                            <div className="profil-bank-information">
                                <Landmark size={20} />

                                <p>
                                    Rekening ini akan ditampilkan kepada
                                    pembeli ketika mereka memilih metode
                                    pembayaran Transfer Bank untuk produk
                                    dari toko kamu.
                                </p>
                            </div>

                            <div className="profil-form-group">
                                <label htmlFor="nama_bank">
                                    Nama Bank
                                </label>

                                <div className="profil-input-wrapper">
                                    <Landmark size={18} />

                                    <input
                                        type="text"
                                        id="nama_bank"
                                        name="nama_bank"
                                        value={form.nama_bank}
                                        onChange={handleChange}
                                        placeholder="Contoh: BCA, BRI, BNI, Mandiri"
                                        maxLength={100}
                                    />
                                </div>
                            </div>

                            <div className="profil-form-group">
                                <label htmlFor="nomor_rekening">
                                    Nomor Rekening
                                </label>

                                <div className="profil-input-wrapper">
                                    <CreditCard size={18} />

                                    <input
                                        type="text"
                                        id="nomor_rekening"
                                        name="nomor_rekening"
                                        value={form.nomor_rekening}
                                        onChange={handleChange}
                                        placeholder="Masukkan nomor rekening"
                                        maxLength={50}
                                        inputMode="numeric"
                                    />
                                </div>
                            </div>

                            <div className="profil-form-group">
                                <label htmlFor="atas_nama_rekening">
                                    Atas Nama Rekening
                                </label>

                                <div className="profil-input-wrapper">
                                    <UserRound size={18} />

                                    <input
                                        type="text"
                                        id="atas_nama_rekening"
                                        name="atas_nama_rekening"
                                        value={form.atas_nama_rekening}
                                        onChange={handleChange}
                                        placeholder="Nama pemilik rekening"
                                        maxLength={255}
                                    />
                                </div>
                            </div>

                            <div className="profil-bank-note">
                                <AlertCircle size={16} />
                                <span>
                                    Pastikan nomor rekening dan nama pemilik
                                    sudah benar agar pembeli tidak salah
                                    melakukan transfer.
                                </span>
                            </div>

                        </div>

                        {/* TOMBOL SIMPAN */}
                        <div className="profil-form-footer">
                            <button
                                type="button"
                                className="profil-reset-button"
                                onClick={handleReset}
                                disabled={saving}
                            >
                                <RefreshCw size={17} />
                                Muat Ulang
                            </button>

                            <button
                                type="submit"
                                className="profil-save-button"
                                disabled={saving}
                            >
                                {saving ? (
                                    <>
                                        <RefreshCw
                                            size={17}
                                            className="loading-icon"
                                        />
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

                    </div>

                </div>

            </form>

        </div>
    );
}

export default ProfilToko;
