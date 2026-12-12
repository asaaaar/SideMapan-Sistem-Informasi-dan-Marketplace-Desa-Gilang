import { useCallback, useEffect, useState } from 'react';
import API_URL from '../../services/api';
import {
    MessageSquare,
    Plus,
    Send,
    ClipboardList,
    Clock,
    CheckCircle2,
    XCircle,
    Eye,
    X,
    RefreshCw,
    FileText,
    AlertCircle,
    Lightbulb,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import './AspirasiPembeli.css';

const formatTanggal = (date) => {
    if (!date) return '-';

    return new Date(date).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const statusLabels = {
    menunggu: 'Menunggu',
    diproses: 'Diproses',
    selesai: 'Selesai',
    ditolak: 'Ditolak',
};

const statusIcons = {
    menunggu: Clock,
    diproses: RefreshCw,
    selesai: CheckCircle2,
    ditolak: XCircle,
};

function AspirasiPembeli() {
    const token = localStorage.getItem('token');

    const [aspirations, setAspirations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const [showForm, setShowForm] = useState(false);
    const [selectedAspiration, setSelectedAspiration] = useState(null);
    const [loadingDetail, setLoadingDetail] = useState(false);

    const [filterJenis, setFilterJenis] = useState('semua');
    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);

    const [formData, setFormData] = useState({
        judul: '',
        jenis: 'aspirasi',
        isi: '',
    });

    const [errors, setErrors] = useState({});
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const fetchAspirations = useCallback(async (page = 1, showLoading = true) => {
        if (showLoading) {
            setLoading(true);
        } else {
            setRefreshing(true);
        }

        setErrorMessage('');

        try {
            const response = await fetch(
                `${API_URL}/pembeli/aspirations?page=${page}`,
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
                    result.message || 'Gagal mengambil data aspirasi.'
                );
            }

            const pagination = result.data;

            setAspirations(pagination?.data || []);
            setCurrentPage(pagination?.current_page || 1);
            setLastPage(pagination?.last_page || 1);
        } catch (error) {
            setErrorMessage(
                error.message || 'Terjadi kesalahan saat mengambil aspirasi.'
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token]);

    useEffect(() => {
        fetchAspirations(1);
    }, [fetchAspirations]);

    const handleInputChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setErrors((previous) => ({
            ...previous,
            [name]: '',
        }));
    };

    const resetForm = () => {
        setFormData({
            judul: '',
            jenis: 'aspirasi',
            isi: '',
        });

        setErrors({});
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setErrors({});
        setErrorMessage('');
        setSuccessMessage('');

        const validationErrors = {};

        if (!formData.judul.trim()) {
            validationErrors.judul = 'Judul wajib diisi.';
        }

        if (!formData.isi.trim()) {
            validationErrors.isi = 'Isi aspirasi atau pengaduan wajib diisi.';
        }

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        setSubmitting(true);

        try {
            const response = await fetch(`${API_URL}/pembeli/aspirations`, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    judul: formData.judul.trim(),
                    jenis: formData.jenis,
                    isi: formData.isi.trim(),
                }),
            });

            const result = await response.json();

            if (!response.ok) {
                if (response.status === 422 && result.errors) {
                    setErrors(result.errors);
                    return;
                }

                throw new Error(
                    result.message || 'Aspirasi gagal dikirim.'
                );
            }

            setSuccessMessage(
                result.message || 'Aspirasi berhasil dikirim.'
            );

            resetForm();
            setShowForm(false);

            // Kembali ke halaman pertama agar aspirasi terbaru terlihat
            await fetchAspirations(1, false);
        } catch (error) {
            setErrorMessage(
                error.message || 'Terjadi kesalahan saat mengirim aspirasi.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleShowDetail = async (id) => {
        setLoadingDetail(true);
        setSelectedAspiration(null);
        setErrorMessage('');

        try {
            const response = await fetch(
                `${API_URL}/pembeli/aspirations/${id}`,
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
                    result.message || 'Gagal mengambil detail aspirasi.'
                );
            }

            setSelectedAspiration(result.data);
        } catch (error) {
            setErrorMessage(
                error.message || 'Terjadi kesalahan saat mengambil detail.'
            );
        } finally {
            setLoadingDetail(false);
        }
    };

    const filteredAspirations = filterJenis === 'semua'
        ? aspirations
        : aspirations.filter((item) => item.jenis === filterJenis);

    const getStatusClass = (status) => {
        return `aspiration-status status-${status || 'menunggu'}`;
    };

    const getJenisLabel = (jenis) => {
        return jenis === 'pengaduan' ? 'Pengaduan' : 'Aspirasi';
    };

    const handlePageChange = (page) => {
        if (page < 1 || page > lastPage || page === currentPage) return;

        fetchAspirations(page);
    };

    return (
        <div className="buyer-aspiration-page">
            {/* HEADER */}
            <div className="aspiration-page-header">
                <div className="aspiration-header-icon">
                    <MessageSquare size={25} />
                </div>

                <div className="aspiration-header-text">
                    <h1>Aspirasi dan Pengaduan</h1>
                    <p>
                        Sampaikan aspirasi, saran, atau pengaduan untuk
                        kemajuan Desa Gilang.
                    </p>
                </div>

                <button
                    type="button"
                    className="aspiration-add-btn"
                    onClick={() => {
                        resetForm();
                        setShowForm(true);
                    }}
                >
                    <Plus size={18} />
                    <span>Kirim Aspirasi</span>
                </button>
            </div>

            {/* SUCCESS MESSAGE */}
            {successMessage && (
                <div className="aspiration-alert alert-success">
                    <CheckCircle2 size={19} />
                    <span>{successMessage}</span>
                    <button
                        type="button"
                        onClick={() => setSuccessMessage('')}
                        aria-label="Tutup pesan"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* ERROR MESSAGE */}
            {errorMessage && (
                <div className="aspiration-alert alert-error">
                    <AlertCircle size={19} />
                    <span>{errorMessage}</span>
                    <button
                        type="button"
                        onClick={() => setErrorMessage('')}
                        aria-label="Tutup pesan"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* INFORMATION BANNER */}
            <div className="aspiration-info-banner">
                <div className="aspiration-info-icon">
                    <Lightbulb size={23} />
                </div>

                <div>
                    <h3>Suara Kamu Berarti untuk Desa</h3>
                    <p>
                        Gunakan fitur ini untuk menyampaikan ide, saran,
                        maupun permasalahan yang terjadi di lingkungan desa.
                        Aspirasi yang dikirim akan tercatat dan dapat dipantau
                        melalui halaman ini.
                    </p>
                </div>
            </div>

            {/* SUMMARY */}
            <div className="aspiration-summary">
                <div className="aspiration-summary-card">
                    <div className="summary-icon summary-total">
                        <ClipboardList size={21} />
                    </div>
                    <div>
                        <span>Total Ditampilkan</span>
                        <h3>{aspirations.length}</h3>
                    </div>
                </div>

                <div className="aspiration-summary-card">
                    <div className="summary-icon summary-waiting">
                        <Clock size={21} />
                    </div>
                    <div>
                        <span>Menunggu</span>
                        <h3>
                            {aspirations.filter((item) => item.status === 'menunggu').length}
                        </h3>
                    </div>
                </div>

                <div className="aspiration-summary-card">
                    <div className="summary-icon summary-process">
                        <RefreshCw size={21} />
                    </div>
                    <div>
                        <span>Diproses</span>
                        <h3>
                            {aspirations.filter((item) => item.status === 'diproses').length}
                        </h3>
                    </div>
                </div>

                <div className="aspiration-summary-card">
                    <div className="summary-icon summary-done">
                        <CheckCircle2 size={21} />
                    </div>
                    <div>
                        <span>Selesai</span>
                        <h3>
                            {aspirations.filter((item) => item.status === 'selesai').length}
                        </h3>
                    </div>
                </div>
            </div>

            {/* LIST HEADER */}
            <div className="aspiration-list-section">
                <div className="aspiration-list-heading">
                    <div>
                        <h2>Riwayat Aspirasi Saya</h2>
                        <p>Daftar aspirasi dan pengaduan yang telah kamu kirim.</p>
                    </div>

                    <button
                        type="button"
                        className="aspiration-refresh-btn"
                        onClick={() => fetchAspirations(currentPage, false)}
                        disabled={refreshing}
                        title="Muat ulang"
                    >
                        <RefreshCw
                            size={16}
                            className={refreshing ? 'aspiration-spin' : ''}
                        />
                    </button>
                </div>

                {/* FILTER */}
                <div className="aspiration-filter-list">
                    <button
                        type="button"
                        className={filterJenis === 'semua' ? 'active' : ''}
                        onClick={() => setFilterJenis('semua')}
                    >
                        Semua
                    </button>

                    <button
                        type="button"
                        className={filterJenis === 'aspirasi' ? 'active' : ''}
                        onClick={() => setFilterJenis('aspirasi')}
                    >
                        Aspirasi
                    </button>

                    <button
                        type="button"
                        className={filterJenis === 'pengaduan' ? 'active' : ''}
                        onClick={() => setFilterJenis('pengaduan')}
                    >
                        Pengaduan
                    </button>
                </div>

                {/* LOADING */}
                {loading ? (
                    <div className="aspiration-loading">
                        <div className="aspiration-spinner"></div>
                        <p>Memuat riwayat aspirasi...</p>
                    </div>
                ) : filteredAspirations.length === 0 ? (
                    /* EMPTY STATE */
                    <div className="aspiration-empty">
                        <div className="aspiration-empty-icon">
                            <FileText size={37} />
                        </div>

                        <h3>
                            {filterJenis === 'semua'
                                ? 'Belum Ada Aspirasi'
                                : `Belum Ada ${getJenisLabel(filterJenis)}`}
                        </h3>

                        <p>
                            {filterJenis === 'semua'
                                ? 'Kamu belum mengirim aspirasi atau pengaduan. Mulai sampaikan pendapatmu untuk desa.'
                                : `Kamu belum mengirim ${filterJenis}.`}
                        </p>

                        {filterJenis === 'semua' && (
                            <button
                                type="button"
                                className="aspiration-empty-btn"
                                onClick={() => setShowForm(true)}
                            >
                                <Plus size={17} />
                                Kirim Sekarang
                            </button>
                        )}
                    </div>
                ) : (
                    /* ASPIRATION LIST */
                    <div className="aspiration-list">
                        {filteredAspirations.map((item) => {
                            const StatusIcon =
                                statusIcons[item.status] || Clock;

                            return (
                                <div className="aspiration-card" key={item.id}>
                                    <div className="aspiration-card-top">
                                        <div className="aspiration-type">
                                            <div className={`aspiration-type-icon type-${item.jenis}`}>
                                                {item.jenis === 'pengaduan' ? (
                                                    <AlertCircle size={19} />
                                                ) : (
                                                    <Lightbulb size={19} />
                                                )}
                                            </div>

                                            <div>
                                                <span className={`aspiration-type-label type-label-${item.jenis}`}>
                                                    {getJenisLabel(item.jenis)}
                                                </span>
                                                <span className="aspiration-date">
                                                    {formatTanggal(item.created_at)}
                                                </span>
                                            </div>
                                        </div>

                                        <span className={getStatusClass(item.status)}>
                                            <StatusIcon size={14} />
                                            {statusLabels[item.status] || item.status}
                                        </span>
                                    </div>

                                    <div className="aspiration-card-content">
                                        <h3>{item.judul}</h3>

                                        <p>
                                            {item.isi?.length > 180
                                                ? `${item.isi.substring(0, 180)}...`
                                                : item.isi}
                                        </p>
                                    </div>

                                    <div className="aspiration-card-footer">
                                        <span>
                                            ID Aspirasi: #{item.id}
                                        </span>

                                        <button
                                            type="button"
                                            className="aspiration-detail-btn"
                                            onClick={() => handleShowDetail(item.id)}
                                        >
                                            <Eye size={16} />
                                            Lihat Detail
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* PAGINATION */}
                {!loading && lastPage > 1 && (
                    <div className="aspiration-pagination">
                        <button
                            type="button"
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage <= 1}
                        >
                            <ChevronLeft size={17} />
                            Sebelumnya
                        </button>

                        <span>
                            Halaman {currentPage} dari {lastPage}
                        </span>

                        <button
                            type="button"
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage >= lastPage}
                        >
                            Selanjutnya
                            <ChevronRight size={17} />
                        </button>
                    </div>
                )}
            </div>

            {/* FORM MODAL */}
            {showForm && (
                <div
                    className="aspiration-modal-overlay"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            setShowForm(false);
                            resetForm();
                        }
                    }}
                >
                    <div className="aspiration-modal">
                        <div className="aspiration-modal-header">
                            <div>
                                <h2>Kirim Aspirasi</h2>
                                <p>
                                    Sampaikan aspirasi atau pengaduanmu kepada
                                    Pemerintah Desa Gilang.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="aspiration-modal-close"
                                onClick={() => {
                                    setShowForm(false);
                                    resetForm();
                                }}
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="aspiration-form-body">
                                <div className="aspiration-form-group">
                                    <label htmlFor="jenis">
                                        Jenis Laporan
                                        <span>*</span>
                                    </label>

                                    <div className="aspiration-type-options">
                                        <label
                                            className={`aspiration-type-option ${
                                                formData.jenis === 'aspirasi' ? 'selected' : ''
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="jenis"
                                                value="aspirasi"
                                                checked={formData.jenis === 'aspirasi'}
                                                onChange={handleInputChange}
                                            />

                                            <Lightbulb size={20} />

                                            <div>
                                                <strong>Aspirasi</strong>
                                                <small>Saran atau ide untuk desa</small>
                                            </div>
                                        </label>

                                        <label
                                            className={`aspiration-type-option ${
                                                formData.jenis === 'pengaduan' ? 'selected' : ''
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="jenis"
                                                value="pengaduan"
                                                checked={formData.jenis === 'pengaduan'}
                                                onChange={handleInputChange}
                                            />

                                            <AlertCircle size={20} />

                                            <div>
                                                <strong>Pengaduan</strong>
                                                <small>Laporan permasalahan</small>
                                            </div>
                                        </label>
                                    </div>
                                </div>

                                <div className="aspiration-form-group">
                                    <label htmlFor="judul">
                                        Judul
                                        <span>*</span>
                                    </label>

                                    <input
                                        type="text"
                                        id="judul"
                                        name="judul"
                                        placeholder="Masukkan judul aspirasi atau pengaduan"
                                        value={formData.judul}
                                        onChange={handleInputChange}
                                        maxLength={255}
                                    />

                                    {errors.judul && (
                                        <small className="aspiration-field-error">
                                            {errors.judul[0] || errors.judul}
                                        </small>
                                    )}
                                </div>

                                <div className="aspiration-form-group">
                                    <label htmlFor="isi">
                                        Isi Aspirasi / Pengaduan
                                        <span>*</span>
                                    </label>

                                    <textarea
                                        id="isi"
                                        name="isi"
                                        rows="6"
                                        placeholder="Tuliskan aspirasi, saran, atau pengaduan secara jelas dan lengkap..."
                                        value={formData.isi}
                                        onChange={handleInputChange}
                                    ></textarea>

                                    {errors.isi && (
                                        <small className="aspiration-field-error">
                                            {errors.isi[0] || errors.isi}
                                        </small>
                                    )}
                                </div>

                                <div className="aspiration-form-note">
                                    <AlertCircle size={16} />
                                    <span>
                                        Pastikan informasi yang kamu kirim
                                        jelas dan sesuai dengan kondisi sebenarnya.
                                    </span>
                                </div>
                            </div>

                            <div className="aspiration-modal-footer">
                                <button
                                    type="button"
                                    className="aspiration-cancel-btn"
                                    onClick={() => {
                                        setShowForm(false);
                                        resetForm();
                                    }}
                                    disabled={submitting}
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    className="aspiration-submit-btn"
                                    disabled={submitting}
                                >
                                    {submitting ? (
                                        <>
                                            <RefreshCw size={17} className="aspiration-spin" />
                                            Mengirim...
                                        </>
                                    ) : (
                                        <>
                                            <Send size={17} />
                                            Kirim Aspirasi
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* DETAIL MODAL */}
            {(loadingDetail || selectedAspiration) && (
                <div
                    className="aspiration-modal-overlay"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            setSelectedAspiration(null);
                        }
                    }}
                >
                    <div className="aspiration-modal aspiration-detail-modal">
                        {loadingDetail ? (
                            <div className="aspiration-loading">
                                <div className="aspiration-spinner"></div>
                                <p>Memuat detail aspirasi...</p>
                            </div>
                        ) : selectedAspiration && (
                            <>
                                <div className="aspiration-modal-header">
                                    <div>
                                        <h2>Detail Aspirasi</h2>
                                        <p>
                                            Informasi lengkap aspirasi atau
                                            pengaduan yang kamu kirim.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        className="aspiration-modal-close"
                                        onClick={() => setSelectedAspiration(null)}
                                    >
                                        <X size={21} />
                                    </button>
                                </div>

                                <div className="aspiration-detail-content">
                                    <div className="aspiration-detail-meta">
                                        <span className={`aspiration-type-label type-label-${selectedAspiration.jenis}`}>
                                            {getJenisLabel(selectedAspiration.jenis)}
                                        </span>

                                        <span className={getStatusClass(selectedAspiration.status)}>
                                            {statusLabels[selectedAspiration.status] || selectedAspiration.status}
                                        </span>
                                    </div>

                                    <h3>{selectedAspiration.judul}</h3>

                                    <div className="aspiration-detail-date">
                                        <Clock size={15} />
                                        {formatTanggal(selectedAspiration.created_at)}
                                    </div>

                                    <div className="aspiration-detail-body">
                                        <span>Isi Aspirasi / Pengaduan</span>
                                        <p>{selectedAspiration.isi}</p>
                                    </div>

                                    {selectedAspiration.tanggapan && (
                                        <div className="aspiration-response-box">
                                            <h4>Tanggapan Admin</h4>
                                            <p>{selectedAspiration.tanggapan}</p>
                                        </div>
                                    )}

                                    {selectedAspiration.catatan_admin && (
                                        <div className="aspiration-response-box">
                                            <h4>Catatan Admin</h4>
                                            <p>{selectedAspiration.catatan_admin}</p>
                                        </div>
                                    )}
                                </div>

                                <div className="aspiration-modal-footer">
                                    <button
                                        type="button"
                                        className="aspiration-submit-btn"
                                        onClick={() => setSelectedAspiration(null)}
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

export default AspirasiPembeli;
