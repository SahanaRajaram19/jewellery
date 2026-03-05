import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stage, useGLTF, PerspectiveCamera, Environment, ContactShadows } from '@react-three/drei';

function Model({ url }) {
    // If no URL is provided, we can't load anything.
    // In a real app, you'd have a default .glb file.
    const { scene } = useGLTF(url || 'https://vazxmixjsiawhamofees.supabase.co/storage/v1/object/public/models/dog/model.gltf');
    const ref = useRef();

    // Slow rotation for elegance
    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        if (ref.current) {
            ref.current.rotation.y = t * 0.15;
        }
    });

    return <primitive object={scene} ref={ref} scale={1.5} />;
}

export default function Jewelry3DViewer({ modelUrl }) {
    return (
        <div className="three-container" style={{ height: 500, background: 'radial-gradient(circle, #fff 0%, #f0f0f0 100%)', borderRadius: 16 }}>
            <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0, 4], fov: 45 }}>
                <Suspense fallback={null}>
                    <Stage environment="city" intensity={0.5} contactShadow={false}>
                        <Model url={modelUrl} />
                    </Stage>
                    <ContactShadows opacity={0.4} scale={10} blur={2} far={10} resolution={256} color="#000000" />
                </Suspense>
                <OrbitControls
                    enablePan={false}
                    enableZoom={true}
                    minPolarAngle={Math.PI / 4}
                    maxPolarAngle={Math.PI / 1.5}
                    autoRotate={false}
                />
                <Environment preset="luxury" />
            </Canvas>
            <div className="three-instructions">
                <span>Click and drag to rotate • Scroll to zoom</span>
            </div>
        </div>
    );
}
