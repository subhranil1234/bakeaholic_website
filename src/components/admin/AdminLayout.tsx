import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Camera,
  Coffee,
  ExternalLink,
  FileText,
  FolderKanban,
  Gift,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Sliders,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Order Enquiries', icon: ShoppingBag },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderKanban },
  { to: '/admin/customisation', label: 'Customisation', icon: Sliders },
  { to: '/admin/accessories', label: 'Accessories', icon: Gift },
  { to: '/admin/cafe', label: 'Addaholic Café', icon: Coffee },
  { to: '/admin/bake-wall', label: 'Bake Wall', icon: Camera },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/offers', label: 'Offers', icon: Tag },
  { to: '/admin/content', label: 'Website Content', icon: FileText },
  { to: '/admin/media', label: 'Media Library', icon: ImageIcon },
  { to: '/admin/settings', label: 'Business Settings', icon: Settings },
];

export function AdminLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const adminSession = useBakeryStore((s) => s.adminSession);
  const logoutDemoAdmin = useBakeryStore((s) => s.logoutDemoAdmin);
  const settings = useBakeryStore((s) => s.settings);
  const showToast = useBakeryStore((s) => s.showToast);

  if (!adminSession.isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: pathname }} />;
  }

  const currentNav =
    ADMIN_NAV.find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to))) ??
    ADMIN_NAV[0];

  const handleLogout = () => {
    logoutDemoAdmin();
    showToast('Logged out of Demo Admin.');
    navigate('/admin/login');
  };

  const renderLinks = () => (
    <nav className="space-y-1 px-3 py-4" aria-label="Admin sidebar navigation">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? 'bg-[#CC117B] text-white shadow-xs'
                  : 'text-[#33201E]/75 hover:bg-[#FFF7F9] hover:text-[#8C1556]'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#F7F4F6] text-[#33201E]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 flex-col border-r border-[#E8D8DF] bg-white lg:flex">
        <div className="border-b border-[#E8D8DF] px-5 py-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#CC117B]">
            Admin Workspace (Demo)
          </p>
          <p className="mt-0.5 truncate text-base font-extrabold text-[#33201E]">
            {settings.businessName}
          </p>
        </div>
        <div className="flex-1 overflow-y-auto">{renderLinks()}</div>
        <div className="border-t border-[#E8D8DF] p-4 text-xs text-[#33201E]/65">
          Signed in as <strong>{adminSession.username}</strong>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex bg-[#33201E]/45 lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <aside className="flex h-full w-72 flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8D8DF] px-4 py-3.5">
              <span className="text-sm font-extrabold text-[#8C1556]">
                {settings.businessName} Admin
              </span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="rounded-lg p-1.5 hover:bg-[#FFF7F9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{renderLinks()}</div>
          </aside>
          <div className="flex-1" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#E8D8DF] bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
              className="rounded-lg border border-[#E8D8DF] p-2 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-extrabold text-[#33201E] sm:text-xl">
                {currentNav.label}
              </h1>
              <p className="hidden text-xs text-[#33201E]/60 sm:block">
                Changes save locally and update the live customer storefront immediately.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8D8DF] bg-[#FFF7F9] px-3.5 py-2 text-xs font-bold text-[#8C1556] transition hover:border-[#CC117B]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Website
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#33201E] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#C53030]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
