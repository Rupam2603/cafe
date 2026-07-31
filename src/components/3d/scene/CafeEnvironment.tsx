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
    // Warm coffee-house ambient color
    scene.fog = new THREE.FogExp2(0x1a0d08, 0.035);
    scene.background = new THREE.Color(0x0a0603);
    return () => { scene.fog = null; };
  }, [scene]);

  // Morning: warm golden, Evening: amber/rose
  const sunPosition: [number, number, number] = timeOfDay === 'morning'
    ? [30, 18, 10]
    : timeOfDay === 'afternoon' ? [0, 40, -10] : [-20, 8, 15];

  const sunColor = timeOfDay === 'morning'
    ? '#FFD59E' : timeOfDay === 'afternoon' ? '#FFFFFF' : '#FF9050';

  return (
    <>
      {/* Ambient light — warm cafe glow */}
      <ambientLight intensity={0.18} color="#3D2010" />

      {/* Key directional light (simulates window sun) */}
      <directionalLight
        position={sunPosition}
        intensity={timeOfDay === 'evening' ? 0.6 : 1.0}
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

      {/* Fill light from opposite side */}
      <directionalLight
        position={[-sunPosition[0] * 0.5, sunPosition[1] * 0.3, -sunPosition[2]]}
        intensity={0.25}
        color="#C8A87C"
      />

      {/* Warm point lights — simulate pendant lamps */}
      <pointLight position={[0, 2.8, -2]}    intensity={12} color="#F5C842" distance={6} decay={2} castShadow />
      <pointLight position={[-2.2, 2.8, -1]} intensity={10} color="#F0B830" distance={5} decay={2} />
      <pointLight position={[2.2, 2.8, -1]}  intensity={10} color="#F0B830" distance={5} decay={2} />
      <pointLight position={[0, 2.8, -4]}    intensity={9}  color="#E8A820" distance={5} decay={2} />

      {/* Espresso machine area — warm spot */}
      <spotLight
        position={[-1.2, 3.0, -3.2]}
        target-position={[-1.2, 0.9, -4.2]}
        intensity={25}
        angle={0.4}
        penumbra={0.6}
        color="#FFE8C0"
        castShadow
        distance={6}
        decay={2}
      />

      {/* Counter display cool accent */}
      <spotLight
        position={[1.4, 2.6, -3.2]}
        target-position={[1.4, 0.8, -4.2]}
        intensity={18}
        angle={0.45}
        penumbra={0.7}
        color="#C8E8FF"
        distance={5}
        decay={2}
      />

      {/* Neon sign glow (from front window) */}
      <rectAreaLight
        position={[0, 2.5, 4.5]}
        rotation={[0, Math.PI, 0]}
        width={3}
        height={1.2}
        intensity={performanceTier === 'low' ? 0 : 4}
        color="#FF8C42"
      />

      {/* Ground hemisphere */}
      <hemisphereLight
        args={['#8B5E3C', '#1A0A04', 0.3]}
      />
    </>
  );
}
