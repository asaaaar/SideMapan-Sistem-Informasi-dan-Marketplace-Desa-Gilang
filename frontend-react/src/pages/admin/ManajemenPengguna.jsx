import { useEffect, useState } from 'react';
import API_URL from '../../services/api';
import {
    Users,
    Search,
    RefreshCw,
    Eye,
    ChevronLeft,
    ChevronRight,
    CheckCircle2,
    XCircle,
    ShieldCheck,
    Store,
    ShoppingBag,
    Mail,
    Phone,
    CalendarDays,
    UserRound,
    Building2,
    X,
    AlertCircle,
    Power,
    LoaderCircle,
} from 'lucide-react';

import './ManajemenPengguna.css';

function ManajemenPengguna() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [search, setSearch] = useState('');
    const [searchInput, setSearchInput] = useState('');
    const [roleFilter, setRoleFilter] = useState('');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [selectedUser, setSelectedUser] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);

    const token = localStorage.getItem('token');

    const fetchUsers = async (currentPage = 1) => {
        setLoading(true);
        setError('');

        try {
            const params = new URLSearchParams({
                page: currentPage,
            });

            if (search) params.append('search', search);
            if (roleFilter) params.append('role', roleFilter);

            const response = await fetch(
                `${API_URL}/admin/users?${params.toString()}`,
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
                    result.message || 'Gagal mengambil data pengguna.'
                );
            }

            const pagination = result.data;

            setUsers(pagination?.data || []);
            setPage(pagination?.current_page || 1);
            setLastPage(pagination?.last_page || 1);
            setTotal(pagination?.total || 0);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers(1);
    }, [search, roleFilter]);

    const handleSearch = (e) => {
        e.preventDefault();
        setSearch(searchInput.trim());
    };

    const handleReset = () => {
        setSearchInput('');
        setSearch('');
        setRoleFilter('');
        setPage(1);
    };

    const handleRefresh = () => {
        fetchUsers(page);
    };

    const lihatDetail = async (id) => {
        setDetailLoading(true);
        setSelectedUser(null);
        setError('');

        try {
            const response = await fetch(
                `${API_URL}/admin/users/${id}`,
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
                    result.message || 'Gagal mengambil detail pengguna.'
                );
            }

            setSelectedUser(result.data);
        } catch (err) {
            setError(err.message);
        } finally {
            setDetailLoading(false);
        }
    };

    const ubahStatus = async (user) => {
        const statusBaru = !user.is_active;

        const konfirmasi = window.confirm(
            statusBaru
                ? `Aktifkan akun ${user.name}?`
                : `Nonaktifkan akun ${user.name}?`
        );

        if (!konfirmasi) return;

        setUpdatingId(user.id);
        setError('');
        setSuccess('');

        try {
            const response = await fetch(
                `${API_URL}/admin/users/${user.id}/status`,
                {
                    method: 'PATCH',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        is_active: statusBaru,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Gagal mengubah status akun.'
                );
            }

            setSuccess(
                result.message || 'Status akun berhasil diperbarui.'
            );

            setUsers((prev) =>
                prev.map((item) =>
                    item.id === user.id
                        ? { ...item, is_active: statusBaru }
                        : item
                )
            );

            if (selectedUser?.id === user.id) {
                setSelectedUser((prev) => ({
                    ...prev,
                    is_active: statusBaru,
                }));
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setUpdatingId(null);
        }
    };

    const formatRole = (role) => {
        const slug = role?.slug || '';

        if (slug === 'admin') return 'Admin';
        if (slug === 'umkm') return 'Pelaku UMKM';
        if (slug === 'pembeli') return 'Pembeli';

        return role?.name || '-';
    };

    const getRoleIcon = (role) => {
        const slug = role?.slug || '';

        if (slug === 'admin') return ShieldCheck;
        if (slug === 'umkm') return Store;

        return ShoppingBag;
    };

    const formatTanggal = (tanggal) => {
        if (!tanggal) return '-';

        const date = new Date(tanggal);

        if (Number.isNaN(date.getTime())) return '-';

        return date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    const closeDetail = () => {
        setSelectedUser(null);
    };

    return (
        <div className="pengguna-container">

            {/* HEADER */}
            <div className="pengguna-header">
                <div className="pengguna-heading">
                    <div className="pengguna-heading-icon">
                        <Users size={25} />
                    </div>

                    <div>
                        <h1>Manajemen Pengguna</h1>
                        <p>
                            Kelola dan pantau seluruh akun pengguna SideMapan.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    className="pengguna-refresh"
                    onClick={handleRefresh}
                    disabled={loading}
                >
                    <RefreshCw
                        size={16}
                        className={loading ? 'pengguna-spin' : ''}
                    />
                    Refresh
                </button>
            </div>

            {/* SUMMARY */}
            <div className="pengguna-summary-grid">
                <div className="pengguna-summary-card">
                    <div className="pengguna-summary-icon icon-total">
                        <Users size={23} />
                    </div>

                    <div>
                        <span>Total Pengguna</span>
                        <h2>{total}</h2>
                        <small>Seluruh akun terdaftar</small>
                    </div>
                </div>

                <div className="pengguna-summary-card">
                    <div className="pengguna-summary-icon icon-admin">
                        <ShieldCheck size={23} />
                    </div>

                    <div>
                        <span>Admin</span>
                        <h2>
                            {users.filter(
                                (user) => user.role?.slug === 'admin'
                            ).length}
                        </h2>
                        <small>Di halaman ini</small>
                    </div>
                </div>

                <div className="pengguna-summary-card">
                    <div className="pengguna-summary-icon icon-umkm">
                        <Store size={23} />
                    </div>

                    <div>
                        <span>Pelaku UMKM</span>
                        <h2>
                            {users.filter(
                                (user) => user.role?.slug === 'umkm'
                            ).length}
                        </h2>
                        <small>Di halaman ini</small>
                    </div>
                </div>

                <div className="pengguna-summary-card">
                    <div className="pengguna-summary-icon icon-pembeli">
                        <ShoppingBag size={23} />
                    </div>

                    <div>
                        <span>Pembeli</span>
                        <h2>
                            {users.filter(
                                (user) => user.role?.slug === 'pembeli'
                            ).length}
                        </h2>
                        <small>Di halaman ini</small>
                    </div>
                </div>
            </div>

            {/* ALERT */}
            {success && (
                <div className="pengguna-alert pengguna-alert-success">
                    <CheckCircle2 size={18} />
                    <span>{success}</span>

                    <button onClick={() => setSuccess('')}>
                        <X size={16} />
                    </button>
                </div>
            )}

            {error && (
                <div className="pengguna-alert pengguna-alert-error">
                    <AlertCircle size={18} />
                    <span>{error}</span>

                    <button onClick={() => setError('')}>
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* FILTER */}
            <div className="pengguna-filter">
                <div className="pengguna-filter-heading">
                    <div>
                        <h3>Daftar Pengguna</h3>
                        <p>Temukan dan kelola akun pengguna SideMapan.</p>
                    </div>
                </div>

                <div className="pengguna-filter-controls">
                    <form
                        onSubmit={handleSearch}
                        className="pengguna-search"
                    >
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Cari nama, email, atau nomor telepon..."
                            value={searchInput}
                            onChange={(e) =>
                                setSearchInput(e.target.value)
                            }
                        />

                        <button type="submit">Cari</button>
                    </form>

                    <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                    >
                        <option value="">Semua Role</option>
                        <option value="admin">Admin</option>
                        <option value="umkm">Pelaku UMKM</option>
                        <option value="pembeli">Pembeli</option>
                    </select>

                    <button
                        type="button"
                        className="pengguna-reset"
                        onClick={handleReset}
                    >
                        <RefreshCw size={15} />
                        Reset
                    </button>
                </div>
            </div>

            {/* TABLE */}
            <div className="pengguna-table-wrapper">
                <div className="pengguna-table-top">
                    <div>
                        <h3>Data Pengguna</h3>
                        <p>
                            Menampilkan {users.length} data pengguna pada
                            halaman ini.
                        </p>
                    </div>

                    <span className="pengguna-total-badge">
                        <Users size={15} />
                        {total} Pengguna
                    </span>
                </div>

                {loading ? (
                    <div className="pengguna-loading">
                        <LoaderCircle
                            size={28}
                            className="pengguna-spin"
                        />
                        <p>Memuat data pengguna...</p>
                    </div>
                ) : (
                    <>
                        <div className="pengguna-table-scroll">
                            <table className="pengguna-table">
                                <thead>
                                    <tr>
                                        <th>No</th>
                                        <th>Nama Pengguna</th>
                                        <th>Email</th>
                                        <th>No. Telepon</th>
                                        <th>Role</th>
                                        <th>Status Akun</th>
                                        <th>Aksi</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {users.length > 0 ? (
                                        users.map((user, index) => {
                                            const RoleIcon = getRoleIcon(
                                                user.role
                                            );

                                            return (
                                                <tr key={user.id}>
                                                    <td className="pengguna-number">
                                                        {(page - 1) * 10 +
                                                            index + 1}
                                                    </td>

                                                    <td>
                                                        <div className="pengguna-name-cell">
                                                            <div className="pengguna-avatar">
                                                                {user.name
                                                                    ?.charAt(0)
                                                                    ?.toUpperCase() ||
                                                                    'U'}
                                                            </div>

                                                            <div>
                                                                <strong>
                                                                    {user.name}
                                                                </strong>
                                                                <small>
                                                                    ID #{user.id}
                                                                </small>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <div className="pengguna-contact">
                                                            <Mail size={14} />
                                                            {user.email}
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <div className="pengguna-contact">
                                                            <Phone size={14} />
                                                            {user.phone || '-'}
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <span className="pengguna-role">
                                                            <RoleIcon size={14} />
                                                            {formatRole(user.role)}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <span
                                                            className={`pengguna-status ${
                                                                user.is_active
                                                                    ? 'pengguna-aktif'
                                                                    : 'pengguna-nonaktif'
                                                            }`}
                                                        >
                                                            {user.is_active ? (
                                                                <CheckCircle2 size={14} />
                                                            ) : (
                                                                <XCircle size={14} />
                                                            )}

                                                            {user.is_active
                                                                ? 'Aktif'
                                                                : 'Nonaktif'}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <div className="pengguna-actions">
                                                            <button
                                                                type="button"
                                                                className="pengguna-detail-btn"
                                                                onClick={() =>
                                                                    lihatDetail(
                                                                        user.id
                                                                    )
                                                                }
                                                                title="Lihat detail"
                                                            >
                                                                <Eye size={15} />
                                                                Detail
                                                            </button>

                                                            <button
                                                                type="button"
                                                                className={`pengguna-toggle-btn ${
                                                                    user.is_active
                                                                        ? 'btn-nonaktif'
                                                                        : 'btn-aktif'
                                                                }`}
                                                                disabled={
                                                                    updatingId ===
                                                                    user.id
                                                                }
                                                                onClick={() =>
                                                                    ubahStatus(user)
                                                                }
                                                                title={
                                                                    user.is_active
                                                                        ? 'Nonaktifkan akun'
                                                                        : 'Aktifkan akun'
                                                                }
                                                            >
                                                                {updatingId ===
                                                                user.id ? (
                                                                    <LoaderCircle
                                                                        size={15}
                                                                        className="pengguna-spin"
                                                                    />
                                                                ) : (
                                                                    <Power size={15} />
                                                                )}

                                                                {user.is_active
                                                                    ? 'Nonaktifkan'
                                                                    : 'Aktifkan'}
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan="7"
                                                className="pengguna-empty"
                                            >
                                                <div>
                                                    <Users size={35} />
                                                    <strong>
                                                        Tidak ada data pengguna
                                                    </strong>
                                                    <span>
                                                        Belum ada pengguna yang
                                                        sesuai dengan pencarian.
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* PAGINATION */}
                        <div className="pengguna-pagination">
                            <span>
                                Halaman <strong>{page}</strong> dari{' '}
                                <strong>{lastPage}</strong>
                            </span>

                            <div>
                                <button
                                    disabled={page <= 1}
                                    onClick={() => fetchUsers(page - 1)}
                                >
                                    <ChevronLeft size={17} />
                                    Sebelumnya
                                </button>

                                <button
                                    disabled={page >= lastPage}
                                    onClick={() => fetchUsers(page + 1)}
                                >
                                    Selanjutnya
                                    <ChevronRight size={17} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* DETAIL LOADING */}
            {detailLoading && (
                <div className="pengguna-modal-overlay">
                    <div className="pengguna-modal-loading">
                        <LoaderCircle
                            size={32}
                            className="pengguna-spin"
                        />
                        <p>Memuat detail pengguna...</p>
                    </div>
                </div>
            )}

            {/* DETAIL MODAL */}
            {selectedUser && (
                <div
                    className="pengguna-modal-overlay"
                    onClick={closeDetail}
                >
                    <div
                        className="pengguna-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="pengguna-modal-header">
                            <div className="pengguna-modal-title">
                                <div className="pengguna-modal-icon">
                                    <UserRound size={22} />
                                </div>

                                <div>
                                    <h2>Detail Pengguna</h2>
                                    <p>
                                        Informasi lengkap akun pengguna
                                        SideMapan.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="pengguna-close-btn"
                                onClick={closeDetail}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="pengguna-profile">
                            <div className="pengguna-profile-avatar">
                                {selectedUser.name
                                    ?.charAt(0)
                                    ?.toUpperCase() || 'U'}
                            </div>

                            <div>
                                <h3>{selectedUser.name}</h3>
                                <span>
                                    {formatRole(selectedUser.role)}
                                </span>
                            </div>

                            <span
                                className={`pengguna-status ${
                                    selectedUser.is_active
                                        ? 'pengguna-aktif'
                                        : 'pengguna-nonaktif'
                                }`}
                            >
                                {selectedUser.is_active
                                    ? 'Aktif'
                                    : 'Nonaktif'}
                            </span>
                        </div>

                        <div className="pengguna-detail-section">
                            <h3>
                                <UserRound size={17} />
                                Informasi Akun
                            </h3>

                            <div className="pengguna-detail-content">
                                <div className="pengguna-detail-item">
                                    <label>Nama Lengkap</label>
                                    <p>{selectedUser.name || '-'}</p>
                                </div>

                                <div className="pengguna-detail-item">
                                    <label>Email</label>
                                    <p>{selectedUser.email || '-'}</p>
                                </div>

                                <div className="pengguna-detail-item">
                                    <label>Nomor Telepon</label>
                                    <p>{selectedUser.phone || '-'}</p>
                                </div>

                                <div className="pengguna-detail-item">
                                    <label>Role Pengguna</label>
                                    <p>
                                        {formatRole(selectedUser.role)}
                                    </p>
                                </div>

                                <div className="pengguna-detail-item">
                                    <label>Status Akun</label>
                                    <p>
                                        {selectedUser.is_active
                                            ? 'Aktif'
                                            : 'Nonaktif'}
                                    </p>
                                </div>

                                <div className="pengguna-detail-item">
                                    <label>Tanggal Bergabung</label>
                                    <p>
                                        <CalendarDays size={14} />
                                        {formatTanggal(
                                            selectedUser.created_at
                                        )}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {selectedUser.umkm && (
                            <div className="pengguna-umkm-info">
                                <h3>
                                    <Building2 size={17} />
                                    Informasi UMKM
                                </h3>

                                <div className="pengguna-detail-content">
                                    <div className="pengguna-detail-item">
                                        <label>Nama UMKM</label>
                                        <p>
                                            {selectedUser.umkm.nama_umkm ||
                                                '-'}
                                        </p>
                                    </div>

                                    <div className="pengguna-detail-item">
                                        <label>Status Verifikasi</label>
                                        <p>
                                            {selectedUser.umkm.status_verifikasi ||
                                                '-'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="pengguna-modal-footer">
                            <button
                                type="button"
                                className="pengguna-cancel-btn"
                                onClick={closeDetail}
                            >
                                Tutup
                            </button>

                            <button
                                type="button"
                                className={`pengguna-modal-status-btn ${
                                    selectedUser.is_active
                                        ? 'btn-nonaktif'
                                        : 'btn-aktif'
                                }`}
                                disabled={
                                    updatingId === selectedUser.id
                                }
                                onClick={() => ubahStatus(selectedUser)}
                            >
                                <Power size={16} />
                                {selectedUser.is_active
                                    ? 'Nonaktifkan Akun'
                                    : 'Aktifkan Akun'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ManajemenPengguna;
