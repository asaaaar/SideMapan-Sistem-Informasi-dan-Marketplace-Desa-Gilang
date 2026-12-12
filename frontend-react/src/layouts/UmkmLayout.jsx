import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    Store,
    Package,
    ShoppingBag,
    ChartNoAxesCombined,
    Menu,
    X,
    LogOut,
    ChevronRight,
    UserRound,
} from "lucide-react";

import "./UmkmLayout.css";

const menus = [
    {
        name: "Dashboard",
        path: "/umkm/dashboard",
        icon: LayoutDashboard,
    },
    {
        name: "Profil Toko",
        path: "/umkm/profil",
        icon: Store,
    },
    {
        name: "Produk",
        path: "/umkm/produk",
        icon: Package,
    },
    {
        name: "Pesanan",
        path: "/umkm/pesanan",
        icon: ShoppingBag,
    },
    {
        name: "Laporan Penjualan",
        path: "/umkm/laporan",
        icon: ChartNoAxesCombined,
    },
];

function UmkmLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        const konfirmasi = window.confirm(
            "Apakah kamu yakin ingin keluar dari akun?"
        );

        if (!konfirmasi) return;

        localStorage.removeItem("token");
        navigate("/login");
    };

    return (
        <div className="umkm-layout">

            {/* MOBILE MENU BUTTON */}
            <button
                className="umkm-mobile-menu-toggle"
                onClick={() => setSidebarOpen(true)}
                aria-label="Buka menu"
                type="button"
            >
                <Menu size={22} />
            </button>

            {/* SIDEBAR OVERLAY */}
            {sidebarOpen && (
                <div
                    className="umkm-sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* SIDEBAR */}
            <aside
                className={`umkm-sidebar ${
                    sidebarOpen ? "umkm-sidebar-open" : ""
                }`}
            >

                {/* BRAND */}
<div className="umkm-sidebar-brand">
    <div className="umkm-brand-icon">
        <img
            src="/images/logo-1.png"
            alt="Logo SideMapan"
            className="umkm-sidebar-logo"
        />
    </div>

    <div className="umkm-brand-text">
        
        
    </div>

    <button
        className="umkm-sidebar-close"
        onClick={() => setSidebarOpen(false)}
        aria-label="Tutup menu"
        type="button"
    >
        <X size={21} />
    </button>
</div>

                {/* MENU */}
                <div className="umkm-sidebar-content">
                    <p className="umkm-menu-label">MENU UTAMA</p>

                    <nav className="umkm-navigation">
                        {menus.map((menu) => {
                            const Icon = menu.icon;

                            return (
                                <NavLink
                                    key={menu.path}
                                    to={menu.path}
                                    end
                                    onClick={() => setSidebarOpen(false)}
                                    className={({ isActive }) =>
                                        `umkm-nav-link ${
                                            isActive ? "active" : ""
                                        }`
                                    }
                                >
                                    <Icon size={19} strokeWidth={2} />

                                    <span>{menu.name}</span>

                                    {location.pathname === menu.path && (
                                        <ChevronRight
                                            size={17}
                                            className="umkm-nav-arrow"
                                        />
                                    )}
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>

                {/* SIDEBAR BOTTOM */}
                <div className="umkm-sidebar-bottom">

                    {/* PROFILE */}
                    <div className="umkm-sidebar-profile">
                        <div className="umkm-profile-avatar">
                            <UserRound size={20} />
                        </div>

                        <div className="umkm-profile-info">
                            <strong>Pelaku UMKM</strong>
                            <span>Pengelola Toko</span>
                        </div>
                    </div>

                    {/* LOGOUT */}
                    <button
                        className="umkm-logout-button"
                        onClick={handleLogout}
                        type="button"
                    >
                        <LogOut size={18} />
                        <span>Keluar</span>
                    </button>

                </div>
            </aside>

            {/* MAIN AREA */}
            <main className="umkm-main">

                {/* PAGE CONTENT */}
                <section className="umkm-content">
                    <Outlet />
                </section>

                {/* FOOTER */}
                <footer className="umkm-footer">
                    <p>
                        © {new Date().getFullYear()} SideMapan.
                        Mendukung UMKM Desa Gilang.
                    </p>
                </footer>

            </main>
        </div>
    );
}

export default UmkmLayout;
