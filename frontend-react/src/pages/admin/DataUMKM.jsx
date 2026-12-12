import { useEffect, useState } from 'react';

import {
    Store,
    Clock,
    CheckCircle2,
    XCircle,
    Search,
    Eye,
    ChevronLeft,
    ChevronRight,
    Users,
    MapPin,
    Phone,
    Mail,
    Building2,
    X,
    AlertCircle,
    RefreshCw,
} from 'lucide-react';

import API_URL from '../../services/api';
import './DataUMKM.css';

// =========================================
// KOMPONEN DETAIL ITEM
// =========================================

function DetailItem({ icon: Icon, label, value }) {
    return (
        <div className="detail-item">
            <div className="detail-item-icon">
                <Icon size={17} />
            </div>

            <div className="detail-item-content">
                <span>{label}</span>
                <strong>{value || '-'}</strong>
            </div>
        </div>
    );
}

// =========================================
// KOMPONEN UTAMA
// =========================================

function DataUMKM() {
    const [umkm, setUmkm] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [page, setPage] = useState(1);

    const [selectedUMKM, setSelectedUMKM] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [detailError, setDetailError] = useState('');

    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
    });

    // =========================================
    // MENGAMBIL DATA UMKM
    // =========================================

    const fetchUMKM = async () => {
        try {
            setLoading(true);
            setError('');

            const token = localStorage.getItem('token');

            const params = new URLSearchParams({
                page: page,
                search: search,
                status_verifikasi: status,
            });

            const response = await fetch(
                `${API_URL}/admin/umkm?${params.toString()}`,
                {
                    method: 'GET',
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

            const data = result.data;

            setUmkm(data.data || []);

            setPagination({
                current_page: data.current_page || 1,
                last_page: data.last_page || 1,
                total: data.total || 0,
            });

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUMKM();
    }, [page, search, status]);

    // =========================================
    // MENGAMBIL DETAIL UMKM
    // =========================================

    const handleDetail = async (id) => {
        try {
            setDetailLoading(true);
            setDetailError('');
            setSelectedUMKM(null);

            const token = localStorage.getItem('token');

            const response = await fetch(
                `${API_URL}/admin/umkm/${id}`,
                {
                    method: 'GET',
                    headers: {
                        Accept: 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Gagal mengambil detail UMKM.'
                );
            }

            setSelectedUMKM(result.data || result);

        } catch (err) {
            setDetailError(err.message);
        } finally {
            setDetailLoading(false);
        }
    };

    // =========================================
    // STATUS VERIFIKASI
    // =========================================

    const getStatus = (value) => {
        switch (value) {
            case 'disetujui':
                return 'Disetujui';

            case 'ditolak':
                return 'Ditolak';

            default:
                return 'Menunggu';
        }
    };

    const getStatusClass = (value) => {
        switch (value) {
            case 'disetujui':
                return 'status-approved';

            case 'ditolak':
                return 'status-rejected';

            default:
                return 'status-pending';
        }
    };

    // =========================================
    // FORMAT ANGKA
    // =========================================

    const formatNumber = (number) => {
        return Number(number || 0).toLocaleString('id-ID');
    };

    // Statistik status dihitung dari data pada halaman aktif.
    const totalMenunggu = umkm.filter(
        (item) => item.status_verifikasi === 'menunggu'
    ).length;

    const totalDisetujui = umkm.filter(
        (item) => item.status_verifikasi === 'disetujui'
    ).length;

    const totalDitolak = umkm.filter(
        (item) => item.status_verifikasi === 'ditolak'
    ).length;

    // =========================================
    // MENUTUP MODAL
    // =========================================

    const closeDetail = () => {
        setSelectedUMKM(null);
        setDetailError('');
        setDetailLoading(false);
    };

    // =========================================
    // RENDER
    // =========================================

    return (
        <div className="data-umkm-page">

            {/* HEADER */}

            <div className="data-umkm-header">
                <div>
                    <span className="data-umkm-label">
                        ADMINISTRATOR
                    </span>

                    <h1>Data UMKM</h1>

                    <p>
                        Kelola dan pantau seluruh data UMKM
                        yang terdaftar di SideMapan.
                    </p>
                </div>

                <button
                    type="button"
                    className="btn-refresh"
                    onClick={fetchUMKM}
                    disabled={loading}
                >
                    <RefreshCw
                        size={16}
                        className={loading ? 'refresh-spinning' : ''}
                    />

                    <span>Perbarui Data</span>
                </button>
            </div>

            {/* STATISTIK */}

            <div className="umkm-stat-grid">

                <div className="umkm-stat-card">
                    <div className="umkm-stat-icon total">
                        <Store size={23} />
                    </div>

                    <div className="umkm-stat-info">
                        <span>Total UMKM</span>
                        <h3>{formatNumber(pagination.total)}</h3>
                        <small>Seluruh UMKM terdaftar</small>
                    </div>
                </div>

                <div className="umkm-stat-card">
                    <div className="umkm-stat-icon pending">
                        <Clock size={23} />
                    </div>

                    <div className="umkm-stat-info">
                        <span>Menunggu</span>
                        <h3>{formatNumber(totalMenunggu)}</h3>
                        <small>Di halaman ini</small>
                    </div>
                </div>

                <div className="umkm-stat-card">
                    <div className="umkm-stat-icon approved">
                        <CheckCircle2 size={23} />
                    </div>

                    <div className="umkm-stat-info">
                        <span>Disetujui</span>
                        <h3>{formatNumber(totalDisetujui)}</h3>
                        <small>Di halaman ini</small>
                    </div>
                </div>

                <div className="umkm-stat-card">
                    <div className="umkm-stat-icon rejected">
                        <XCircle size={23} />
                    </div>

                    <div className="umkm-stat-info">
                        <span>Ditolak</span>
                        <h3>{formatNumber(totalDitolak)}</h3>
                        <small>Di halaman ini</small>
                    </div>
                </div>

            </div>

            {/* TABEL DATA UMKM */}

            <div className="umkm-table-card">

                {/* TABLE HEADER */}

                <div className="umkm-table-header">
                    <div>
                        <h2>Daftar UMKM</h2>

                        <p>
                            Informasi seluruh pelaku usaha
                            yang terdaftar di Desa Gilang.
                        </p>
                    </div>

                    <div className="umkm-total-badge">
                        <Users size={15} />
                        {formatNumber(pagination.total)} UMKM
                    </div>
                </div>

                {/* FILTER */}

                <div className="data-umkm-filter">

                    <div className="umkm-search-box">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Cari nama UMKM..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    setPage(1);
                                }}
                                aria-label="Hapus pencarian"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    <select
                        className="umkm-status-filter"
                        value={status}
                        onChange={(e) => {
                            setStatus(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">Semua Status</option>
                        <option value="menunggu">Menunggu</option>
                        <option value="disetujui">Disetujui</option>
                        <option value="ditolak">Ditolak</option>
                    </select>

                </div>

                {/* TABLE CONTENT */}

                {loading ? (

                    <div className="umkm-state">
                        <div className="umkm-loading-spinner"></div>
                        <p>Memuat data UMKM...</p>
                    </div>

                ) : error ? (

                    <div className="umkm-state error">
                        <AlertCircle size={35} />

                        <h3>Gagal Memuat Data</h3>

                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={fetchUMKM}
                        >
                            Coba Lagi
                        </button>
                    </div>

                ) : (

                    <>
                        <div className="umkm-table-wrapper">

                            <table className="umkm-table">

                                <thead>
                                    <tr>
                                        <th>No.</th>
                                        <th>Nama UMKM</th>
                                        <th>Nama Pemilik</th>
                                        <th>Email</th>
                                        <th>Nomor Telepon</th>
                                        <th>Alamat</th>
                                        <th>Status Verifikasi</th>
                                        <th>Aksi</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {umkm.length > 0 ? (

                                        umkm.map((item, index) => (

                                            <tr key={item.id}>

                                                <td className="table-number">
                                                    {(pagination.current_page - 1) * 10 + index + 1}
                                                </td>

                                                <td>
                                                    <div className="umkm-name-cell">

                                                        <div className="umkm-name-icon">
                                                            <Store size={17} />
                                                        </div>

                                                        <strong>
                                                            {item.nama_umkm || '-'}
                                                        </strong>

                                                    </div>
                                                </td>

                                                <td>
                                                    {item.user?.name || '-'}
                                                </td>

                                                <td>
                                                    {item.user?.email || '-'}
                                                </td>

                                                <td>
                                                    {item.no_telepon || '-'}
                                                </td>

                                                <td>
                                                    <div className="umkm-address-cell">
                                                        <MapPin size={14} />

                                                        <span>
                                                            {item.alamat || '-'}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td>
                                                    <span
                                                        className={`status-badge ${getStatusClass(item.status_verifikasi)}`}
                                                    >
                                                        <span className="status-dot"></span>
                                                        {getStatus(item.status_verifikasi)}
                                                    </span>
                                                </td>

                                                <td>
                                                    <button
                                                        type="button"
                                                        className="btn-detail"
                                                        onClick={() => handleDetail(item.id)}
                                                    >
                                                        <Eye size={15} />
                                                        Detail
                                                    </button>
                                                </td>

                                            </tr>

                                        ))

                                    ) : (

                                        <tr>
                                            <td colSpan="8">

                                                <div className="umkm-empty">

                                                    <div className="umkm-empty-icon">
                                                        <Store size={28} />
                                                    </div>

                                                    <h3>
                                                        Data UMKM Tidak Ditemukan
                                                    </h3>

                                                    <p>
                                                        Belum ada data UMKM yang sesuai
                                                        dengan pencarian atau filter.
                                                    </p>

                                                </div>

                                            </td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                        {/* PAGINATION */}

                        <div className="data-umkm-pagination">

                            <span className="pagination-info">
                                Menampilkan{' '}
                                {umkm.length > 0
                                    ? (pagination.current_page - 1) * 10 + 1
                                    : 0}
                                {' - '}
                                {(pagination.current_page - 1) * 10 + umkm.length}
                                {' dari '}
                                {formatNumber(pagination.total)} UMKM
                            </span>

                            <div className="pagination-controls">

                                <button
                                    type="button"
                                    disabled={pagination.current_page <= 1}
                                    onClick={() => setPage((prev) => prev - 1)}
                                >
                                    <ChevronLeft size={17} />
                                    Sebelumnya
                                </button>

                                <span className="pagination-page">
                                    {pagination.current_page}
                                    {' / '}
                                    {pagination.last_page}
                                </span>

                                <button
                                    type="button"
                                    disabled={
                                        pagination.current_page >= pagination.last_page
                                    }
                                    onClick={() => setPage((prev) => prev + 1)}
                                >
                                    Selanjutnya
                                    <ChevronRight size={17} />
                                </button>

                            </div>

                        </div>

                    </>

                )}

            </div>

            {/* MODAL DETAIL UMKM */}

            {(detailLoading || detailError || selectedUMKM) && (

                <div
                    className="detail-modal-overlay"
                    onClick={closeDetail}
                >

                    <div
                        className="detail-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        {/* MODAL HEADER */}

                        <div className="detail-modal-header">

                            <div>
                                <span className="detail-modal-label">
                                    INFORMASI USAHA
                                </span>

                                <h2>Detail UMKM</h2>

                                <p>
                                    Informasi lengkap pelaku usaha SideMapan.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="btn-close-detail"
                                onClick={closeDetail}
                                aria-label="Tutup detail"
                            >
                                <X size={20} />
                            </button>

                        </div>

                        {/* LOADING */}

                        {detailLoading && (
                            <div className="detail-state">
                                <div className="umkm-loading-spinner"></div>
                                <p>Memuat detail UMKM...</p>
                            </div>
                        )}

                        {/* ERROR */}

                        {detailError && (
                            <div className="detail-state error">
                                <AlertCircle size={30} />
                                <p>{detailError}</p>
                            </div>
                        )}

                        {/* DETAIL DATA */}

                        {selectedUMKM && (

                            <>

                                {/* PROFILE */}

                                <div className="detail-profile">

                                    <div className="detail-profile-icon">
                                        <Store size={27} />
                                    </div>

                                    <div className="detail-profile-info">

                                        <h3>
                                            {selectedUMKM.nama_umkm || '-'}
                                        </h3>

                                        <span
                                            className={`status-badge ${getStatusClass(selectedUMKM.status_verifikasi)}`}
                                        >
                                            <span className="status-dot"></span>
                                            {getStatus(selectedUMKM.status_verifikasi)}
                                        </span>

                                    </div>

                                </div>

                                {/* INFORMASI PEMILIK */}

                                <div className="detail-section">

                                    <div className="detail-section-title">
                                        <Users size={18} />
                                        <h4>Informasi Pemilik</h4>
                                    </div>

                                    <div className="detail-grid">

                                        <DetailItem
                                            icon={Users}
                                            label="Nama Pemilik"
                                            value={selectedUMKM.user?.name}
                                        />

                                        <DetailItem
                                            icon={Mail}
                                            label="Email"
                                            value={selectedUMKM.user?.email}
                                        />

                                        <DetailItem
                                            icon={Phone}
                                            label="Nomor Telepon"
                                            value={selectedUMKM.no_telepon}
                                        />

                                        <DetailItem
                                            icon={MapPin}
                                            label="Alamat"
                                            value={selectedUMKM.alamat}
                                        />

                                    </div>

                                </div>

                                {/* INFORMASI USAHA */}

                                <div className="detail-section">

                                    <div className="detail-section-title">
                                        <Building2 size={18} />
                                        <h4>Informasi Usaha</h4>
                                    </div>

                                    <div className="detail-grid">

                                        <DetailItem
                                            icon={Store}
                                            label="Nama UMKM"
                                            value={selectedUMKM.nama_umkm}
                                        />

                                        <DetailItem
                                            icon={CheckCircle2}
                                            label="Status Verifikasi"
                                            value={getStatus(selectedUMKM.status_verifikasi)}
                                        />

                                    </div>

                                </div>

                                {/* DESKRIPSI */}

                                <div className="detail-description">

                                    <div className="detail-section-title">
                                        <Building2 size={18} />
                                        <h4>Tentang UMKM</h4>
                                    </div>

                                    <p>
                                        {selectedUMKM.deskripsi ||
                                            selectedUMKM.tentang_umkm ||
                                            'Belum ada deskripsi usaha.'}
                                    </p>

                                </div>

                                {/* FOOTER */}

                                <div className="detail-modal-footer">

                                    <button
                                        type="button"
                                        onClick={closeDetail}
                                    >
                                        Tutup
                                    </button>

                                </div>

                            </>

                        )}

                    </div>

                </div>

            )}

        </div>
    );
}

export default DataUMKM;
