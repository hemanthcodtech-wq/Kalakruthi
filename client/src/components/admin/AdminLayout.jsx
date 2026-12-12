import { useEffect, useState } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  FolderTree,
  Package,
  BarChart3,
  Image as ImageIcon,
  Percent,
  Ticket,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import Swal from 'sweetalert2';
import logo from '../../assets/logo.png';
import { useAdminStore } from '../../stores/adminStore';

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Orders', to: '/admin/orders', icon: ShoppingBag },
  { label: 'Categories', to: '/admin/categories', icon: FolderTree },
  { label: 'Products', to: '/admin/products', icon: Package },
  { label: 'Sale & Offers', to: '/admin/sale', icon: Percent },
  { label: 'Coupons', to: '/admin/coupons', icon: Ticket },
  { label: 'Revenue Reports', to: '/admin/revenue', icon: BarChart3 },
  { label: 'Home Page Banners', to: '/admin/banners', icon: ImageIcon },
];

export default function AdminLayout() {
  const { isAuthenticated, adminUser, logout, fetchAllAdminData } = useAdminStore();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      fetchAllAdminData();
    }
  }, [isAuthenticated, fetchAllAdminData]);

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: 'Are you sure you want to logout?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Logout',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#493326',
      cancelButtonColor: '#81766B',
    });

    if (result.isConfirmed) {
      logout();
      navigate('/admin/login');
    }
  };

  const currentTitle =
    SIDEBAR_ITEMS.find((item) => pathname.startsWith(item.to))?.label || 'Admin Panel';

  return (
    <div className="min-h-screen flex bg-[#FAF8F5] text-[#211A16]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-[#241B17] text-[#FAF8F5] transition-all duration-300 shrink-0 ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#B8956A]/20">
          {!collapsed && (
            <Link to="/admin/dashboard" className="flex items-center gap-2.5">
              <img src={logo} alt="Kalakruti" className="h-8 w-auto object-contain" />
            </Link>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            aria-label="Toggle sidebar"
            className="p-1.5 rounded-md text-[#B8956A] hover:bg-[#493326]/50 ml-auto"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 py-5 px-3 space-y-1.5">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.to || pathname.startsWith(`${item.to}/`);
            return (
              <Link
                key={item.to}
                to={item.to}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-ui transition-colors ${
                  active
                    ? 'bg-[#493326] text-[#FAF8F5] border-l-2 border-[#B8956A]'
                    : 'text-[#FAF8F5]/75 hover:bg-[#493326]/40 hover:text-[#FAF8F5]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0 text-[#B8956A]" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#B8956A]/20">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-ui text-[#FAF8F5]/80 hover:bg-[#DC2626]/20 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0 text-[#B8956A]" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/50"
          />
          <aside className="relative z-10 w-64 bg-[#241B17] text-[#FAF8F5] flex flex-col">
            <div className="h-16 px-4 flex items-center justify-between border-b border-[#B8956A]/20">
              <img src={logo} alt="Kalakruti" className="h-8 w-auto object-contain" />
              <button onClick={() => setMobileOpen(false)} className="p-1.5 text-[#B8956A]">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 py-5 px-3 space-y-1.5">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-ui ${
                      active ? 'bg-[#493326] text-white' : 'text-[#FAF8F5]/75'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-[#B8956A]" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-3 border-t border-[#B8956A]/20">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-ui text-[#FAF8F5]/80"
              >
                <LogOut className="w-4 h-4 text-[#B8956A]" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E9E4DF] px-4 md:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-md border border-[#E9E4DF]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-luxury text-2xl md:text-3xl text-[#211A16]">
              {currentTitle}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-ui text-[#493326] hover:text-[#B8956A] border border-[#E9E4DF] px-3 py-1.5 rounded-lg"
            >
              View Store <ExternalLink className="w-3.5 h-3.5" />
            </Link>
            <div className="text-right">
              <p className="text-xs font-medium text-[#211A16]">{adminUser?.name || 'Admin'}</p>
              <p className="text-[10px] text-[#81766B]">{adminUser?.email}</p>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
