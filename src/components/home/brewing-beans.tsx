'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface BeanData {
  speed: number;
  phase: number;
}

/**
 * Lightweight Three.js hero background — floating "coffee bean" spheres with
 * gentle drift + mouse parallax. Ported from the provided design's animation
 * to the site's installed three.js. Respects prefers-reduced-motion and
 * degrades gracefully (empty container) when WebGL is unavailable.
 */
export function BrewingBeans() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let renderer: THREE.WebGLRenderer | null = null;
    let animationId = 0;
    let cancelled = false;
    const cleanupFns: Array<() => void> = [];

    try {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
      camera.position.z = 5;

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.appendChild(renderer.domElement);

      // Warm espresso-toned lighting
      const ambient = new THREE.AmbientLight(0xffffff, 0.6);
      scene.add(ambient);
      const point = new THREE.PointLight(0x4b3621, 2);
      point.position.set(5, 5, 5);
      scene.add(point);

      // Floating beans
      const group = new THREE.Group();
      const geometry = new THREE.SphereGeometry(0.15, 16, 16);
      const material = new THREE.MeshPhongMaterial({
        color: 0x4b3621,
        transparent: true,
        opacity: 0.8,
        shininess: 100,
      });

      for (let i = 0; i < 40; i++) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(
          (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 8
        );
        mesh.userData.speed = Math.random() * 0.01 + 0.005;
        mesh.userData.phase = Math.random() * Math.PI * 2;
        group.add(mesh);
      }
      scene.add(group);

      // Mouse parallax
      let mouseX = 0;
      let mouseY = 0;
      const onMouseMove = (event: MouseEvent) => {
        mouseX = event.clientX / window.innerWidth - 0.5;
        mouseY = event.clientY / window.innerHeight - 0.5;
      };
      window.addEventListener('mousemove', onMouseMove);
      cleanupFns.push(() => window.removeEventListener('mousemove', onMouseMove));

      const onResize = () => {
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer?.setSize(w, h);
      };
      window.addEventListener('resize', onResize);
      cleanupFns.push(() => window.removeEventListener('resize', onResize));

      const animate = () => {
        if (cancelled) return;
        animationId = requestAnimationFrame(animate);

        group.rotation.y += 0.001;
        const t = Date.now() * 0.001;
        group.children.forEach((mesh) => {
          const data = mesh.userData as BeanData;
          if (!prefersReducedMotion) {
            mesh.position.y += Math.sin(t + data.phase) * data.speed;
            mesh.rotation.x += 0.01;
          }
        });
        // Parallax follows the cursor
        group.position.x += (mouseX * 1.5 - group.position.x) * 0.05;
        group.position.y += (-mouseY * 1.5 - group.position.y) * 0.05;

        renderer?.render(scene, camera);
      };
      animate();

      cleanupFns.push(() => {
        cancelAnimationFrame(animationId);
        renderer?.dispose();
        renderer?.domElement.parentNode?.removeChild(renderer.domElement);
      });
    } catch {
      // WebGL unavailable — container stays empty so the gradient fallback shows.
    }

    return () => {
      cancelled = true;
      cleanupFns.forEach((fn) => fn());
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}
