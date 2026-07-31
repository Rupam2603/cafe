'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '@/lib/sceneStore';

// Dust motes floating in light shafts — Brownian motion
export function AmbientParticles() {
  const { performanceTier } = useSceneStore();
  const count = performanceTier === 'high' ? 200 : performanceTier === 'medium' ? 80 : 0;

  if (count === 0) return null;

  return <DustMotes count={count} />;
}

function DustMotes({ count }: { count: number }) {
  const meshRef = useRef<THREE.Points>(null);

  const { positions, velocities } = useMemo(() => {
    const positions  = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 9;
      positions[i * 3 + 1] = Math.random() * 3.8 + 0.2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 9;

      velocities[i * 3]     = (Math.random() - 0.5) * 0.006;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.003 + 0.001;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.006;
    }

    return { positions, velocities };
  }, [count]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions.slice(), 3));
    return geo;
  }, [positions]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const pos = meshRef.current.geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < count; i++) {
      pos[i * 3]     += velocities[i * 3]     + (Math.random() - 0.5) * 0.001;
      pos[i * 3 + 1] += velocities[i * 3 + 1];
      pos[i * 3 + 2] += velocities[i * 3 + 2] + (Math.random() - 0.5) * 0.001;

      // Boundary wrap
      if (pos[i * 3] > 4.5)      pos[i * 3]     = -4.5;
      if (pos[i * 3] < -4.5)     pos[i * 3]     =  4.5;
      if (pos[i * 3 + 1] > 4.0)  pos[i * 3 + 1] =  0.2;
      if (pos[i * 3 + 1] < 0.1)  pos[i * 3 + 1] =  0.2;
      if (pos[i * 3 + 2] > 4.5)  pos[i * 3 + 2] = -4.5;
      if (pos[i * 3 + 2] < -4.5) pos[i * 3 + 2] =  4.5;
    }

    meshRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={meshRef} geometry={geometry}>
      <pointsMaterial
        color="#FFE8B0"
        size={0.018}
        sizeAttenuation
        transparent
        opacity={0.45}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
