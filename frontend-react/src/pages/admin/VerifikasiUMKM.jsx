import { useEffect, useState } from 'react';
import API_URL from '../../services/api';

import {
    Store,
    Clock,
    CheckCircle2,
    XCircle,
    RefreshCw,
    Search,
    Check,
    X,
    ClipboardCheck,
    AlertCircle,
    Building2,
    Mail,
    Phone,
    MapPin,
} from 'lucide-react';

import './VerifikasiUMKM.css';

function VerifikasiUMKM() {
    const [umkms, setUmkms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [search, setSearch] = useState('');

    const token = localStorage.getItem('token');

    // MENGAMBIL DATA UMKM YANG MENUNGGU VERIFIKASI
    const fetchUMKM = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await fetch(
                `${API_URL}/admin/umkm?status_verifikasi=menunggu`,
                {
                    headers: {
                        Accept: 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Gagal mengambil data UMKM.'
                );
            }

            setUmkms(result.data?.data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUMKM();
    }, []);

    // MEMPERBARUI STATUS VERIFIKASI
    const updateVerification = async (id, status, alasan = null) => {
        try {
            setProcessingId(id);
            setError('');
            setMessage('');

            const response = await fetch(
                `${API_URL}/admin/umkm/${id}/verifikasi`,
                {
                    method: 'PUT',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        status_verifikasi: status,
                        alasan_penolakan: alasan,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                const validationMessage = result.errors
                    ? Object.values(result.errors).flat().join(' ')
                    : result.message;

                throw new Error(
                    validationMessage || 'Gagal memperbarui verifikasi.'
                );
            }

            setMessage(
                result.message || 'Status verifikasi berhasil diperbarui.'
            );

            // HAPUS DATA DARI DAFTAR MENUNGGU
            setUmkms((previous) =>
                previous.filter((item) => item.id !== id)
            );

        } catch (err) {
            setError(err.message);
        } finally {
            setProcessingId(null);
        }
    };

    // MENYETUJUI UMKM
    const handleApprove = (umkm) => {
        const confirmed = window.confirm(
            `Apakah kamu yakin ingin menyetujui UMKM "${umkm.nama_umkm}"?`
        );

        if (confirmed) {
            updateVerification(umkm.id, 'disetujui');
        }
    };

    // MENOLAK UMKM
    const handleReject = (umkm) => {
        const alasan = window.prompt(
            `Masukkan alasan penolakan untuk UMKM "${umkm.nama_umkm}":`
        );

        if (alasan === null) return;

        if (!alasan.trim()) {
            alert('Alasan penolakan wajib diisi.');
            return;
        }

        const confirmed = window.confirm(
            `Yakin ingin menolak pengajuan UMKM "${umkm.nama_umkm}"?`
        );

        if (confirmed) {
            updateVerification(umkm.id, 'ditolak', alasan.trim());
        }
    };

    // PENCARIAN UMKM
    const filteredUMKM = umkms.filter((umkm) => {
        const keyword = search.toLowerCase();

        return (
            umkm.nama_umkm?.toLowerCase().includes(keyword) ||
            umkm.user?.name?.toLowerCase().includes(keyword) ||
            umkm.user?.email?.toLowerCase().includes(keyword) ||
            umkm.no_telepon?.toLowerCase().includes(keyword) ||
            umkm.alamat?.toLowerCase().includes(keyword)
        );
    });

    return (
        <div className="verifikasi-page">

            {/* HEADER */}
            <div className="verifikasi-header">
                <div className="verifikasi-header-info">
                    <div className="verifikasi-header-icon">
                        <ClipboardCheck size={25} />
                    </div>

                    <div>
                        <h1>Verifikasi UMKM</h1>
                        <p>
                            Periksa dan verifikasi pengajuan UMKM Desa Gilang.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    className="verifikasi-refresh-btn"
                    onClick={fetchUMKM}
                    disabled={loading}
                >
                    <RefreshCw
                        size={17}
                        className={loading ? 'verifikasi-spin' : ''}
                    />
                    {loading ? 'Memuat...' : 'Muat Ulang'}
                </button>
            </div>

            {/* SUMMARY CARD */}
            <div className="verifikasi-summary-grid">
                <div className="verifikasi-summary-card">
                    <div className="summary-card-content">
                        <div>
                            <p>Total Pengajuan Menunggu</p>
                            <h2>{umkms.length}</h2>
                            <span>UMKM perlu ditinjau</span>
                        </div>

                        <div className="summary-card-icon pending-icon">
                            <Clock size={25} />
                        </div>
                    </div>
                </div>

                <div className="verifikasi-info-card">
                    <div className="verifikasi-info-icon">
                        <ClipboardCheck size={23} />
                    </div>

                    <div>
                        <h3>Verifikasi Pengajuan</h3>
                        <p>
                            Pastikan informasi pemilik dan data UMKM sudah
                            sesuai sebelum memberikan persetujuan.
                        </p>
                    </div>
                </div>
            </div>

            {/* ALERT MESSAGE */}
            {message && (
                <div className="verifikasi-alert alert-success">
                    <CheckCircle2 size={19} />
                    <span>{message}</span>

                    <button
                        type="button"
                        onClick={() => setMessage('')}
                        aria-label="Tutup pesan"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {error && (
                <div className="verifikasi-alert alert-danger">
                    <AlertCircle size={19} />
                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={() => setError('')}
                        aria-label="Tutup pesan"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* TABLE CARD */}
            <div className="verifikasi-table-card">

                {/* TABLE HEADER */}
                <div className="verifikasi-table-header">
                    <div>
                        <h3>Daftar Pengajuan UMKM</h3>
                        <p>
                            Daftar UMKM yang sedang menunggu persetujuan admin.
                        </p>
                    </div>

                    <div className="verifikasi-total-badge">
                        <Clock size={15} />
                        {umkms.length} Pengajuan
                    </div>
                </div>

                {/* SEARCH */}
                <div className="verifikasi-toolbar">
                    <div className="verifikasi-search">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Cari nama UMKM, pemilik, email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {/* TABLE CONTENT */}
                {loading ? (
                    <div className="verifikasi-state">
                        <RefreshCw
                            size={30}
                            className="verifikasi-spin"
                        />
                        <h3>Memuat Data UMKM</h3>
                        <p>Mohon tunggu sebentar...</p>
                    </div>
                ) : filteredUMKM.length === 0 ? (
                    <div className="verifikasi-state">
                        <div className="verifikasi-empty-icon">
                            {search ? (
                                <Search size={30} />
                            ) : (
                                <CheckCircle2 size={30} />
                            )}
                        </div>

                        <h3>
                            {search
                                ? 'UMKM Tidak Ditemukan'
                                : 'Tidak Ada Pengajuan Menunggu'}
                        </h3>

                        <p>
                            {search
                                ? 'Coba gunakan kata kunci pencarian lainnya.'
                                : 'Semua pengajuan UMKM sudah diproses atau belum ada pengajuan baru.'}
                        </p>
                    </div>
                ) : (
                    <div className="verifikasi-table-responsive">
                        <table className="verifikasi-table">
                            <thead>
                                <tr>
                                    <th>No.</th>
                                    <th>Nama UMKM</th>
                                    <th>Nama Pemilik</th>
                                    <th>Email</th>
                                    <th>No. Telepon</th>
                                    <th>Alamat</th>
                                    <th>Status</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUMKM.map((umkm, index) => (
                                    <tr key={umkm.id}>
                                        <td className="verifikasi-number">
                                            {index + 1}
                                        </td>

                                        <td>
                                            <div className="verifikasi-business">
                                                <div className="business-avatar">
                                                    <Store size={19} />
                                                </div>

                                                <div>
                                                    <strong>
                                                        {umkm.nama_umkm || '-'}
                                                    </strong>
                                                    <span>
                                                        ID: {umkm.id}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="verifikasi-owner">
                                                <Building2 size={15} />
                                                {umkm.user?.name || '-'}
                                            </div>
                                        </td>

                                        <td>
                                            <div className="verifikasi-contact">
                                                <Mail size={14} />
                                                {umkm.user?.email || '-'}
                                            </div>
                                        </td>

                                        <td>
                                            <div className="verifikasi-contact">
                                                <Phone size={14} />
                                                {umkm.no_telepon || '-'}
                                            </div>
                                        </td>

                                        <td>
                                            <div className="verifikasi-address">
                                                <MapPin size={14} />
                                                <span>
                                                    {umkm.alamat || '-'}
                                                </span>
                                            </div>
                                        </td>

                                        <td>
                                            <span className="status-menunggu">
                                                <span></span>
                                                Menunggu
                                            </span>
                                        </td>

                                        <td>
                                            <div className="verifikasi-actions">
                                                <button
                                                    type="button"
                                                    className="btn-approve"
                                                    disabled={
                                                        processingId === umkm.id
                                                    }
                                                    onClick={() =>
                                                        handleApprove(umkm)
                                                    }
                                                >
                                                    {processingId === umkm.id ? (
                                                        <RefreshCw
                                                            size={15}
                                                            className="verifikasi-spin"
                                                        />
                                                    ) : (
                                                        <Check size={16} />
                                                    )}

                                                    Setujui
                                                </button>

                                                <button
                                                    type="button"
                                                    className="btn-reject"
                                                    disabled={
                                                        processingId === umkm.id
                                                    }
                                                    onClick={() =>
                                                        handleReject(umkm)
                                                    }
                                                >
                                                    <X size={16} />
                                                    Tolak
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* TABLE FOOTER */}
                {!loading && filteredUMKM.length > 0 && (
                    <div className="verifikasi-table-footer">
                        Menampilkan <strong>{filteredUMKM.length}</strong> dari{' '}
                        <strong>{umkms.length}</strong> pengajuan menunggu
                    </div>
                )}
            </div>
        </div>
    );
}

export default VerifikasiUMKM;
