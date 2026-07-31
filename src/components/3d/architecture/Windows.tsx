'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Glass windows with transmission material (realistic refraction)
export function Windows() {
  const glassRef = useRef<THREE.MeshPhysicalMaterial>(null);

  useFrame(({ clock }) => {
    if (glassRef.current) {
      // Subtle condensation shimmer
      glassRef.current.roughness = 0.06 + Math.sin(clock.elapsedTime * 0.3) * 0.01;
    }
  });

  return (
    <group>
      {/* ── Front windows (large panoramic) ── */}
      <mesh position={[0, 2.0, 4.95]} castShadow>
        <planeGeometry args={[10, 4.2]} />
        <meshPhysicalMaterial
          ref={glassRef}
          color="#88CCEE"
          transmission={0.92}
          thickness={0.08}
          roughness={0.06}
          ior={1.52}
          reflectivity={0.5}
          transparent
          opacity={0.15}
          side={THREE.DoubleSide}
          envMapIntensity={1.5}
        />
      </mesh>

      {/* Window frame dividers */}
      {[-3, -1, 1, 3].map((x, i) => (
        <mesh key={i} position={[x, 2.0, 4.97]}>
          <boxGeometry args={[0.06, 4.5, 0.06]} />
          <meshStandardMaterial color="#B08D3E" roughness={0.3} metalness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 2.0, 4.97]}>
        <boxGeometry args={[10.1, 0.06, 0.06]} />
        <meshStandardMaterial color="#B08D3E" roughness={0.3} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.0, 4.97]}>
        <boxGeometry args={[10.1, 0.06, 0.06]} />
        <meshStandardMaterial color="#B08D3E" roughness={0.3} metalness={0.35} />
      </mesh>

      {/* Left-side window */}
      <mesh position={[-5.48, 2.2, -1]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[3, 2.4]} />
        <meshPhysicalMaterial
          color="#88CCEE"
          transmission={0.88}
          thickness={0.06}
          roughness={0.08}
          ior={1.52}
          transparent
          opacity={0.12}
          side={THREE.DoubleSide}
          envMapIntensity={1.2}
        />
      </mesh>

      {/* Neon sign at front — "AURA" */}
      <NeonSign />

      {/* Rain drops on glass (screen-space alpha drops) */}
      <RainDrops />
    </group>
  );
}

function NeonSign() {
  const neonRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (neonRef.current) {
      // Subtle flicker
      const flicker = 1.0 + Math.sin(clock.elapsedTime * 12) * 0.03 + Math.sin(clock.elapsedTime * 47) * 0.015;
      neonRef.current.emissiveIntensity = 2.2 * flicker;
    }
  });

  // Letters of "AURA" as tube geometry
  return (
    <group position={[0, 3.0, 4.6]}>
      {/* Horizontal bar behind letters */}
      <mesh>
        <boxGeometry args={[3.8, 0.08, 0.04]} />
        <meshStandardMaterial color="#8A6A3E" roughness={0.5} metalness={0.3} />
      </mesh>

      {/* Glowing tubes — simplified as rounded boxes */}
      {['A', 'U', 'R', 'A'].map((_, i) => (
        <mesh key={i} position={[-1.5 + i * 1.0, 0, 0.05]}>
          <torusGeometry args={[0.22, 0.025, 8, 20]} />
          <meshStandardMaterial
            ref={i === 0 ? neonRef : undefined}
            color="#FF7030"
            emissive="#FF5010"
            emissiveIntensity={2.2}
            roughness={0.1}
            metalness={0.0}
          />
        </mesh>
      ))}

      {/* "CAFE" subtitle — small */}
      <mesh position={[0, -0.5, 0.05]}>
        <boxGeometry args={[1.4, 0.06, 0.02]} />
        <meshStandardMaterial color="#F5C842" emissive="#F5C842" emissiveIntensity={1.8} />
      </mesh>
    </group>
  );
}

// Animated rain drops on the front window
function RainDrops() {
  const dropsRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useRef(new THREE.Object3D());
  const COUNT = 80;
  
  const drops = useRef(
    Array.from({ length: COUNT }, () => ({
      x: (Math.random() - 0.5) * 9.5,
      y: Math.random() * 4.2,
      speed: 0.4 + Math.random() * 0.6,
      length: 0.04 + Math.random() * 0.08,
    }))
  );

  useFrame((_, delta) => {
    if (!dropsRef.current) return;
    drops.current.forEach((d, i) => {
      d.y -= d.speed * delta * 0.8;
      if (d.y < -0.2) d.y = 4.4;

      dummy.current.position.set(d.x, d.y, 4.99);
      dummy.current.scale.set(1, d.length * 10, 1);
      dummy.current.updateMatrix();
      dropsRef.current!.setMatrixAt(i, dummy.current.matrix);
    });
    dropsRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={dropsRef} args={[undefined, undefined, COUNT]}>
      <planeGeometry args={[0.015, 0.018]} />
      <meshBasicMaterial color="#AADDFF" transparent opacity={0.35} />
    </instancedMesh>
  );
}
