import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';
import { FiTrash2, FiMinus, FiPlus, FiArrowRight, FiShoppingCart } from 'react-icons/fi';

export default function Cart() {
    const { cart, cartTotal, updateQty, removeFromCart } = useCart();

    if (cart.length === 0) {
        return (
            <div className="container section" style={{ textAlign: 'center' }}>
                <FiShoppingCart size={60} color="var(--border)" />
                <h2 style={{ fontFamily: 'var(--font-serif)', marginTop: 20 }}>Your cart is empty</h2>
                <p style={{ color: 'var(--gray)', marginBottom: 30 }}>Add some sparkle to your life!</p>
                <Link to="/products" className="btn btn-primary">Start Shopping</Link>
            </div>
        );
    }

    return (
        <div className="container section">
            <h1 style={{ fontFamily: 'var(--font-display)', marginBottom: 30 }}>Your Shopping Cart</h1>
            <div className="grid-2" style={{ gridTemplateColumns: '1.5fr 1fr' }}>

                {/* Cart Items */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {cart.map(item => (
                        <div key={item._id} className="card" style={{ display: 'flex', padding: 16, gap: 16 }}>
                            <img src={item.images[0]?.url} alt="" style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 8 }} />
                            <div style={{ flex: 1 }}>
                                <h3 style={{ fontSize: '1.1rem' }}>{item.name}</h3>
                                <p style={{ fontSize: '0.8rem', color: 'var(--gray)' }}>{item.purity} Gold · {item.weight.value}g</p>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--border)', borderRadius: 20 }}>
                                        <button onClick={() => updateQty(item._id, item.quantity - 1)} style={{ padding: '4px 10px', background: 'none' }}><FiMinus size={12} /></button>
                                        <span style={{ padding: '0 10px', fontWeight: 600 }}>{item.quantity}</span>
                                        <button onClick={() => updateQty(item._id, item.quantity + 1)} style={{ padding: '4px 10px', background: 'none' }}><FiPlus size={12} /></button>
                                    </div>
                                    <button onClick={() => removeFromCart(item._id)} style={{ color: 'var(--error)', fontSize: '0.8rem', background: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <FiTrash2 /> Remove
                                    </button>
                                </div>
                            </div>
                            <div style={{ fontWeight: 700, color: 'var(--burnt-orange)' }}>
                                ₹{(item.basePrice * item.quantity).toLocaleString('en-IN')}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Summary */}
                <div className="card" style={{ padding: 24, height: 'fit-content' }}>
                    <h3 style={{ borderBottom: '1px solid var(--border)', paddingBottom: 12, marginBottom: 20 }}>Order Summary</h3>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                        <span>Subtotal</span>
                        <span>₹{cartTotal.toLocaleString('en-IN')}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                        <span>Making Charges</span>
                        <span style={{ color: 'var(--success)' }}>FREE</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                        <span>GST (3%)</span>
                        <span>Included</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '2px dashed var(--border)', paddingTop: 16, marginTop: 16, fontSize: '1.2rem', fontWeight: 700 }}>
                        <span>Grand Total</span>
                        <span style={{ color: 'var(--burnt-orange)' }}>₹{cartTotal.toLocaleString('en-IN')}</span>
                    </div>
                    <button className="btn btn-primary" style={{ width: '100%', marginTop: 24, justifyContent: 'center' }}>
                        Proceed to Checkout <FiArrowRight />
                    </button>
                    <p style={{ textAlign: 'center', fontSize: '0.7rem', color: 'var(--gray)', marginTop: 16 }}>
                        Payment security guaranteed. BIS Hallmark certified jewelry.
                    </p>
                </div>

            </div>
        </div>
    );
}
