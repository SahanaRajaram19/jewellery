import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useGoldRate } from '../context/GoldRateContext';
import { FiHeart, FiShoppingCart, FiEye, FiRotateCcw } from 'react-icons/fi';
import { useState } from 'react';

const PLACEHOLDER = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"%3E%3Crect fill="%23FFF0DC" width="400" height="400"/%3E%3Ctext x="50%25" y="50%25" font-size="80" text-anchor="middle" dominant-baseline="middle"%3E💍%3C/text%3E%3C/svg%3E';

export default function ProductCard({ product, index = 0 }) {
    const { toggleWishlist, isInWishlist, addToCart } = useCart();
    const { calculatePrice } = useGoldRate();
    const [imgSrc, setImgSrc] = useState(product?.images?.[0]?.url || PLACEHOLDER);
    const [adding, setAdding] = useState(false);

    if (!product) return null;

    const inWishlist = isInWishlist(product._id);

    const priceInfo = calculatePrice(
        product.weight?.value || 0,
        product.purity || '22K',
        product.makingCharges || 0,
        product.makingChargesType || 'per_gram',
        product.gstPercent || 3
    );

    const displayPrice = product.basePrice || priceInfo.total;

    const handleAddToCart = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        setAdding(true);
        addToCart(product);
        setTimeout(() => setAdding(false), 1000);
    };

    const handleWishlist = (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(product._id);
    };

    return (
        <motion.div
            className="product-card"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: index * 0.05 }}
        >
            {/* Image */}
            <div className="img-wrapper">
                <img
                    src={imgSrc}
                    alt={product.name}
                    onError={() => setImgSrc(PLACEHOLDER)}
                    loading="lazy"
                />

                {/* Badges */}
                <div className="badges">
                    {product.isNewArrival && <span className="badge badge-new">New</span>}
                    {product.isBestSeller && <span className="badge badge-best">Best Seller</span>}
                    {product.discountPercent > 0 && <span className="badge badge-sale">{product.discountPercent}% Off</span>}
                </div>

                {/* Wishlist */}
                <button
                    className={`wishlist-btn ${inWishlist ? 'active' : ''}`}
                    onClick={handleWishlist}
                    aria-label="Add to wishlist"
                >
                    <FiHeart fill={inWishlist ? '#e74c3c' : 'none'} color={inWishlist ? '#e74c3c' : 'currentColor'} size={16} />
                </button>

                {/* Hover Actions */}
                <div className="product-actions">
                    <Link to={`/products/${product._id}`} className="btn btn-outline btn-sm" style={{ flex: 1, justifyContent: 'center', fontSize: '0.76rem' }}>
                        <FiEye size={13} /> View
                    </Link>
                    <Link to={`/products/${product._id}?tab=3d`} className="btn btn-ghost btn-sm" title="3D View">
                        <FiRotateCcw size={14} />
                    </Link>
                    <button
                        className={`btn btn-primary btn-sm ${adding ? 'btn-adding' : ''}`}
                        onClick={handleAddToCart}
                        style={{ flex: 1, justifyContent: 'center', fontSize: '0.76rem' }}
                        disabled={adding || product.stock?.status === 'out_of_stock'}
                    >
                        {adding ? <span className="spinner" style={{ width: 12, height: 12, borderWidth: 1 }} /> : <FiShoppingCart size={13} />}
                        {adding ? 'Added!' : 'Add'}
                    </button>
                </div>
            </div>

            {/* Info */}
            <Link to={`/products/${product._id}`}>
                <div className="product-info">
                    <div className="product-name" title={product.name}>{product.name}</div>
                    <div className="product-meta">
                        {product.purity} &nbsp;·&nbsp; {product.weight?.value}g
                        {product.category?.name && <>&nbsp;·&nbsp; {product.category.name}</>}
                    </div>

                    {/* Stars */}
                    {product.ratings?.count > 0 && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
                            <span className="stars">{'★'.repeat(Math.round(product.ratings.average))}</span>
                            <span style={{ fontSize: '0.72rem', color: 'var(--gray)' }}>({product.ratings.count})</span>
                        </div>
                    )}

                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                        <span className="product-price">
                            ₹{Math.round(displayPrice).toLocaleString('en-IN')}
                        </span>
                        {product.discountPercent > 0 && (
                            <span style={{ fontSize: '0.78rem', color: 'var(--gray)', textDecoration: 'line-through' }}>
                                ₹{Math.round(displayPrice / (1 - product.discountPercent / 100)).toLocaleString('en-IN')}
                            </span>
                        )}
                    </div>

                    {product.stock?.status === 'out_of_stock' && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--error)', marginTop: 4 }}>Out of Stock</div>
                    )}
                    {product.stock?.status === 'made_to_order' && (
                        <div style={{ fontSize: '0.72rem', color: 'var(--burnt-orange)', marginTop: 4 }}>Made to Order</div>
                    )}
                </div>
            </Link>
        </motion.div>
    );
}
