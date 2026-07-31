'use client';

import { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as THREE from 'three';
import { useSceneStore } from '@/lib/sceneStore';

gsap.registerPlugin(ScrollTrigger);

// 5 camera waypoints — one per scroll chapter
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
  const { camera, gl } = useThree();
  const { setActiveSection, setScrollProgress } = useSceneStore();
  
  const currentPos   = useRef(new THREE.Vector3(...CAMERA_PATH[0].pos));
  const currentTarget = useRef(new THREE.Vector3(...CAMERA_PATH[0].target));
  const targetPos    = useRef(new THREE.Vector3(...CAMERA_PATH[0].pos));
  const targetTarget = useRef(new THREE.Vector3(...CAMERA_PATH[0].target));
  const progressRef  = useRef(0);

  useEffect(() => {
    // Reduced-motion check
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const scrollContainer = document.getElementById('scroll-container');
    if (!scrollContainer) return;

    // Create a ScrollTrigger for each chapter
    CAMERA_PATH.forEach((waypoint, i) => {
      const start = i === 0 ? 'top top' : `${(i / CAMERA_PATH.length) * 100}% top`;
      const end   = i === CAMERA_PATH.length - 1 ? 'bottom bottom' : `${((i + 1) / CAMERA_PATH.length) * 100}% top`;

      ScrollTrigger.create({
        scroller: scrollContainer,
        trigger: scrollContainer,
        start,
        end,
        onEnter: () => {
          setActiveSection(waypoint.section as never);
          targetPos.current.set(...waypoint.pos);
          targetTarget.current.set(...waypoint.target);
        },
        onEnterBack: () => {
          setActiveSection(waypoint.section as never);
          targetPos.current.set(...waypoint.pos);
          targetTarget.current.set(...waypoint.target);
        },
      });
    });

    // Global scroll progress
    ScrollTrigger.create({
      scroller: scrollContainer,
      trigger: scrollContainer,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        progressRef.current = self.progress;
        setScrollProgress(self.progress);
      },
    });

    return () => ScrollTrigger.killAll();
  }, [setActiveSection, setScrollProgress]);

  useFrame((_, delta) => {
    const lerpFactor = 1 - Math.pow(0.04, delta);

    currentPos.current.lerp(targetPos.current, lerpFactor);
    currentTarget.current.lerp(targetTarget.current, lerpFactor);

    camera.position.copy(currentPos.current);
    camera.lookAt(currentTarget.current);
  });

  return null;
}
