import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import api from '../utils/api';
import { FiFilter, FiX, FiChevronDown, FiSearch } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const SUBCATEGORIES = [
    { value: '', label: 'All Jewellery' },
    { value: 'gold_coins', label: 'Gold Coins' },
    { value: 'gold_bar', label: 'Gold Bar' },
    { value: 'marriage', label: 'Marriage Jewellery' },
    { value: 'daily_wear', label: 'Daily Wear' },
    { value: 'necklace', label: 'Necklaces' },
    { value: 'bangle', label: 'Bangles' },
    { value: 'earring', label: 'Earrings' },
    { value: 'ring', label: 'Rings' },
    { value: 'anklet', label: 'Anklets' },
    { value: 'chain', label: 'Chains' },
    { value: 'bracelet', label: 'Bracelets' },
    { value: 'pendant', label: 'Pendants' },
];
const PURITIES = ['', '24K', '22K', '18K', '14K'];
const SORT_OPTIONS = [
    { value: '', label: 'Latest First' },
    { value: 'price_asc', label: 'Price: Low to High' },
    { value: 'price_desc', label: 'Price: High to Low' },
    { value: 'popular', label: 'Most Popular' },
    { value: 'rating', label: 'Highest Rated' },
];

export default function ProductList() {
    const [params, setParams] = useSearchParams();
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({ total: 0, pages: 1, page: 1 });
    const [showFilters, setShowFilters] = useState(false);

    // Filters from URL
    const search = params.get('search') || '';
    const sub = params.get('sub') || '';
    const purity = params.get('purity') || '';
    const sort = params.get('sort') || '';
    const page = Number(params.get('page')) || 1;
    const featured = params.get('featured') === 'true';
    const newArrival = params.get('newArrival') === 'true';
    const bestSeller = params.get('bestSeller') === 'true';

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const query = new URLSearchParams();
                if (search) query.set('search', search);
                if (sub) query.set('subcategory', sub);
                if (purity) query.set('purity', purity);
                if (sort) query.set('sort', sort);
                if (featured) query.set('featured', 'true');
                if (newArrival) query.set('newArrival', 'true');
                if (bestSeller) query.set('bestSeller', 'true');
                query.set('page', page);
                query.set('limit', '12');

                const { data } = await api.get(`/products?${query.toString()}`);
                setProducts(data.products || []);
                setPagination(data.pagination || { total: 0, pages: 1, page: 1 });
            } catch { } finally { setLoading(false); }
        };
        fetchProducts();
    }, [search, sub, purity, sort, page, featured, newArrival, bestSeller]);

    const updateParam = (key, val) => {
        const p = new URLSearchParams(params);
        if (val) p.set(key, val); else p.delete(key);
        p.delete('page');
        setParams(p);
    };

    const clearAllFilters = () => setParams({});

    const hasActiveFilters = search || sub || purity || sort || featured || newArrival;

    const pageTitle = search ? `Search: "${search}"` : sub ? SUBCATEGORIES.find(s => s.value === sub)?.label || 'Products' : featured ? 'Featured Collection' : newArrival ? 'New Arrivals' : 'All Jewellery';

    return (
        <div style={{ background: 'var(--cream-dark)', minHeight: '100vh' }}>
            <div className="container" style={{ padding: '32px 24px' }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 16 }}>
                    <div>
                        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--charcoal)' }}>{pageTitle}</h1>
                        {!loading && (
                            <p style={{ color: 'var(--gray)', fontSize: '0.85rem', marginTop: 4 }}>
                                {pagination.total} product{pagination.total !== 1 ? 's' : ''} found
                            </p>
                        )}
                    </div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <button className="btn btn-outline btn-sm" onClick={() => setShowFilters(v => !v)}>
                            <FiFilter size={14} /> Filters
                        </button>
                        <select
                            className="form-input form-select"
                            style={{ padding: '8px 36px 8px 14px', fontSize: '0.82rem', width: 'auto' }}
                            value={sort}
                            onChange={e => updateParam('sort', e.target.value)}
                        >
                            {SORT_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                    </div>
                </div>

                {/* Active Filters */}
                {hasActiveFilters && (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
                        {search && <FilterTag label={`Search: "${search}"`} onRemove={() => updateParam('search', '')} />}
                        {sub && <FilterTag label={SUBCATEGORIES.find(s => s.value === sub)?.label} onRemove={() => updateParam('sub', '')} />}
                        {purity && <FilterTag label={purity} onRemove={() => updateParam('purity', '')} />}
                        {featured && <FilterTag label="Featured" onRemove={() => updateParam('featured', '')} />}
                        {newArrival && <FilterTag label="New Arrivals" onRemove={() => updateParam('newArrival', '')} />}
                        <button onClick={clearAllFilters} style={{ fontSize: '0.75rem', color: 'var(--error)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
                            Clear All
                        </button>
                    </div>
                )}

                {/* Filter Panel */}
                <AnimatePresence>
                    {showFilters && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                            style={{ overflow: 'hidden', marginBottom: 24 }}
                        >
                            <div style={{ background: '#fff', borderRadius: 'var(--radius-md)', padding: 24, border: '1px solid var(--border)' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 20 }}>
                                    {/* Category */}
                                    <div>
                                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray)', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10 }}>Jewellery Type</div>
                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                                            {SUBCATEGORIES.map(s => (
                                                <button
                                                    key={s.value}
                                                    onClick={() => updateParam('sub', s.value)}
                                                    style={{
                                                        padding: '4px 12px', borderRadius: 20, fontSize: '0.78rem', cursor: 'pointer',
                                                        background: sub === s.value ? 'var(--burnt-orange)' : 'var(--cream)',
                                                        color: sub === s.value ? '#fff' : 'var(--charcoal)',
                                                        border: sub === s.value ? '1.5px solid var(--burnt-orange)' : '1.5px solid var(--border)',
                                                        transition: 'all 0.2s'
                                                    }}
                                                >
                                                    {s.label || 'All'}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Purity */}
                                    <div>
                                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray)', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10 }}>Gold Purity</div>
                                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                            {PURITIES.map(p => (
                                                <button
                                                    key={p}
                                                    onClick={() => updateParam('purity', p)}
                                                    style={{
                                                        padding: '4px 16px', borderRadius: 20, fontSize: '0.8rem', cursor: 'pointer', fontWeight: 600,
                                                        background: purity === p ? 'linear-gradient(135deg, var(--gold), #B8960C)' : 'var(--cream)',
                                                        color: purity === p ? '#fff' : 'var(--charcoal)',
                                                        border: purity === p ? '1.5px solid var(--gold)' : '1.5px solid var(--border)',
                                                    }}
                                                >
                                                    {p || 'All'}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Special */}
                                    <div>
                                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--gray)', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 10 }}>Collections</div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                            {[
                                                { key: 'featured', label: '⭐ Featured' },
                                                { key: 'newArrival', label: '🆕 New Arrivals' },
                                                { key: 'bestSeller', label: '🏆 Best Sellers' },
                                            ].map(opt => (
                                                <label key={opt.key} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.85rem' }}>
                                                    <input
                                                        type="checkbox"
                                                        checked={params.get(opt.key) === 'true'}
                                                        onChange={e => updateParam(opt.key, e.target.checked ? 'true' : '')}
                                                        style={{ accentColor: 'var(--burnt-orange)' }}
                                                    />
                                                    {opt.label}
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Products Grid */}
                {loading ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
                        {[...Array(12)].map((_, i) => (
                            <div key={i} style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', background: '#fff' }}>
                                <div className="skeleton" style={{ aspectRatio: 1 }} />
                                <div style={{ padding: 16 }}>
                                    <div className="skeleton" style={{ height: 16, marginBottom: 8 }} />
                                    <div className="skeleton" style={{ height: 12, width: '60%' }} />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : products.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '80px 0' }}>
                        <div style={{ fontSize: '4rem', marginBottom: 16 }}>🔍</div>
                        <h3 style={{ fontFamily: 'var(--font-serif)', color: 'var(--gray)' }}>No products found</h3>
                        <p style={{ color: 'var(--gray)', marginTop: 8 }}>Try adjusting your filters or search terms.</p>
                        <button onClick={clearAllFilters} className="btn btn-primary" style={{ marginTop: 20 }}>
                            Clear Filters
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
                        {products.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
                    </div>
                )}

                {/* Pagination */}
                {pagination.pages > 1 && (
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 40 }}>
                        <button
                            className="btn btn-outline btn-sm"
                            disabled={page <= 1}
                            onClick={() => updateParam('page', String(page - 1))}
                        >
                            Previous
                        </button>
                        {[...Array(pagination.pages)].map((_, i) => (
                            <button
                                key={i + 1}
                                onClick={() => updateParam('page', String(i + 1))}
                                style={{
                                    width: 36, height: 36, borderRadius: 'var(--radius-sm)',
                                    border: page === i + 1 ? 'none' : '1.5px solid var(--border)',
                                    background: page === i + 1 ? 'var(--burnt-orange)' : '#fff',
                                    color: page === i + 1 ? '#fff' : 'var(--charcoal)',
                                    cursor: 'pointer', fontWeight: page === i + 1 ? 700 : 400
                                }}
                            >
                                {i + 1}
                            </button>
                        ))}
                        <button
                            className="btn btn-outline btn-sm"
                            disabled={page >= pagination.pages}
                            onClick={() => updateParam('page', String(page + 1))}
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

function FilterTag({ label, onRemove }) {
    return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 12px', background: 'var(--cream-dark)', border: '1px solid var(--border)', borderRadius: 20, fontSize: '0.78rem' }}>
            {label}
            <button onClick={onRemove} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', padding: 0, color: 'var(--gray)' }}>
                <FiX size={12} />
            </button>
        </span>
    );
}
