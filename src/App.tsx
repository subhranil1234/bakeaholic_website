import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ToastBanner } from './components/common/ToastBanner';
import { PublicLayout } from './components/layout/PublicLayout';
import { HomePage } from './pages/public/HomePage';
import { ExperiencePage } from './pages/public/ExperiencePage';
import { CatalogPage } from './pages/public/CatalogPage';
import { ProductDetailPage } from './pages/public/ProductDetailPage';
import { CustomiseCakePage } from './pages/public/CustomiseCakePage';
import { BakeWallPage } from './pages/public/BakeWallPage';
import { VisitPage } from './pages/public/VisitPage';
import { ReviewsPage } from './pages/public/ReviewsPage';

// Lazy-load administrative routes so public bundle stays lightweight
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminLayout = lazy(() =>
  import('./components/admin/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminProductsPage = lazy(() =>
  import('./pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminCategoriesPage = lazy(() =>
  import('./pages/admin/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage }))
);
const AdminCustomisationPage = lazy(() =>
  import('./pages/admin/AdminCustomisationPage').then((m) => ({ default: m.AdminCustomisationPage }))
);
const AdminOrdersPage = lazy(() =>
  import('./pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage }))
);
const AdminCustomersPage = lazy(() =>
  import('./pages/admin/AdminCustomersPage').then((m) => ({ default: m.AdminCustomersPage }))
);
const AdminAccessoriesPage = lazy(() =>
  import('./pages/admin/AdminAccessoriesPage').then((m) => ({ default: m.AdminAccessoriesPage }))
);
const AdminCafePage = lazy(() =>
  import('./pages/admin/AdminCafePage').then((m) => ({ default: m.AdminCafePage }))
);
const AdminBakeWallPage = lazy(() =>
  import('./pages/admin/AdminBakeWallPage').then((m) => ({ default: m.AdminBakeWallPage }))
);
const AdminContentPage = lazy(() =>
  import('./pages/admin/AdminContentPage').then((m) => ({ default: m.AdminContentPage }))
);
const AdminOffersPage = lazy(() =>
  import('./pages/admin/AdminOffersPage').then((m) => ({ default: m.AdminOffersPage }))
);
const AdminMediaPage = lazy(() =>
  import('./pages/admin/AdminMediaPage').then((m) => ({ default: m.AdminMediaPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);

function AdminFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FFF7F9] text-sm font-semibold text-[#8C1556]">
      Loading Bakeaholic Admin Workspace...
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={<AdminFallback />}>
          <Routes>
            {/* Customer-Facing Website */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/experience" element={<ExperiencePage />} />
              <Route path="/catalog" element={<CatalogPage />} />
              <Route path="/catalog/product/:id" element={<ProductDetailPage />} />
              <Route path="/catalog/customise" element={<CustomiseCakePage />} />
              <Route path="/bake-wall" element={<BakeWallPage />} />
              <Route path="/visit" element={<VisitPage />} />
              <Route path="/reviews" element={<ReviewsPage />} />
            </Route>

            {/* Integrated Administrative Panel */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="categories" element={<AdminCategoriesPage />} />
              <Route path="customisation" element={<AdminCustomisationPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="customers" element={<AdminCustomersPage />} />
              <Route path="accessories" element={<AdminAccessoriesPage />} />
              <Route path="cafe" element={<AdminCafePage />} />
              <Route path="bake-wall" element={<AdminBakeWallPage />} />
              <Route path="content" element={<AdminContentPage />} />
              <Route path="offers" element={<AdminOffersPage />} />
              <Route path="media" element={<AdminMediaPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        <ToastBanner />
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
