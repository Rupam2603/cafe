'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { steamVertexShader, steamFragmentShader } from '../shaders';

// GPU particle steam plume above the espresso machine steam wand
interface SteamPlumeProps {
  position?: [number, number, number];
  count?: number;
  intensity?: number;
}

export function SteamPlume({ position = [0, 0, 0], count = 60, intensity = 1.0 }: SteamPlumeProps) {
  const meshRef = useRef<THREE.Points>(null);

  const [geometry, uniforms] = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const offsets   = new Float32Array(count);
    const speeds    = new Float32Array(count);
    const sizes     = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 0.04;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.04;
      offsets[i] = Math.random();
      speeds[i]  = 0.5 + Math.random() * 0.5;
      sizes[i]   = 40 + Math.random() * 60;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aOffset',  new THREE.BufferAttribute(offsets, 1));
    geo.setAttribute('aSpeed',   new THREE.BufferAttribute(speeds, 1));
    geo.setAttribute('aSize',    new THREE.BufferAttribute(sizes, 1));

    const uniforms = {
      uTime:     { value: 0 },
      uProgress: { value: intensity },
    };

    return [geo, uniforms];
  }, [count, intensity]);

  useFrame(({ clock }) => {
    if (meshRef.current) {
      (meshRef.current.material as THREE.ShaderMaterial).uniforms.uTime.value = clock.elapsedTime;
    }
  });

  return (
    <points ref={meshRef} position={position} geometry={geometry}>
      <shaderMaterial
        vertexShader={steamVertexShader}
        fragmentShader={steamFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
