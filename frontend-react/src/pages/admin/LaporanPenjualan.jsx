import { useEffect, useState } from 'react';
import API_URL from '../../services/api';
import './LaporanPenjualan.css';

function LaporanPenjualan() {
    const [ringkasan, setRingkasan] = useState({
        total_penjualan: 0,
        total_produk_terjual: 0,
        total_transaksi: 0,
    });

    const [penjualanUmkm, setPenjualanUmkm] = useState([]);
    const [produkTerlaris, setProdukTerlaris] = useState([]);
    const [riwayat, setRiwayat] = useState([]);

    const [tanggalMulai, setTanggalMulai] = useState('');
    const [tanggalAkhir, setTanggalAkhir] = useState('');

    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const token = localStorage.getItem('token');

    const formatRupiah = (angka) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            maximumFractionDigits: 0,
        }).format(Number(angka || 0));
    };

    const formatTanggal = (tanggal) => {
        if (!tanggal) return '-';

        return new Date(tanggal).toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
        });
    };

    // MENGAMBIL DATA LAPORAN
    const fetchLaporan = async (page = 1) => {
        try {
            setLoading(true);
            setError('');

            const params = new URLSearchParams();

            if (tanggalMulai) {
                params.append('tanggal_mulai', tanggalMulai);
            }

            if (tanggalAkhir) {
                params.append('tanggal_akhir', tanggalAkhir);
            }

            params.append('page', page);

            const response = await fetch(
                `${API_URL}/admin/reports/sales?${params.toString()}`,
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
                const validationErrors = result.errors
                    ? Object.values(result.errors).flat().join('\n')
                    : result.message;

                throw new Error(
                    validationErrors || 'Gagal mengambil laporan penjualan.'
                );
            }

            setRingkasan(result.ringkasan || {});
            setPenjualanUmkm(result.penjualan_per_umkm || []);
            setProdukTerlaris(result.produk_terlaris || []);

            const dataRiwayat = result.riwayat_penjualan;

            setRiwayat(dataRiwayat?.data || []);
            setCurrentPage(dataRiwayat?.current_page || 1);
            setLastPage(dataRiwayat?.last_page || 1);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLaporan(1);
    }, []);

    // FILTER TANGGAL
    const handleFilter = (e) => {
        e.preventDefault();

        if (
            tanggalMulai &&
            tanggalAkhir &&
            tanggalAkhir < tanggalMulai
        ) {
            alert('Tanggal akhir tidak boleh sebelum tanggal mulai.');
            return;
        }

        fetchLaporan(1);
    };

    // RESET FILTER
    const handleReset = () => {
        setTanggalMulai('');
        setTanggalAkhir('');

        setTimeout(() => {
            fetchLaporan(1);
        }, 0);
    };

    return (
        <div className="laporan-penjualan-page">

            {/* HEADER */}
            <div className="page-header">
                <div>
                    <h1>Laporan Penjualan</h1>
                    <p>
                        Pantau hasil penjualan seluruh UMKM Desa Gilang.
                    </p>
                </div>

                <button
                    onClick={() => fetchLaporan(currentPage)}
                    disabled={loading}
                >
                    Muat Ulang
                </button>
            </div>

            {/* FILTER TANGGAL */}
            <div className="filter-laporan">
                <h3>Filter Periode Penjualan</h3>

                <form onSubmit={handleFilter}>
                    <div>
                        <label>Tanggal Mulai</label>
                        <input
                            type="date"
                            value={tanggalMulai}
                            onChange={(e) => setTanggalMulai(e.target.value)}
                        />
                    </div>

                    <div>
                        <label>Tanggal Akhir</label>
                        <input
                            type="date"
                            value={tanggalAkhir}
                            onChange={(e) => setTanggalAkhir(e.target.value)}
                        />
                    </div>

                    <button type="submit" disabled={loading}>
                        Terapkan Filter
                    </button>

                    <button
                        type="button"
                        onClick={handleReset}
                        disabled={loading}
                    >
                        Reset
                    </button>
                </form>
            </div>

            {/* ERROR */}
            {error && (
                <div className="error-message">
                    {error}
                    <button onClick={() => fetchLaporan(1)}>
                        Coba Lagi
                    </button>
                </div>
            )}

            {loading ? (
                <p>Memuat laporan penjualan...</p>
            ) : (
                <>
                    {/* RINGKASAN */}
                    <div className="laporan-summary">
                        <div className="summary-card">
                            <span>Total Penjualan</span>
                            <h2>
                                {formatRupiah(ringkasan.total_penjualan)}
                            </h2>
                        </div>

                        <div className="summary-card">
                            <span>Produk Terjual</span>
                            <h2>
                                {Number(
                                    ringkasan.total_produk_terjual || 0
                                ).toLocaleString('id-ID')}
                            </h2>
                        </div>

                        <div className="summary-card">
                            <span>Total Transaksi</span>
                            <h2>
                                {Number(
                                    ringkasan.total_transaksi || 0
                                ).toLocaleString('id-ID')}
                            </h2>
                        </div>
                    </div>

                    {/* PENJUALAN PER UMKM */}
                    <div className="laporan-section">
                        <h3>Penjualan Per UMKM</h3>

                        {penjualanUmkm.length === 0 ? (
                            <p>Belum ada data penjualan UMKM.</p>
                        ) : (
                            <table>
                                <thead>
                                    <tr>
                                        <th>No</th>
                                        <th>Nama UMKM</th>
                                        <th>Produk Terjual</th>
                                        <th>Transaksi</th>
                                        <th>Total Penjualan</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {penjualanUmkm.map((umkm, index) => (
                                        <tr key={umkm.id}>
                                            <td>{index + 1}</td>
                                            <td>{umkm.nama_umkm}</td>
                                            <td>
                                                {umkm.total_produk_terjual}
                                            </td>
                                            <td>{umkm.total_transaksi}</td>
                                            <td>
                                                {formatRupiah(
                                                    umkm.total_penjualan
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {/* PRODUK TERLARIS */}
                    <div className="laporan-section">
                        <h3>10 Produk Terlaris</h3>

                        {produkTerlaris.length === 0 ? (
                            <p>Belum ada data produk terlaris.</p>
                        ) : (
                            <table>
                                <thead>
                                    <tr>
                                        <th>Peringkat</th>
                                        <th>Nama Produk</th>
                                        <th>Nama UMKM</th>
                                        <th>Jumlah Terjual</th>
                                        <th>Total Penjualan</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {produkTerlaris.map((produk, index) => (
                                        <tr key={produk.id}>
                                            <td>{index + 1}</td>
                                            <td>{produk.nama_produk}</td>
                                            <td>{produk.nama_umkm}</td>
                                            <td>{produk.total_terjual}</td>
                                            <td>
                                                {formatRupiah(
                                                    produk.total_penjualan
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {/* RIWAYAT PENJUALAN */}
                    <div className="laporan-section">
                        <h3>Riwayat Penjualan</h3>

                        {riwayat.length === 0 ? (
                            <p>Belum ada riwayat penjualan.</p>
                        ) : (
                            <table>
                                <thead>
                                    <tr>
                                        <th>No</th>
                                        <th>Tanggal</th>
                                        <th>Pembeli</th>
                                        <th>Produk</th>
                                        <th>UMKM</th>
                                        <th>Jumlah</th>
                                        <th>Subtotal</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {riwayat.map((item, index) => (
                                        <tr key={item.id}>
                                            <td>
                                                {(currentPage - 1) * 10 +
                                                    index + 1}
                                            </td>

                                            <td>
                                                {formatTanggal(
                                                    item.order?.created_at
                                                )}
                                            </td>

                                            <td>
                                                {item.order?.user?.name || '-'}
                                            </td>

                                            <td>
                                                {item.product?.nama_produk || '-'}
                                            </td>

                                            <td>
                                                {item.product?.umkm?.nama_umkm || '-'}
                                            </td>

                                            <td>{item.quantity}</td>

                                            <td>
                                                {formatRupiah(item.subtotal)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}

                        {/* PAGINATION */}
                        {riwayat.length > 0 && (
                            <div className="pagination">
                                <button
                                    onClick={() => fetchLaporan(currentPage - 1)}
                                    disabled={currentPage <= 1 || loading}
                                >
                                    Sebelumnya
                                </button>

                                <span>
                                    Halaman {currentPage} dari {lastPage}
                                </span>

                                <button
                                    onClick={() => fetchLaporan(currentPage + 1)}
                                    disabled={currentPage >= lastPage || loading}
                                >
                                    Berikutnya
                                </button>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}

export default LaporanPenjualan;
