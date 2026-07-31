'use client';

import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { Sky, Cloud, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { useSceneStore } from '@/lib/sceneStore';

export function CafeEnvironment() {
  const { scene, gl } = useThree();
  const { timeOfDay, performanceTier } = useSceneStore();

  useEffect(() => {
    // Bright airy café — warm ivory fog & background
    scene.fog = new THREE.FogExp2(0xece2ce, 0.02);
    scene.background = new THREE.Color(0xf6f0e2);
    return () => { scene.fog = null; };
  }, [scene]);

  // Morning: warm golden, Evening: amber/rose (kept but brighter overall)
  const sunPosition: [number, number, number] = timeOfDay === 'morning'
    ? [30, 18, 10]
    : timeOfDay === 'afternoon' ? [0, 40, -10] : [-20, 8, 15];

  const sunColor = timeOfDay === 'morning'
    ? '#FFE9C4' : timeOfDay === 'afternoon' ? '#FFF6E8' : '#FFC89A';

  return (
    <>
      {/* Ambient light — soft warm daylight */}
      <ambientLight intensity={0.75} color="#FFF3E0" />

      {/* Key directional light (simulates window sun) */}
      <directionalLight
        position={sunPosition}
        intensity={timeOfDay === 'evening' ? 1.1 : 1.6}
        color={sunColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={0.5}
        shadow-camera-far={50}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.001}
      />

      {/* Fill light from opposite side — warm champagne */}
      <directionalLight
        position={[-sunPosition[0] * 0.5, sunPosition[1] * 0.3, -sunPosition[2]]}
        intensity={0.55}
        color="#F3E3C0"
      />

      {/* Warm point lights — simulate pendant lamps (brighter for light theme) */}
      <pointLight position={[0, 2.8, -2]}    intensity={22} color="#FFE9B0" distance={7} decay={2} castShadow />
      <pointLight position={[-2.2, 2.8, -1]} intensity={18} color="#FFE2A0" distance={6} decay={2} />
      <pointLight position={[2.2, 2.8, -1]}  intensity={18} color="#FFE2A0" distance={6} decay={2} />
      <pointLight position={[0, 2.8, -4]}    intensity={16} color="#FFDE94" distance={6} decay={2} />

      {/* Espresso machine area — warm spot */}
      <spotLight
        position={[-1.2, 3.0, -3.2]}
        target-position={[-1.2, 0.9, -4.2]}
        intensity={40}
        angle={0.4}
        penumbra={0.6}
        color="#FFF3DC"
        castShadow
        distance={6}
        decay={2}
      />

      {/* Counter display warm accent (soft gold instead of cool blue) */}
      <spotLight
        position={[1.4, 2.6, -3.2]}
        target-position={[1.4, 0.8, -4.2]}
        intensity={28}
        angle={0.45}
        penumbra={0.7}
        color="#FFE7B8"
        distance={5}
        decay={2}
      />

      {/* Front window glow — soft champagne */}
      <rectAreaLight
        position={[0, 2.5, 4.5]}
        rotation={[0, Math.PI, 0]}
        width={3}
        height={1.2}
        intensity={performanceTier === 'low' ? 0 : 6}
        color="#FFE4B0"
      />

      {/* Ground hemisphere — warm daylight */}
      <hemisphereLight
        args={['#FFF6E6', '#E6D8BC', 0.75]}
      />
    </>
  );
}
