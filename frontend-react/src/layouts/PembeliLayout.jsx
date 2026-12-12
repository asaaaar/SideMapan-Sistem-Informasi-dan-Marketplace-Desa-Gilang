import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Store,
    ShoppingCart,
    ClipboardList,
    MessageSquare,
    UserRound,
    Menu,
    X,
    LogOut,
    ChevronRight,
    Leaf
} from 'lucide-react';
import './PembeliLayout.css';

const PembeliLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const location = useLocation();
    const navigate = useNavigate();

    const menus = [
        {
            name: 'Dashboard',
            path: '/pembeli/dashboard',
            icon: LayoutDashboard,
        },
        {
            name: 'Marketplace',
            path: '/pembeli/marketplace',
            icon: Store,
        },
        {
            name: 'Keranjang Belanja',
            path: '/pembeli/cart',
            icon: ShoppingCart,
        },
        {
            name: 'Pesanan Saya',
            path: '/pembeli/pesanan',
            icon: ClipboardList,
        },
        {
            name: 'Aspirasi',
            path: '/pembeli/aspirasi',
            icon: MessageSquare,
        },
        {
            name: 'Profil Saya',
            path: '/pembeli/profil',
            icon: UserRound,
        },
    ];

    const currentMenu = menus.find((menu) =>
        location.pathname === menu.path ||
        location.pathname.startsWith(`${menu.path}/`)
    );

    const pageTitle = currentMenu?.name || 'Dashboard';

    const handleLogout = async () => {
        const confirmLogout = window.confirm(
            'Apakah kamu yakin ingin keluar dari akun?'
        );

        if (!confirmLogout) return;

        try {
            const token = localStorage.getItem('token');

            await fetch(`${import.meta.env.VITE_API_URL}/logout`, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`,
                },
            });
        } catch (error) {
            console.error('Logout:', error);
        } finally {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            navigate('/login');
        }
    };

    return (
        <div className="pembeli-layout">

            {/* OVERLAY MOBILE */}
            {sidebarOpen && (
                <div
                    className="pembeli-sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* SIDEBAR */}
            <aside
                className={`pembeli-sidebar ${sidebarOpen ? 'show' : ''}`}
            >

                    {/* BRAND */}
<div className="pembeli-sidebar-brand">
    <div className="pembeli-brand-icon">
        <img
            src="/images/logo-1.png"
            alt="Logo SideMapan"
            className="pembeli-sidebar-logo"
        />
    </div>

    <div className="pembeli-brand-text">
    </div>

    <button
        type="button"
        className="pembeli-close-sidebar"
        onClick={() => setSidebarOpen(false)}
        aria-label="Tutup sidebar"
    >
        <X size={20} />
    </button>
</div>
                {/* MENU */}
                <div className="pembeli-menu-wrapper">
                    <span className="pembeli-menu-label">
                        MENU UTAMA
                    </span>

                    <nav className="pembeli-sidebar-menu">
                        {menus.map((menu) => {
                            const Icon = menu.icon;

                            return (
                                <NavLink
                                    key={menu.path}
                                    to={menu.path}
                                    className={({ isActive }) =>
                                        `pembeli-menu-link ${
                                            isActive ? 'active' : ''
                                        }`
                                    }
                                    onClick={() => setSidebarOpen(false)}
                                >
                                    <span className="pembeli-menu-icon">
                                        <Icon size={19} />
                                    </span>

                                    <span>{menu.name}</span>

                                    {location.pathname === menu.path && (
                                        <ChevronRight
                                            size={16}
                                            className="pembeli-menu-arrow"
                                        />
                                    )}
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>

                {/* SIDEBAR BOTTOM */}
                <div className="pembeli-sidebar-bottom">

                    {/* PROFILE */}
                    <div className="pembeli-sidebar-profile">
                        <div className="pembeli-profile-avatar">
                            <UserRound size={20} />
                        </div>

                        <div className="pembeli-profile-info">
                            <strong>Pembeli</strong>
                            <span>Pengguna SideMapan</span>
                        </div>
                    </div>

                    {/* LOGOUT */}
                    <button
                        type="button"
                        className="pembeli-logout-button"
                        onClick={handleLogout}
                    >
                        <LogOut size={18} />
                        <span>Keluar</span>
                    </button>

                    <div className="pembeli-sidebar-footer">
                        © 2026 SideMapan
                    </div>
                </div>

            </aside>

            {/* MAIN AREA */}
            <div className="pembeli-main">

                

                {/* CONTENT */}
                <main className="pembeli-content">
                    <Outlet />
                </main>

            </div>

        </div>
    );
};

export default PembeliLayout;
