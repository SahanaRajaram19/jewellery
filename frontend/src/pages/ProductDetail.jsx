import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiHeart, FiShoppingCart, FiShare2, FiShield, FiRefreshCw, FiAward, FiInfo, FiRotateCcw } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useGoldRate } from '../context/GoldRateContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

import Jewelry3DViewer from '../components/Jewelry3DViewer';

export default function ProductDetail() {
    const { id } = useParams();
    const { addToCart, toggleWishlist, isInWishlist } = useCart();
    const { goldRates, calculatePrice } = useGoldRate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeImg, setActiveImg] = useState(0);
    const [activeTab, setActiveTab] = useState('details'); // 'details' | '3d' | 'reviews'
    const [zoomPos, setZoomPos] = useState({ x: 0, y: 0, show: false });

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const { data } = await api.get(`/products/${id}`);
                setProduct(data.product);
                setLoading(false);
            } catch (err) {
                toast.error('Product not found');
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    if (loading) return <div className="container section">Loading jewelry details...</div>;
    if (!product) return <div className="container section">Jewelry not found</div>;

    const priceInfo = calculatePrice(
        product.weight.value,
        product.purity,
        product.makingCharges,
        product.makingChargesType,
        product.gstPercent
    );

    const handleMouseMove = (e) => {
        const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
        const x = ((e.pageX - left - window.scrollX) / width) * 100;
        const y = ((e.pageY - top - window.scrollY) / height) * 100;
        setZoomPos({ x, y, show: true });
    };

    return (
        <div className="product-detail">
            <div className="container">
                <div className="grid-2">

                    {/* Left: Gallery & Zoom */}
                    <div className="product-gallery">
                        <AnimatePresence mode="wait">
                            {activeTab === '3d' ? (
                                <motion.div key="3d" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                    <Jewelry3DViewer modelUrl={product.model3D} />
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="img"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="main-image-wrapper"
                                    onMouseMove={handleMouseMove}
                                    onMouseLeave={() => setZoomPos({ ...zoomPos, show: false })}
                                    style={{ cursor: 'zoom-in' }}
                                >
                                    <img src={product.images[activeImg]?.url} alt={product.name} />

                                    {/* Zoom Lens */}
                                    {zoomPos.show && (
                                        <div style={{
                                            position: 'absolute',
                                            top: 0, right: -420, width: 400, height: 400,
                                            backgroundImage: `url(${product.images[activeImg]?.url})`,
                                            backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
                                            backgroundRepeat: 'no-repeat',
                                            backgroundSize: '200%',
                                            zIndex: 10, borderRadius: 12, boxShadow: 'var(--shadow-lg)',
                                            border: '4px solid #fff'
                                        }} />
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="thumbnail-row">
                            {product.images.map((img, i) => (
                                <div key={i} className={`thumbnail ${activeImg === i ? 'active' : ''}`} onClick={() => { setActiveImg(i); setActiveTab('details'); }}>
                                    <img src={img.url} alt="" />
                                </div>
                            ))}
                            {product.model3D && (
                                <div className={`thumbnail ${activeTab === '3d' ? 'active' : ''}`} onClick={() => setActiveTab('3d')}>
                                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--gold-pale)' }}>
                                        <FiRotateCcw size={24} color="var(--gold)" />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right: Info */}
                    <div className="product-detail-info">
                        <div className="product-breadcrumb">
                            <Link to="/">Home</Link> / <Link to="/products">Jewelry</Link> / {product.name}
                        </div>
                        <h1 className="product-title">{product.name}</h1>
                        <div className="product-sku">SKU: {product.sku}</div>

                        <div className="price-box">
                            <div className="price-main">₹{Math.round(priceInfo.total).toLocaleString('en-IN')}</div>
                            <div className="price-breakdown">
                                Includes GST ({product.gstPercent}%) & Making Charges
                                <FiInfo style={{ marginLeft: 4, cursor: 'pointer' }} title="Price calculated based on current gold rate" />
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: 12, margin: '24px 0' }}>
                            <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={() => addToCart(product)}>
                                <FiShoppingCart /> Add to Cart
                            </button>
                            <button
                                className={`btn btn-outline btn-lg ${isInWishlist(product._id) ? 'active' : ''}`}
                                onClick={() => toggleWishlist(product._id)}
                            >
                                <FiHeart fill={isInWishlist(product._id) ? 'var(--burnt-orange)' : 'none'} />
                            </button>
                            <Link to="/try-on" className="btn btn-gold btn-lg">
                                🪞 Try it On
                            </Link>
                        </div>

                        <table className="spec-table">
                            <tbody>
                                <tr><td>Purity</td><td>{product.purity} Gold</td></tr>
                                <tr><td>Weight</td><td>{product.weight.value} Grams</td></tr>
                                <tr><td>Category</td><td>{product.subcategory.split('_').join(' ').toUpperCase()}</td></tr>
                                <tr><td>Availability</td><td style={{ color: 'var(--success)' }}>In Stock - Ready to Ship</td></tr>
                            </tbody>
                        </table>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 32 }}>
                            <div style={{ display: 'flex', gap: 12, alignItems: 'center', fontSize: '0.85rem' }}>
                                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--gold-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold)' }}><FiShield /></div>
                                <span>Certified BIS Hallmarked</span>
                            </div>
                            <div style={{ display: 'flex', gap: 12, alignItems: 'center', fontSize: '0.85rem' }}>
                                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--gold-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold)' }}><FiRefreshCw /></div>
                                <span>7 Days Easy Return</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
