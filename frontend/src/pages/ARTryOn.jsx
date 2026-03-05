import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiCamera, FiRefreshCw, FiArrowLeft, FiDownload, FiCheckCircle } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const SAMPLE_JEWELRY = [
    { id: 1, name: 'Bridal Necklace', type: 'necklace', img: '💍', file: 'neck1.png' },
    { id: 2, name: 'Temple Jhumkas', type: 'earring', img: '✦', file: 'ear1.png' },
    { id: 3, name: 'Gold Bangle', type: 'bangle', img: '🔮', file: 'bang1.png' },
    { id: 4, name: 'Traditional Haram', type: 'necklace', img: '✨', file: 'neck2.png' },
];

export default function ARTryOn() {
    const [stream, setStream] = useState(null);
    const [activeJewel, setActiveJewel] = useState(SAMPLE_JEWELRY[0]);
    const [isScanning, setIsScanning] = useState(false);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    const startCamera = async () => {
        try {
            const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
            setStream(s);
            if (videoRef.current) videoRef.current.srcObject = s;
            setIsScanning(true);
            setTimeout(() => setIsScanning(false), 3000); // Simulate "scanning face"
        } catch (err) {
            alert('Camera access denied or not available.');
        }
    };

    useEffect(() => {
        startCamera();
        return () => {
            if (stream) stream.getTracks().forEach(track => track.stop());
        };
    }, []);

    return (
        <div className="section" style={{ background: '#000', minHeight: '100vh', color: '#fff' }}>
            <div className="container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                    <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#fff' }}>
                        <FiArrowLeft /> Back to Shop
                    </Link>
                    <h2 style={{ fontFamily: 'var(--font-display)', color: 'var(--gold)' }}>Virtual Try-On</h2>
                    <div style={{ width: 100 }}></div>
                </div>

                <div className="ar-canvas-area">
                    <video ref={videoRef} autoPlay playsInline muted />

                    {/* Scanning Overlay */}
                    {isScanning && (
                        <motion.div
                            style={{ position: 'absolute', inset: 0, border: '2px solid var(--gold)', borderRadius: 12 }}
                            animate={{ opacity: [0, 1, 0] }}
                            transition={{ repeat: Infinity, duration: 1 }}
                        >
                            <div style={{ position: 'absolute', top: '20%', left: '20%', right: '20%', height: '2px', background: 'var(--gold)', boxShadow: '0 0 20px var(--gold)' }} />
                            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: 'var(--gold)', textAlign: 'center' }}>
                                <FiRefreshCw className="spinner" size={40} />
                                <p style={{ marginTop: 12, fontSize: '0.8rem', letterSpacing: 2 }}>SCANNING FACE...</p>
                            </div>
                        </motion.div>
                    )}

                    {/* Jewelry Overlay (Conceptual placement) */}
                    {!isScanning && activeJewel && (
                        <motion.div
                            className="ar-overlay-jewel"
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            style={{ top: activeJewel.type === 'necklace' ? '60%' : '40%', fontSize: '5rem' }}
                        >
                            {activeJewel.img}
                        </motion.div>
                    )}

                    <div style={{ position: 'absolute', bottom: 20, left: 20, right: 20, display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.5)' }}>© Shri Sanmuga Jewellers AR</span>
                        <div style={{ display: 'flex', gap: 12 }}>
                            <button className="btn btn-icon" style={{ background: 'rgba(255,255,255,0.2)' }}><FiDownload /></button>
                            <button className="btn btn-primary" onClick={() => window.location.reload()}><FiRefreshCw /> Recalibrate</button>
                        </div>
                    </div>
                </div>

                <div className="ar-controls">
                    {SAMPLE_JEWELRY.map(j => (
                        <div
                            key={j.id}
                            className={`ar-jewel-pick ${activeJewel.id === j.id ? 'active' : ''}`}
                            onClick={() => setActiveJewel(j)}
                        >
                            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', background: '#222' }}>
                                {j.img}
                            </div>
                            <p style={{ fontSize: '0.6rem', textAlign: 'center', marginTop: 4, color: '#888' }}>{j.name}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
