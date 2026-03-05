import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import { FiHeart } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import api from '../utils/api';

export default function Wishlist() {
    const { wishlist } = useCart();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchWishlistItems = async () => {
            if (wishlist.length === 0) {
                setProducts([]);
                setLoading(false);
                return;
            }
            try {
                // Fetch full product details for each ID in wishlist
                const { data } = await api.get('/products', { params: { ids: wishlist.join(',') } });
                setProducts(data.products || []);
                setLoading(false);
            } catch (err) {
                setLoading(false);
            }
        };
        fetchWishlistItems();
    }, [wishlist]);

    if (loading) return <div className="container section">Loading your favorites...</div>;

    if (products.length === 0) {
        return (
            <div className="container section" style={{ textAlign: 'center' }}>
                <FiHeart size={60} color="var(--border)" fill="none" />
                <h2 style={{ fontFamily: 'var(--font-serif)', marginTop: 20 }}>Your wishlist is empty</h2>
                <p style={{ color: 'var(--gray)', marginBottom: 30 }}>Save items you love to find them easily later!</p>
                <Link to="/products" className="btn btn-primary">Browse Collection</Link>
            </div>
        );
    }

    return (
        <div className="container section">
            <div className="section-title" style={{ textAlign: 'left' }}>
                <h1>My Wishlist</h1>
                <p>Your curated collection of timeless jewelry.</p>
            </div>
            <div className="product-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 30, marginTop: 40 }}>
                {products.map((p, i) => (
                    <ProductCard key={p._id} product={p} index={i} />
                ))}
            </div>
        </div>
    );
}
