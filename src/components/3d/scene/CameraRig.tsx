'use client';

import { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '@/lib/sceneStore';

// 5 camera waypoints — one per scroll chapter.
// As the user scrolls through the chapters (entry → table), the camera
// eases between these positions/targets. FOV changes add a subtle "focus"
// effect as you move between wide interior shots and tight close-ups.
const CAMERA_PATH: Array<{
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
  section: string;
}> = [
  { pos: [0, 1.7, 7.5],   target: [0, 1.2, 0],    fov: 62, section: 'entry'  }, // Entry hero
  { pos: [0, 2.4, 3.5],   target: [0, 1.0, -2],   fov: 70, section: 'space'  }, // Wide interior
  { pos: [-1.2, 1.55, -2.4], target: [-1.2, 1.1, -4], fov: 48, section: 'craft' }, // Espresso closeup
  { pos: [2.2, 1.8, 0.6], target: [0.5, 1.4, -1.2], fov: 55, section: 'menu'  }, // Floating menu
  { pos: [0, 1.65, 0.8],  target: [0, 0.9, -2],   fov: 60, section: 'table' }, // Table hotspot
];

export function CameraRig() {
  const { camera } = useThree();
  const { setActiveSection, setScrollProgress } = useSceneStore();

  // Current (smoothed) camera state
  const currentPos     = useRef(new THREE.Vector3(...CAMERA_PATH[0].pos));
  const currentTarget  = useRef(new THREE.Vector3(...CAMERA_PATH[0].target));
  const currentFov     = useRef(CAMERA_PATH[0].fov);

  // Where we want to be (driven by scroll)
  const targetPos      = useRef(new THREE.Vector3(...CAMERA_PATH[0].pos));
  const targetTarget   = useRef(new THREE.Vector3(...CAMERA_PATH[0].target));
  const targetFov      = useRef(CAMERA_PATH[0].fov);
  const progressRef    = useRef(0);

  useEffect(() => {
    // Respect prefers-reduced-motion — no scroll-driven camera
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const scrollContainer = document.getElementById('scroll-container');
    if (!scrollContainer) return;

    // NOTE: we intentionally don't use GSAP ScrollTrigger here. The scroll
    // container is both the scroller AND the only "trigger", and ScrollTrigger
    // computes a degenerate 0-length range when trigger === scroller, so its
    // onUpdate never fires. A plain scroll listener is simpler and reliable.
    let ticking = false;

    const onScroll = () => {
      // rAF-throttle so we don't spam the store every pixel
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;

        const max = scrollContainer.scrollHeight - scrollContainer.clientHeight;
        const progress = max > 0 ? Math.min(1, Math.max(0, scrollContainer.scrollTop / max)) : 0;

        progressRef.current = progress;
        setScrollProgress(progress);

        // Which chapter are we in? progress * 5 → index 0..4
        const idx = Math.min(
          CAMERA_PATH.length - 1,
          Math.floor(progress * CAMERA_PATH.length)
        );
        const waypoint = CAMERA_PATH[idx];

        targetPos.current.set(...waypoint.pos);
        targetTarget.current.set(...waypoint.target);
        targetFov.current = waypoint.fov;
        setActiveSection(waypoint.section as never);
      });
    };

    scrollContainer.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // set the initial chapter at page load

    return () => {
      scrollContainer.removeEventListener('scroll', onScroll);
    };
  }, [setActiveSection, setScrollProgress]);

  // Smoothly chase the target each frame (frame-rate independent lerp)
  useFrame((_, delta) => {
    const lerpFactor = 1 - Math.pow(0.04, delta);

    currentPos.current.lerp(targetPos.current, lerpFactor);
    currentTarget.current.lerp(targetTarget.current, lerpFactor);
    currentFov.current += (targetFov.current - currentFov.current) * lerpFactor;

    camera.position.copy(currentPos.current);
    camera.lookAt(currentTarget.current);

    // FOV only exists on PerspectiveCamera — the canvas always uses one here
    const perspective = camera as THREE.PerspectiveCamera;
    if (perspective.fov !== undefined) {
      perspective.fov = currentFov.current;
      perspective.updateProjectionMatrix();
    }
  });

  return null;
}
