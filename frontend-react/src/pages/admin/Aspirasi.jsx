import { useEffect, useState } from 'react';
import {
    MessageSquare,
    RefreshCw,
    Filter,
    Search,
    Eye,
    CalendarDays,
    User,
    Mail,
    Tag,
    Clock,
    CheckCircle2,
    AlertCircle,
    X,
    Send,
    FileText,
    ChevronLeft,
    ChevronRight,
    MessageCircle,
} from 'lucide-react';

import API_URL from '../../services/api';
import './Aspirasi.css';

function Aspirasi() {
    const [aspirations, setAspirations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [jenisFilter, setJenisFilter] = useState('');
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);

    const [selected, setSelected] = useState(null);
    const [reply, setReply] = useState('');
    const [newStatus, setNewStatus] = useState('menunggu');
    const [detailLoading, setDetailLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const token = localStorage.getItem('token');

    // MENGAMBIL DATA ASPIRASI
    const fetchAspirasi = async (currentPage = 1) => {
        setLoading(true);
        setError('');

        try {
            const params = new URLSearchParams({
                page: currentPage,
            });

            if (statusFilter) params.append('status', statusFilter);
            if (jenisFilter) params.append('jenis', jenisFilter);

            const response = await fetch(
                `${API_URL}/admin/aspirations?${params.toString()}`,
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
                    result.message || 'Gagal mengambil data aspirasi.'
                );
            }

            const pagination = result.data;

            setAspirations(pagination.data || []);
            setPage(pagination.current_page || 1);
            setLastPage(pagination.last_page || 1);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAspirasi(1);
    }, [statusFilter, jenisFilter]);

    // MELIHAT DETAIL ASPIRASI
    const lihatDetail = async (id) => {
        setDetailLoading(true);
        setSelected(null);

        try {
            const response = await fetch(
                `${API_URL}/admin/aspirations/${id}`,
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
                    result.message || 'Gagal mengambil detail aspirasi.'
                );
            }

            const data = result.data;

            setSelected(data);
            setReply(data.balasan_admin || '');
            setNewStatus(data.status || 'menunggu');

        } catch (err) {
            alert(err.message);
        } finally {
            setDetailLoading(false);
        }
    };

    // MENYIMPAN PERUBAHAN
    const simpanPerubahan = async () => {
        if (!selected) return;

        setSaving(true);

        try {
            const response = await fetch(
                `${API_URL}/admin/aspirations/${selected.id}`,
                {
                    method: 'PUT',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        status: newStatus,
                        balasan_admin: reply,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Gagal memperbarui aspirasi.'
                );
            }

            alert(result.message || 'Aspirasi berhasil diperbarui.');

            setSelected(result.data);
            setReply(result.data.balasan_admin || '');
            setNewStatus(result.data.status);

            fetchAspirasi(page);

        } catch (err) {
            alert(err.message);
        } finally {
            setSaving(false);
        }
    };

    // FORMAT TANGGAL
    const formatTanggal = (tanggal) => {
        if (!tanggal) return '-';

        return new Date(tanggal).toLocaleString('id-ID', {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    };

    // CLASS STATUS
    const statusClass = (status) => {
        if (status === 'menunggu') return 'status-menunggu';
        if (status === 'diproses') return 'status-diproses';
        if (status === 'selesai') return 'status-selesai';
        return '';
    };

    // ICON STATUS
    const StatusIcon = ({ status }) => {
        if (status === 'menunggu') return <Clock size={14} />;
        if (status === 'diproses') return <RefreshCw size={14} />;
        if (status === 'selesai') return <CheckCircle2 size={14} />;
        return <AlertCircle size={14} />;
    };

    return (
        <div className="aspirasi-container">

            {/* HEADER */}
            <div className="aspirasi-header">
                <div className="aspirasi-heading">
                    <div className="aspirasi-heading-icon">
                        <MessageSquare size={25} />
                    </div>

                    <div>
                        <h1>Aspirasi dan Pengaduan</h1>
                        <p>
                            Kelola aspirasi dan pengaduan warga Desa Gilang.
                        </p>
                    </div>
                </div>

                <button
                    className="aspirasi-refresh-btn"
                    onClick={() => fetchAspirasi(page)}
                    disabled={loading}
                    type="button"
                >
                    <RefreshCw
                        size={16}
                        className={loading ? 'aspirasi-spinning' : ''}
                    />
                    Muat Ulang
                </button>
            </div>

            {/* FILTER */}
            <div className="aspirasi-filter">
                <div className="aspirasi-filter-heading">
                    <div className="aspirasi-filter-icon">
                        <Filter size={18} />
                    </div>

                    <div>
                        <h3>Filter Aspirasi</h3>
                        <p>Temukan aspirasi berdasarkan status dan jenis.</p>
                    </div>
                </div>

                <div className="aspirasi-filter-content">
                    <div className="aspirasi-filter-group">
                        <label htmlFor="filter-status">
                            Status Aspirasi
                        </label>

                        <select
                            id="filter-status"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="">Semua Status</option>
                            <option value="menunggu">Menunggu</option>
                            <option value="diproses">Diproses</option>
                            <option value="selesai">Selesai</option>
                        </select>
                    </div>

                    <div className="aspirasi-filter-group">
                        <label htmlFor="filter-jenis">
                            Jenis Aspirasi
                        </label>

                        <select
                            id="filter-jenis"
                            value={jenisFilter}
                            onChange={(e) => setJenisFilter(e.target.value)}
                        >
                            <option value="">Semua Jenis</option>
                            <option value="aspirasi">Aspirasi</option>
                            <option value="pengaduan">Pengaduan</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* ERROR */}
            {error && (
                <div className="aspirasi-error">
                    <AlertCircle size={19} />
                    <span>{error}</span>

                    <button onClick={() => fetchAspirasi(page)}>
                        Coba Lagi
                    </button>
                </div>
            )}

            {/* TABLE */}
            <div className="aspirasi-table-wrapper">

                <div className="aspirasi-table-header">
                    <div>
                        <h3>Daftar Aspirasi dan Pengaduan</h3>
                        <p>
                            Data aspirasi dan pengaduan yang dikirim oleh warga.
                        </p>
                    </div>

                    <div className="aspirasi-total">
                        <MessageCircle size={16} />
                        {aspirations.length} Data
                    </div>
                </div>

                {loading ? (
                    <div className="aspirasi-loading">
                        <RefreshCw size={23} className="aspirasi-spinning" />
                        <p>Memuat data aspirasi...</p>
                    </div>
                ) : error ? (
                    <div className="aspirasi-empty">
                        <AlertCircle size={30} />
                        <p>Data aspirasi belum dapat ditampilkan.</p>
                    </div>
                ) : (
                    <>
                        <div className="aspirasi-table-scroll">
                            <table className="aspirasi-table">
                                <thead>
                                    <tr>
                                        <th>No</th>
                                        <th>Judul</th>
                                        <th>Pengirim</th>
                                        <th>Jenis</th>
                                        <th>Tanggal</th>
                                        <th>Status</th>
                                        <th>Aksi</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {aspirations.length > 0 ? (
                                        aspirations.map((item, index) => (
                                            <tr key={item.id}>
                                                <td className="aspirasi-number">
                                                    {(page - 1) * 10 + index + 1}
                                                </td>

                                                <td>
                                                    <div className="aspirasi-title-cell">
                                                        <div className="aspirasi-row-icon">
                                                            <FileText size={16} />
                                                        </div>

                                                        <span>{item.judul}</span>
                                                    </div>
                                                </td>

                                                <td>
                                                    <div className="aspirasi-user-cell">
                                                        <User size={15} />
                                                        {item.user?.name || '-'}
                                                    </div>
                                                </td>

                                                <td>
                                                    <span className={`jenis-badge jenis-${item.jenis}`}>
                                                        {item.jenis}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="aspirasi-date-cell">
                                                        <CalendarDays size={14} />
                                                        {formatTanggal(item.created_at)}
                                                    </div>
                                                </td>

                                                <td>
                                                    <span className={`aspirasi-status ${statusClass(item.status)}`}>
                                                        <StatusIcon status={item.status} />
                                                        {item.status}
                                                    </span>
                                                </td>

                                                <td>
                                                    <button
                                                        className="aspirasi-detail-btn"
                                                        onClick={() => lihatDetail(item.id)}
                                                        type="button"
                                                    >
                                                        <Eye size={15} />
                                                        Detail
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="7">
                                                <div className="aspirasi-empty">
                                                    <MessageSquare size={32} />
                                                    <p>Belum ada data aspirasi.</p>
                                                    <span>
                                                        Data aspirasi akan muncul di sini.
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* PAGINATION */}
                        {aspirations.length > 0 && (
                            <div className="aspirasi-pagination">
                                <span>
                                    Halaman <strong>{page}</strong> dari <strong>{lastPage}</strong>
                                </span>

                                <div className="aspirasi-pagination-actions">
                                    <button
                                        disabled={page <= 1 || loading}
                                        onClick={() => fetchAspirasi(page - 1)}
                                        type="button"
                                    >
                                        <ChevronLeft size={16} />
                                        Sebelumnya
                                    </button>

                                    <button
                                        disabled={page >= lastPage || loading}
                                        onClick={() => fetchAspirasi(page + 1)}
                                        type="button"
                                    >
                                        Selanjutnya
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* MODAL LOADING DETAIL */}
            {detailLoading && (
                <div className="aspirasi-modal-overlay">
                    <div className="aspirasi-loading-modal">
                        <RefreshCw size={28} className="aspirasi-spinning" />
                        <p>Memuat detail aspirasi...</p>
                    </div>
                </div>
            )}

            {/* MODAL DETAIL */}
            {selected && (
                <div
                    className="aspirasi-modal-overlay"
                    onClick={() => setSelected(null)}
                >
                    <div
                        className="aspirasi-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* MODAL HEADER */}
                        <div className="aspirasi-modal-header">
                            <div className="aspirasi-modal-title">
                                <div className="aspirasi-modal-icon">
                                    <MessageSquare size={21} />
                                </div>

                                <div>
                                    <h2>Detail Aspirasi</h2>
                                    <p>
                                        Informasi aspirasi atau pengaduan warga.
                                    </p>
                                </div>
                            </div>

                            <button
                                className="aspirasi-close-btn"
                                onClick={() => setSelected(null)}
                                type="button"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* MODAL CONTENT */}
                        <div className="aspirasi-detail-content">

                            <div className="aspirasi-detail-item">
                                <label>Judul Aspirasi</label>
                                <p className="aspirasi-detail-title">
                                    {selected.judul}
                                </p>
                            </div>

                            <div className="aspirasi-detail-grid">
                                <div className="aspirasi-detail-item">
                                    <label>
                                        <User size={14} />
                                        Nama Pengirim
                                    </label>
                                    <p>{selected.user?.name || '-'}</p>
                                </div>

                                <div className="aspirasi-detail-item">
                                    <label>
                                        <Mail size={14} />
                                        Email
                                    </label>
                                    <p>{selected.user?.email || '-'}</p>
                                </div>

                                <div className="aspirasi-detail-item">
                                    <label>
                                        <Tag size={14} />
                                        Jenis
                                    </label>
                                    <p className="aspirasi-detail-capitalize">
                                        {selected.jenis || '-'}
                                    </p>
                                </div>

                                <div className="aspirasi-detail-item">
                                    <label>
                                        <CalendarDays size={14} />
                                        Tanggal Dikirim
                                    </label>
                                    <p>{formatTanggal(selected.created_at)}</p>
                                </div>
                            </div>

                            {/* ISI ASPIRASI */}
                            <div className="aspirasi-detail-item">
                                <label>
                                    <FileText size={14} />
                                    Isi Aspirasi / Pengaduan
                                </label>

                                <p className="aspirasi-isi">
                                    {selected.isi || '-'}
                                </p>
                            </div>

                            {/* STATUS */}
                            <div className="aspirasi-detail-item">
                                <label>
                                    <CheckCircle2 size={14} />
                                    Status Penanganan
                                </label>

                                <select
                                    value={newStatus}
                                    onChange={(e) => setNewStatus(e.target.value)}
                                >
                                    <option value="menunggu">Menunggu</option>
                                    <option value="diproses">Diproses</option>
                                    <option value="selesai">Selesai</option>
                                </select>
                            </div>

                            {/* BALASAN */}
                            <div className="aspirasi-detail-item">
                                <label>
                                    <MessageCircle size={14} />
                                    Balasan Admin
                                </label>

                                <textarea
                                    rows="4"
                                    value={reply}
                                    onChange={(e) => setReply(e.target.value)}
                                    placeholder="Tulis balasan untuk warga..."
                                />

                                <small>
                                    Balasan ini akan menjadi tanggapan resmi admin.
                                </small>
                            </div>

                            {/* ADMIN */}
                            {selected.admin && (
                                <div className="aspirasi-admin-info">
                                    <div className="aspirasi-admin-icon">
                                        <User size={17} />
                                    </div>

                                    <div>
                                        <span>Terakhir Ditanggapi Oleh</span>
                                        <strong>{selected.admin.name}</strong>
                                        <small>
                                            {formatTanggal(selected.tanggal_dijawab)}
                                        </small>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* MODAL FOOTER */}
                        <div className="aspirasi-modal-footer">
                            <button
                                className="aspirasi-cancel-btn"
                                onClick={() => setSelected(null)}
                                type="button"
                                disabled={saving}
                            >
                                Tutup
                            </button>

                            <button
                                className="aspirasi-save-btn"
                                onClick={simpanPerubahan}
                                disabled={saving}
                                type="button"
                            >
                                {saving ? (
                                    <>
                                        <RefreshCw size={16} className="aspirasi-spinning" />
                                        Menyimpan...
                                    </>
                                ) : (
                                    <>
                                        <Send size={16} />
                                        Simpan Perubahan
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Aspirasi;
