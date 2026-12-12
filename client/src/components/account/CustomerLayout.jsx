import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, MapPin, Truck, Heart, LogOut } from 'lucide-react';
import { useUIStore } from '../../stores/uiStore';

const CUSTOMER_NAV = [
  { label: 'Dashboard', to: '/account', icon: LayoutDashboard, exact: true },
  { label: 'My Orders', to: '/account/orders', icon: Package },
  { label: 'Trackings', to: '/account/trackings', icon: Truck },
  { label: 'Saved Addresses', to: '/account/addresses', icon: MapPin },
  { label: 'Wishlist', to: '/wishlist', icon: Heart },
];

export default function CustomerLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const addToast = useUIStore((s) => s.addToast);

  const token = localStorage.getItem('kalakruti-customer-token');
  const rawUser = localStorage.getItem('kalakruti-customer-user');
  const user = rawUser ? JSON.parse(rawUser) : { name: 'Kalakruti Member', email: '' };

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    localStorage.removeItem('kalakruti-customer-token');
    localStorage.removeItem('kalakruti-customer-user');
    addToast('Signed out of your Kalakruti account.');
    navigate('/login', { replace: true });
  };

  return (
    <div className="max-w-[1440px] mx-auto px-5 md:px-12 py-10 md:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Customer Sidebar */}
        <aside className="lg:col-span-3 space-y-6">
          <div className="p-6 border border-[#C5A46D]/35 bg-[#FFFBF4] space-y-1">
            <p className="font-ui text-[10px] uppercase tracking-[0.2em] text-[#C5A46D]">
              CUSTOMER PANEL
            </p>
            <h2 className="font-luxury text-2xl text-[#241A17]">{user.name}</h2>
            {user.email && (
              <p className="text-xs text-[#241A17]/65 truncate">{user.email}</p>
            )}
          </div>

          <nav className="border border-[#C5A46D]/35 bg-[#FFFBF4] divide-y divide-[#EDE3D5]">
            {CUSTOMER_NAV.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === item.to
                : pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-3 px-5 py-3.5 text-xs font-ui uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? 'bg-[#641C34] text-[#FFFBF4]'
                      : 'text-[#241A17] hover:bg-[#EDE3D5]/50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-5 py-3.5 text-xs font-ui uppercase tracking-[0.14em] text-[#641C34] hover:bg-[#641C34]/5 transition-colors text-left"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </nav>
        </aside>

        {/* Customer Content */}
        <div className="lg:col-span-9">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
