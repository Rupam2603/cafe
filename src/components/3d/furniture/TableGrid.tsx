'use client';

import { useMemo } from 'react';
import * as THREE from 'three';

const TABLE_POSITIONS: Array<[number, number, number]> = [
  [-2.2, 0, -1.5],
  [0,    0, -1.5],
  [2.2,  0, -1.5],
  [-2.2, 0, 0.5],
  [0,    0, 0.5],
  [2.2,  0, 0.5],
  [-2.2, 0, 2.5],
  [0,    0, 2.5],
  [2.2,  0, 2.5],
];

export function TableGrid() {
  return (
    <group>
      {TABLE_POSITIONS.map((pos, i) => (
        <CafeTable key={i} position={pos} />
      ))}
    </group>
  );
}

function CafeTable({ position }: { position: [number, number, number] }) {
  // 2 chairs per table
  const chairAngles = [Math.PI * 0.2, Math.PI * 1.2];

  return (
    <group position={position}>
      {/* Table top — round (light oak) */}
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.45, 0.45, 0.04, 32]} />
        <meshStandardMaterial
          color="#C9A97C"
          roughness={0.38}
          metalness={0.05}
          envMapIntensity={0.7}
        />
      </mesh>

      {/* Table edge banding (champagne) */}
      <mesh position={[0, 0.74, 0]}>
        <torusGeometry args={[0.45, 0.018, 8, 32]} />
        <meshStandardMaterial color="#B08D3E" roughness={0.25} metalness={0.35} />
      </mesh>

      {/* Pedestal */}
      <mesh position={[0, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.06, 0.72, 10]} />
        <meshStandardMaterial color="#B08D5A" roughness={0.45} metalness={0.12} />
      </mesh>

      {/* Base plate */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <cylinderGeometry args={[0.28, 0.28, 0.04, 16]} />
        <meshStandardMaterial color="#A98462" roughness={0.5} metalness={0.15} />
      </mesh>

      {/* Small items on table */}
      <TableItems />

      {/* Chairs */}
      {chairAngles.map((angle, i) => (
        <CafeChair key={i} angle={angle} radius={0.68} />
      ))}
    </group>
  );
}

function TableItems() {
  return (
    <group position={[0, 0.77, 0]}>
      {/* Small flower vase */}
      <mesh position={[0, 0.055, 0]}>
        <cylinderGeometry args={[0.022, 0.018, 0.09, 8]} />
        <meshStandardMaterial color="#D4A83C" roughness={0.2} metalness={0.4} />
      </mesh>
      {/* Flower head */}
      <mesh position={[0, 0.13, 0]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshStandardMaterial color="#FF6B6B" roughness={0.9} />
      </mesh>

      {/* Small candle */}
      <mesh position={[0.18, 0.04, 0.1]}>
        <cylinderGeometry args={[0.018, 0.018, 0.06, 8]} />
        <meshStandardMaterial color="#F5F0E0" roughness={0.8} />
      </mesh>
      {/* Flame */}
      <mesh position={[0.18, 0.075, 0.1]}>
        <sphereGeometry args={[0.01, 6, 6]} />
        <meshStandardMaterial color="#FFAA20" emissive="#FF8000" emissiveIntensity={2.0} />
      </mesh>

      {/* Menu card */}
      <mesh position={[-0.2, 0.002, -0.08]} rotation={[-Math.PI / 2, 0, 0.3]}>
        <planeGeometry args={[0.1, 0.14]} />
        <meshStandardMaterial color="#F5E8D0" roughness={0.9} />
      </mesh>
    </group>
  );
}

function CafeChair({ angle, radius }: { angle: number; radius: number }) {
  const x = Math.sin(angle) * radius;
  const z = Math.cos(angle) * radius;
  const rotY = angle + Math.PI;

  return (
    <group position={[x, 0, z]} rotation={[0, rotY, 0]}>
      {/* Seat */}
      <mesh position={[0, 0.46, 0]} castShadow>
        <boxGeometry args={[0.38, 0.04, 0.36]} />
        <meshStandardMaterial color="#C9A97C" roughness={0.5} metalness={0.1} />
      </mesh>

      {/* Seat cushion (soft caramel velvet) */}
      <mesh position={[0, 0.492, 0]}>
        <boxGeometry args={[0.35, 0.025, 0.33]} />
        <meshStandardMaterial color="#C68A5B" roughness={0.85} metalness={0.0} />
      </mesh>

      {/* Back rest */}
      <mesh position={[0, 0.76, -0.17]} castShadow>
        <boxGeometry args={[0.38, 0.52, 0.04]} />
        <meshStandardMaterial color="#C9A97C" roughness={0.5} metalness={0.1} />
      </mesh>

      {/* Back cushion */}
      <mesh position={[0, 0.76, -0.15]}>
        <boxGeometry args={[0.34, 0.46, 0.025]} />
        <meshStandardMaterial color="#C68A5B" roughness={0.85} />
      </mesh>

      {/* 4 legs */}
      {[[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.14], [0.16, 0.14]].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.23, lz]} castShadow>
          <cylinderGeometry args={[0.014, 0.012, 0.46, 6]} />
          <meshStandardMaterial color="#B08D5A" roughness={0.4} metalness={0.15} />
        </mesh>
      ))}
    </group>
  );
}
