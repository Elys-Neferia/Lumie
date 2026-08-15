import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useTheme } from '../context/ThemeContext';

export default function BackgroundScene() {
  const { theme } = useTheme();
  const canvasRef = useRef(null);
  const darkBgRef = useRef(null);
  const lightBgRef = useRef(null);
  const matRef = useRef(null);

  // Đổi màu hạt WebGL 
  useEffect(() => {
    if (matRef.current) {
      matRef.current.color.setHex(theme === 'dark' ? 0xc7d2fe : 0xffffff);
    }
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 12;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Tạo 350 hạt sao / bụi ánh sáng trôi nhẹ trong không gian 3D
    const count = 350;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const speeds = [];

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 32;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 16;
      speeds.push(0.006 + Math.random() * 0.012);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.11,
      color: theme === 'dark' ? 0xc7d2fe : 0xffffff,
      transparent: true,
      opacity: 0.78,
    });
    matRef.current = mat;

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    let mouseX = 0;
    let mouseY = 0;

    const handleMouseMove = (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;

      const transform = `translate(${-mouseX * 14}px, ${-mouseY * 14}px) scale(1.05)`;
      if (darkBgRef.current) darkBgRef.current.style.transform = transform;
      if (lightBgRef.current) lightBgRef.current.style.transform = transform;
    };

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);

    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const arr = geo.attributes.position.array;
      for (let i = 0; i < count; i++) {
        arr[i * 3 + 1] += speeds[i];
        if (arr[i * 3 + 1] > 11) arr[i * 3 + 1] = -11;
      }
      geo.attributes.position.needsUpdate = true;

      camera.position.x += (mouseX * 0.7 - camera.position.x) * 0.03;
      camera.position.y += (-mouseY * 0.5 - window.scrollY * 0.002 - camera.position.y) * 0.03;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      <div
        ref={darkBgRef}
        className={`fixed -inset-6 bg-cover bg-center transition-opacity duration-700 ${
          theme === 'dark' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          backgroundImage:
            "url('/backgrounds/dark-bg.jpg'), linear-gradient(180deg, #1b2a6b 0%, #3b3b8c 65%, #8472b5 100%)",
          transform: 'scale(1.05)',
        }}
      />

      <div
        ref={lightBgRef}
        className={`fixed -inset-6 bg-cover bg-center transition-opacity duration-700 ${
          theme === 'light' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          backgroundImage:
            "url('/backgrounds/light-bg.jpg'), linear-gradient(180deg, #5ea9ef 0%, #b7defc 55%, #e6eefc 100%)",
          transform: 'scale(1.05)',
        }}
      />

      {/* Lớp phủ nhẹ cân bằng độ tương phản */}
      <div
        className={`absolute inset-0 transition-colors duration-500 ${
          theme === 'dark' ? 'bg-[#080d22]/25' : 'bg-sky-100/10'
        }`}
      />

      {/* WebGL Hạt sáng 3D */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}