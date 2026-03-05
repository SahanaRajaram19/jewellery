import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import ProductList from './pages/ProductList';
import ProductDetail from './pages/ProductDetail';
import Login from './pages/Login';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import GoldScheme from './pages/GoldScheme';
import ARTryOn from './pages/ARTryOn';
import AdminDashboard from './admin/Dashboard';
import { Toaster } from 'react-hot-toast';

// Layout wrapper for Public Pages
const MainLayout = ({ children }) => {
    const location = useLocation();
    const isTryOn = location.pathname === '/try-on';

    return (
        <div className="app-shell">
            {!isTryOn && <Navbar />}
            <div className="main-content">
                {children}
            </div>
            {!isTryOn && <Footer />}
        </div>
    );
};

export default function App() {
    const { pathname } = useLocation();

    // Scroll to top on route change
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    return (
        <>
            <Toaster position="top-center" reverseOrder={false} />

            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<MainLayout><Home /></MainLayout>} />
                <Route path="/products" element={<MainLayout><ProductList /></MainLayout>} />
                <Route path="/products/:id" element={<MainLayout><ProductDetail /></MainLayout>} />
                <Route path="/login" element={<Login />} /> {/* Login has own layout */}
                <Route path="/cart" element={<MainLayout><Cart /></MainLayout>} />
                <Route path="/wishlist" element={<MainLayout><Wishlist /></MainLayout>} />
                <Route path="/gold-scheme" element={<MainLayout><GoldScheme /></MainLayout>} />
                <Route path="/try-on" element={<ARTryOn />} /> {/* Fullscreen AR */}

                {/* Admin Routes */}
                <Route path="/admin" element={<AdminDashboard />} />
            </Routes>
        </>
    );
}
