import { lazy, Suspense, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigationType } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { FloatingCalculatorButton } from './components/FloatingCalculatorButton';
import { Home } from './pages/Home';
import { Blog } from "./pages/Blog";
import { BlogPost } from "./pages/BlogPost";
import { hasPendingBlogScrollPosition } from "./utils/blogScrollRestoration";
import { Services } from './pages/Services';
import { About } from './pages/About';
import { Projects } from './pages/Projects';
import { Contact } from './pages/Contact';
import { Shop } from './pages/Shop';
import { PrivacyPolicy } from './pages/PrivacyPolicy';
const SolarCalculator = lazy(() => import('./pages/SolarCalculator').then(({ SolarCalculator: page }) => ({ default: page })));
import { CartProvider } from './context/CartContext';

// Inner component so we can use useLocation inside Router context
function AppShell() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const previousPathname = useRef(pathname);
  const isReturningToShop = pathname === '/shop'
    && navigationType === 'POP'
    && /^\/shop\/[^/]+$/.test(previousPathname.current);
  const isReturningToBlog = pathname === '/blog'
    && /^\/blog\/[^/]+$/.test(previousPathname.current)
    && hasPendingBlogScrollPosition();

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    if (!isReturningToShop && !isReturningToBlog) {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }
    previousPathname.current = pathname;
  }, [pathname, isReturningToShop, isReturningToBlog]);

  return (
    <div className="flex flex-col min-h-screen overflow-x-hidden">
      <Navbar />
      <div className="flex-grow">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/blog" element={<Blog restoreScroll={isReturningToBlog} />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/shop" element={<Shop restoreScroll={isReturningToShop} />} />
          <Route path="/shop/:slug" element={<Shop restoreScroll={false} />} />
          <Route
            path="/solar-calculator"
            element={
              <Suspense fallback={<div className="min-h-[60vh] bg-slate-50" aria-label="Loading solar calculator" />}>
                <SolarCalculator />
              </Suspense>
            }
          />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        </Routes>
      </div>
      <FloatingCalculatorButton />
      <WhatsAppButton />
      <Footer />
    </div>
  );
}

export function App() {
  return (
    <Router>
      <CartProvider>
        <AppShell />
      </CartProvider>
    </Router>
  );
}