import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
    LayoutDashboard,
    Store,
    ClipboardCheck,
    Shapes,
    ChartNoAxesCombined,
    MessageSquare,
    Users,
    LogOut,
    Menu,
    X,
    Sprout,
} from 'lucide-react';

import './AdminLayout.css';

function AdminLayout() {
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const menus = [
        { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Data UMKM', path: '/admin/umkm', icon: Store },
        { name: 'Verifikasi UMKM', path: '/admin/verifikasi-umkm', icon: ClipboardCheck },
        { name: 'Kategori', path: '/admin/kategori', icon: Shapes },
        { name: 'Laporan Penjualan', path: '/admin/laporan', icon: ChartNoAxesCombined },
        { name: 'Aspirasi', path: '/admin/aspirasi', icon: MessageSquare },
        { name: 'Manajemen Pengguna', path: '/admin/pengguna', icon: Users },
    ];

    const handleLogout = async () => {
        const token = localStorage.getItem('token');

        try {
            await fetch(`${import.meta.env.VITE_API_URL}/logout`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/json',
                },
            });
        } catch (error) {
            console.error('Logout gagal:', error);
        }

        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const user = JSON.parse(localStorage.getItem('user') || '{}');

    const initial = user.name
        ? user.name.charAt(0).toUpperCase()
        : 'A';

    return (
        <div className="admin-layout">

            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* SIDEBAR */}
            <aside className={`admin-sidebar ${sidebarOpen ? 'show' : ''}`}>

                <div className="sidebar-brand">
    <img
        src="/images/logo-1.png"
        alt="Logo SideMapan"
        className="sidebar-logo"
    />

    <span className="sidebar-subtitle">Admin Panel</span>
</div>

                <div className="sidebar-label">MENU UTAMA</div>

                <nav className="sidebar-menu">
                    {menus.map((menu) => {
                        const Icon = menu.icon;

                        return (
                            <NavLink
                                key={menu.path}
                                to={menu.path}
                                end={menu.path === '/admin/dashboard'}
                                className={({ isActive }) =>
                                    `sidebar-link ${isActive ? 'active' : ''}`
                                }
                                onClick={() => setSidebarOpen(false)}
                            >
                                <span className="menu-icon">
                                    <Icon size={19} strokeWidth={1.9} />
                                </span>

                                <span>{menu.name}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                {/* USER SIDEBAR */}
                <div className="sidebar-bottom">

                    <div className="sidebar-user">
                        <div className="user-avatar">
                            {initial}
                        </div>

                        <div className="sidebar-user-info">
                            <strong>{user.name || 'Administrator'}</strong>
                            <span>Administrator</span>
                        </div>
                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        <LogOut size={17} />
                        <span>Keluar</span>
                    </button>

                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="admin-main">

                {/* MOBILE TOGGLE */}
                <div className="mobile-menu-bar">
                    <button
                        className="sidebar-toggle"
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        aria-label={sidebarOpen ? 'Tutup menu' : 'Buka menu'}
                    >
                        {sidebarOpen ? (
                            <X size={21} />
                        ) : (
                            <Menu size={21} />
                        )}
                    </button>

                    <span>SideMapan Admin</span>
                </div>

                {/* HALAMAN */}
                <section className="admin-content">
                    <Outlet />
                </section>

            </main>
        </div>
    );
}

export default AdminLayout;
