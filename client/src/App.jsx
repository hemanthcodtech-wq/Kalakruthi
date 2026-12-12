import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Lenis from 'lenis';

import SplashScreen from './components/animations/SplashScreen';
import CustomCursor from './components/animations/CustomCursor';
import AnnouncementBar from './components/layout/AnnouncementBar';
import Header from './components/layout/Header';
import MobileMenu from './components/layout/MobileMenu';
import Footer from './components/layout/Footer';
import MobileBottomNav from './components/layout/MobileBottomNav';
import CartDrawer from './components/cart/CartDrawer';
import SearchOverlay from './components/search/SearchOverlay';
import QuickViewModal from './components/products/QuickViewModal';
import ToastContainer from './components/common/ToastContainer';

import Home from './pages/Home';
import Shop from './pages/Shop';
import Collections from './pages/Collections';
import ProductDetails from './pages/ProductDetails';
import Wishlist from './pages/Wishlist';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import { Login, Register } from './pages/AuthPages';
import CustomerLayout from './components/account/CustomerLayout';
import { Account, MyOrders, SavedAddresses, TrackOrder } from './pages/AccountPages';
import { About, SizeGuide, Wholesale, Contact, FAQ } from './pages/InfoPages';
import {
  ShippingPolicy,
  RefundPolicy,
  CancellationPolicy,
  PrivacyPolicy,
  TermsOfService,
  NotFound,
} from './pages/PolicyPages';

import AdminLayout from './components/admin/AdminLayout';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminOrders from './pages/admin/AdminOrders';
import AdminCategories from './pages/admin/AdminCategories';
import AdminProducts from './pages/admin/AdminProducts';
import AdminRevenue from './pages/admin/AdminRevenue';
import AdminBanners from './pages/admin/AdminBanners';
import AdminSale from './pages/admin/AdminSale';
import AdminCoupons from './pages/admin/AdminCoupons';

const queryClient = new QueryClient();

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);
  return null;
}

function AppShell() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
    });
    window.__lenis = lenis;
    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);

  if (isAdmin) {
    return (
      <>
        <ScrollToTop />
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="sale" element={<AdminSale />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="revenue" element={<AdminRevenue />} />
            <Route path="banners" element={<AdminBanners />} />
          </Route>
        </Routes>
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF4] text-[#241A17]">
      <ScrollToTop />
      <SplashScreen />
      <CustomCursor />
      <div className="fixed top-0 left-0 right-0 z-40">
        <AnnouncementBar />
        <Header />
      </div>

      <main className="flex-1 pt-[100px] md:pt-[116px]">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/collections" element={<Collections />} />
          <Route path="/collections/:slug" element={<Shop />} />
          <Route path="/new-arrivals" element={<Shop forcedCollection="new-arrivals" />} />
          <Route path="/best-sellers" element={<Shop forcedCollection="best-sellers" />} />
          <Route path="/sale" element={<Shop forcedCollection="sale" />} />
          <Route path="/search" element={<Shop />} />
          <Route path="/products/:slug" element={<ProductDetails />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/account" element={<CustomerLayout />}>
            <Route index element={<Account />} />
            <Route path="orders" element={<MyOrders />} />
            <Route path="orders/:id" element={<MyOrders />} />
            <Route path="trackings" element={<TrackOrder />} />
            <Route path="addresses" element={<SavedAddresses />} />
          </Route>
          <Route path="/track-order" element={<TrackOrder />} />
          <Route path="/about" element={<About />} />
          <Route path="/size-guide" element={<SizeGuide />} />
          <Route path="/faqs" element={<FAQ />} />
          <Route path="/wholesale" element={<Wholesale />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/shipping-policy" element={<ShippingPolicy />} />
          <Route path="/refund-policy" element={<RefundPolicy />} />
          <Route path="/cancellation-policy" element={<CancellationPolicy />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
      <MobileBottomNav />
      <MobileMenu />
      <CartDrawer />
      <SearchOverlay />
      <QuickViewModal />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </QueryClientProvider>
    </HelmetProvider>
  );
}
