import { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export function HeroScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    setPrefersReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (isMobile || !canvasRef.current) return;

    let animationId: number;
    let destroyed = false;

    const initThree = async () => {
      const THREE = await import('three');
      
      if (destroyed || !canvasRef.current) return;

      const canvas = canvasRef.current;
      const renderer = new THREE.WebGLRenderer({ 
        canvas, 
        antialias: true, 
        alpha: true,
      });

      // Check WebGL2
      const gl = canvas.getContext('webgl2');
      if (!gl) {
        canvas.style.display = 'none';
        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(canvas.clientWidth, canvas.clientHeight);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.2;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
      camera.position.set(0, 0, 4);

      // TorusKnot geometry
      const geometry = new THREE.TorusKnotGeometry(1, 0.35, 128, 32);
      const material = new THREE.MeshPhysicalMaterial({
        roughness: 0.15,
        metalness: 0.85,
        color: new THREE.Color('#C9837A'),
        iridescence: 0.8,
        iridescenceIOR: 1.5,
        clearcoat: 0.3,
        clearcoatRoughness: 0.2,
      });
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      // Lights
      const ambientLight = new THREE.AmbientLight('#fff5e6', 0.4);
      scene.add(ambientLight);

      const dirLight = new THREE.DirectionalLight('#b3d4ff', 0.8);
      dirLight.position.set(2, 3, 5);
      scene.add(dirLight);

      const pointLight = new THREE.PointLight('#C9837A', 1.2);
      pointLight.position.set(3, 2, 2);
      scene.add(pointLight);

      // Render one static frame for reduced motion
      if (prefersReducedMotion) {
        mesh.rotation.x = 0.3;
        mesh.rotation.y = 0.5;
        renderer.render(scene, camera);
        return;
      }

      // Animation loop
      let lastTime = performance.now();
      const animate = () => {
        if (destroyed) return;
        animationId = requestAnimationFrame(animate);
        
        const now = performance.now();
        const delta = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        mesh.rotation.x += 0.003 * delta * 60;
        mesh.rotation.y += 0.005 * delta * 60;

        renderer.render(scene, camera);
      };
      animate();

      // Resize observer
      const resizeObserver = new ResizeObserver(() => {
        if (!canvasRef.current || destroyed) return;
        const width = canvasRef.current.clientWidth;
        const height = canvasRef.current.clientHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
      });
      resizeObserver.observe(canvas);

      return () => {
        resizeObserver.disconnect();
        renderer.dispose();
        geometry.dispose();
        material.dispose();
      };
    };

    initThree();

    return () => {
      destroyed = true;
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [isMobile, prefersReducedMotion]);

  // Mobile fallback: gradient
  if (isMobile) {
    return (
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-accent/10" />
    );
  }

  return (
    <motion.canvas
      ref={canvasRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 0.6 }}
      transition={{ duration: 1.5 }}
      className="absolute inset-0 w-full h-full"
      style={{ pointerEvents: 'none' }}
    />
  );
}
