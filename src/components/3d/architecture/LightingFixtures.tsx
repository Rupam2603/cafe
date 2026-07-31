'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function LightingFixtures() {
  return (
    <group>
      {/* Pendant lamps over tables */}
      <PendantLamp position={[0, 3.8, -2]} />
      <PendantLamp position={[-2.2, 3.8, -1]} />
      <PendantLamp position={[2.2, 3.8, -1]} />
      <PendantLamp position={[0, 3.8, -4]} />
      <PendantLamp position={[-2.2, 3.8, -3.5]} />

      {/* Counter backlit shelf */}
      <mesh position={[-3.5, 2.5, -4.6]}>
        <boxGeometry args={[2.2, 0.04, 0.3]} />
        <meshStandardMaterial color="#C9A24B" emissive="#FFE9B0" emissiveIntensity={0.35} />
      </mesh>
      <rectAreaLight position={[-3.5, 2.48, -4.5]} rotation={[-Math.PI / 2, 0, 0]} width={2.2} height={0.3} intensity={10} color="#FFE9B0" />

      {/* Wall sconces */}
      <WallSconce position={[-5.3, 2.5, -2]} />
      <WallSconce position={[-5.3, 2.5, 0.5]} />
      <WallSconce position={[5.3, 2.5, -2]} rotation={[0, Math.PI, 0]} />
      <WallSconce position={[5.3, 2.5, 0.5]} rotation={[0, Math.PI, 0]} />
    </group>
  );
}

function PendantLamp({ position }: { position: [number, number, number] }) {
  const emissiveRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (emissiveRef.current) {
      // Gentle flicker
      emissiveRef.current.emissiveIntensity = 0.9 + Math.sin(clock.elapsedTime * 8.3 + position[0]) * 0.05;
    }
  });

  return (
    <group position={position}>
      {/* Cord */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.6, 6]} />
        <meshStandardMaterial color="#B08D5A" roughness={0.7} />
      </mesh>

      {/* Shade — inverted cone (brushed brass) */}
      <mesh position={[0, -0.05, 0]}>
        <coneGeometry args={[0.22, 0.28, 20, 1, true]} />
        <meshStandardMaterial
          color="#D4B36A"
          roughness={0.3}
          metalness={0.75}
          side={THREE.DoubleSide}
          envMapIntensity={1.0}
        />
      </mesh>

      {/* Bulb glow */}
      <mesh position={[0, -0.02, 0]}>
        <sphereGeometry args={[0.038, 12, 12]} />
        <meshStandardMaterial
          ref={emissiveRef}
          color="#FFF9E6"
          emissive="#FFE9B0"
          emissiveIntensity={1.6}
        />
      </mesh>
    </group>
  );
}

function WallSconce({ position, rotation = [0, 0, 0] }: {
  position: [number, number, number];
  rotation?: [number, number, number];
}) {
  return (
    <group position={position} rotation={rotation}>
      {/* Bracket */}
      <mesh position={[0.12, 0, 0]}>
        <boxGeometry args={[0.24, 0.04, 0.06]} />
        <meshStandardMaterial color="#B08D3E" roughness={0.28} metalness={0.7} />
      </mesh>

      {/* Half-shade (brushed gold) */}
      <mesh position={[0.24, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[0.14, 0.18, 16, 1, true]} />
        <meshStandardMaterial color="#D4B36A" roughness={0.3} metalness={0.7} side={THREE.DoubleSide} />
      </mesh>

      {/* Glow */}
      <mesh position={[0.24, 0.04, 0]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshStandardMaterial color="#FFF9E6" emissive="#FFE9B0" emissiveIntensity={2.0} />
      </mesh>

      <pointLight position={[0.24, 0, 0]} intensity={5} color="#FFE9B0" distance={3} decay={2} />
    </group>
  );
}
