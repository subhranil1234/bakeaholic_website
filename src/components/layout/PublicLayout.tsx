import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useBakeryStore } from '../../stores/useBakeryStore';
import { buildWhatsAppUrl } from '../../utils/format';
import { MediaImage } from '../common/MediaImage';
import { OpeningAnimation } from '../animation/OpeningAnimation';
import { OrderingModal } from '../ordering/OrderingModal';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/experience', label: 'Experience' },
  { to: '/catalog', label: 'Catalog' },
  { to: '/bake-wall', label: 'Bake Wall' },
  { to: '/visit', label: 'Visit' },
  { to: '/reviews', label: 'Google Reviews' },
];

export function PublicLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const settings = useBakeryStore((s) => s.settings);
  const globalContent = useBakeryStore((s) => s.content.global);
  const adminSession = useBakeryStore((s) => s.adminSession);
  const logoutDemoAdmin = useBakeryStore((s) => s.logoutDemoAdmin);
  const showToast = useBakeryStore((s) => s.showToast);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.title = settings.seoTitle || 'Bakeaholic — The Art of Celebration';
  }, [settings.seoTitle]);

  const handleLogout = () => {
    logoutDemoAdmin();
    showToast('Signed out of Demo Admin.');
  };

  const quickWhatsAppUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.businessName}! I would like to enquire about a celebration cake.`
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF7F9] text-[#33201E]">
      <OpeningAnimation />

      {/* Discreet Admin Toolbar — ONLY shown when demo admin is authenticated */}
      {adminSession.isAuthenticated && (
        <div className="no-print border-b border-[#CC117B]/30 bg-[#33201E] px-4 py-2 text-xs text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#FFCA00]" aria-hidden="true" />
              <span className="font-semibold">
                Demo Admin Active ({adminSession.username})
              </span>
              <span className="hidden text-white/65 sm:inline">
                · Viewing live customer storefront
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#CC117B] px-3 py-1 font-semibold text-white transition hover:bg-[#8C1556]"
              >
                <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                Dashboard
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/25 px-3 py-1 font-semibold text-white/90 transition hover:bg-white/10"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Optional Announcement Strip */}
      {globalContent.showAnnouncement && globalContent.announcementBanner && (
        <div className="no-print bg-[#8C1556] px-4 py-1.5 text-center text-xs font-medium tracking-wide text-[#FFF7F9]">
          {globalContent.announcementBanner}
        </div>
      )}

      {/* Consistent Editorial Header */}
      <header className="no-print sticky top-0 z-40 border-b border-[#E8D8DF] bg-[#FFF7F9]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="group flex items-center gap-3 focus-visible:outline-none"
          >
            <MediaImage
              src={settings.logoUrl}
              alt={settings.businessName}
              loading="eager"
              className="h-11 w-11 rounded-full border border-[#E8D8DF] object-cover shadow-xs transition group-hover:scale-105"
            />
            <div>
              <span className="block font-editorial text-lg font-bold leading-none text-[#33201E] sm:text-xl">
                {settings.businessName}
              </span>
              <span className="mt-0.5 block font-hand text-sm font-semibold leading-none text-[#CC117B]">
                {settings.tagline}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation — Exactly 6 Primary Links */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative rounded-full px-4 py-2 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-[#F8DCE9] text-[#8C1556]'
                      : 'text-[#33201E]/80 hover:bg-[#F8DCE9]/50 hover:text-[#CC117B]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-[#CC117B]"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E8D8DF] bg-white text-[#33201E] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="no-print fixed inset-0 z-50 flex justify-end bg-[#33201E]/45 backdrop-blur-xs lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div className="flex h-full w-80 max-w-[85vw] flex-col justify-between border-l border-[#E8D8DF] bg-[#FFF7F9] p-6 shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-[#E8D8DF] pb-4">
                <span className="font-editorial text-lg font-bold text-[#8C1556]">
                  {settings.businessName}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-full p-2 text-[#33201E] hover:bg-[#F8DCE9]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-2" aria-label="Mobile navigation links">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `rounded-xl px-4 py-3 text-base font-semibold transition ${
                        isActive
                          ? 'bg-[#CC117B] text-white'
                          : 'text-[#33201E] hover:bg-[#F8DCE9]/70'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>
            <div className="border-t border-[#E8D8DF] pt-4 text-xs text-[#33201E]/70">
              <p className="font-semibold text-[#8C1556]">Need quick assistance?</p>
              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#287D4F] px-4 py-2.5 text-sm font-semibold text-white"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp Enquiry
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Page Body */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Consistent Editorial Footer */}
      <footer className="no-print border-t border-[#E8D8DF] bg-white text-[#33201E]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-3">
                <MediaImage
                  src={settings.logoUrl}
                  alt={settings.businessName}
                  className="h-12 w-12 rounded-full border border-[#E8D8DF] object-cover"
                />
                <div>
                  <h2 className="font-editorial text-xl font-bold text-[#33201E]">
                    {settings.businessName}
                  </h2>
                  <p className="font-hand text-base font-semibold text-[#CC117B]">
                    {settings.tagline}
                  </p>
                </div>
              </div>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#33201E]/75">
                {globalContent.footerTagline} {globalContent.footerNote}
              </p>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#8C1556]">
                Explore
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {NAV_ITEMS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-[#33201E]/80 transition hover:text-[#CC117B]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#8C1556]">
                Studio &amp; Enquiries
              </h3>
              <dl className="mt-4 space-y-2.5 text-sm text-[#33201E]/80">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#33201E]/55">
                    Address
                  </dt>
                  <dd>{settings.storeAddress}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#33201E]/55">
                    Hours
                  </dt>
                  <dd>{settings.openingHours}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#33201E]/55">
                    Phone / WhatsApp
                  </dt>
                  <dd>{settings.phone}</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#E8D8DF] pt-6 text-xs text-[#33201E]/65 sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} {settings.businessName} × Addaholic Café ·{' '}
              {globalContent.developedBy} · Frontend Demonstration
            </p>
            {/* Discreet Business Login button in public footer */}
            <Link
              to={adminSession.isAuthenticated ? '/admin' : '/admin/login'}
              className="rounded-full border border-[#E8D8DF] px-3.5 py-1.5 font-semibold text-[#8C1556] transition hover:border-[#CC117B] hover:bg-[#F8DCE9]/50"
            >
              {adminSession.isAuthenticated ? 'Open Admin Dashboard' : 'Business Login'}
            </Link>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Enquiry Button */}
      <a
        href={quickWhatsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Send a WhatsApp enquiry to Bakeaholic"
        className="no-print fixed right-5 bottom-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#287D4F] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:scale-105 hover:bg-[#20653F]"
      >
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        <span className="hidden sm:inline">Enquire on WhatsApp</span>
      </a>

      {/* Shared Multi-Step Ordering Modal */}
      <OrderingModal />
    </div>
  );
}
