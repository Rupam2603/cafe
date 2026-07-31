'use client';

import { useRef, type ReactElement } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Procedural cafe room — walls, floor, ceiling using PBR materials
export function CafeRoom() {
  const woodTexture = useRef<THREE.MeshStandardMaterial>(null);

  return (
    <group>
      {/* ── Floor ── warm terracotta tiles */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12, 24, 24]} />
        <meshStandardMaterial
          color="#8B5E3C"
          roughness={0.55}
          metalness={0.02}
          envMapIntensity={0.4}
        />
      </mesh>

      {/* Floor tile grout lines via grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#6B4423" roughness={0.9} transparent opacity={0.25} wireframe={false} />
      </mesh>

      {/* ── Back wall ── deep espresso */}
      <mesh position={[0, 2.0, -5]} receiveShadow>
        <planeGeometry args={[12, 4.5]} />
        <meshStandardMaterial color="#1C0D08" roughness={0.85} metalness={0.0} envMapIntensity={0.3} />
      </mesh>

      {/* Wainscoting panel — lower half of back wall */}
      <mesh position={[0, 0.7, -4.97]}>
        <planeGeometry args={[12, 1.4]} />
        <meshStandardMaterial color="#2C1508" roughness={0.4} metalness={0.05} envMapIntensity={0.5} />
      </mesh>

      {/* ── Left wall ── warm plaster */}
      <mesh position={[-5.5, 2.0, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[12, 4.5]} />
        <meshStandardMaterial color="#2D1A0E" roughness={0.88} metalness={0.0} />
      </mesh>

      {/* ── Right wall ── warm plaster */}
      <mesh position={[5.5, 2.0, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[12, 4.5]} />
        <meshStandardMaterial color="#2D1A0E" roughness={0.88} metalness={0.0} />
      </mesh>

      {/* ── Ceiling ── dark */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.2, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#0E0806" roughness={0.95} metalness={0.0} />
      </mesh>

      {/* ── Ceiling beams ── warm walnut wood */}
      {[-3.6, -1.2, 1.2, 3.6].map((x, i) => (
        <mesh key={i} position={[x, 4.0, 0]} castShadow>
          <boxGeometry args={[0.18, 0.3, 12]} />
          <meshStandardMaterial color="#4A2810" roughness={0.6} metalness={0.02} envMapIntensity={0.6} />
        </mesh>
      ))}

      {/* ── Baseboard trim ── */}
      <mesh position={[0, 0.06, -4.95]}>
        <boxGeometry args={[12, 0.12, 0.06]} />
        <meshStandardMaterial color="#1A0A05" roughness={0.3} metalness={0.08} />
      </mesh>

      {/* ── Feature wall tiles (back center) — hexagonal mosaic pattern ── */}
      <HexTileWall />

      {/* ── Skirting side walls ── */}
      <mesh position={[-5.45, 0.06, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[12, 0.12, 0.06]} />
        <meshStandardMaterial color="#1A0A05" roughness={0.3} metalness={0.08} />
      </mesh>
      <mesh position={[5.45, 0.06, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[12, 0.12, 0.06]} />
        <meshStandardMaterial color="#1A0A05" roughness={0.3} metalness={0.08} />
      </mesh>

      {/* ── Shadow catcher behind the main scene ── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <shadowMaterial transparent opacity={0.5} />
      </mesh>
    </group>
  );
}

// Decorative hex tile panel on back wall (center section)
function HexTileWall() {
  const tiles: ReactElement[] = [];
  const cols = 10, rows = 6;
  const tileW = 0.28, tileH = 0.24;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = (c - cols / 2) * tileW + (r % 2 === 0 ? tileW / 2 : 0);
      const y = r * (tileH * 0.88) + 1.0;
      const shade = 0.1 + Math.random() * 0.08;

      tiles.push(
        <mesh key={`${r}-${c}`} position={[x, y, -4.93]} rotation={[0, 0, Math.PI / 6]}>
          <cylinderGeometry args={[0.1, 0.1, 0.015, 6]} />
          <meshStandardMaterial
            color={new THREE.Color(shade + 0.22, shade * 0.6 + 0.08, shade * 0.3 + 0.03)}
            roughness={0.25}
            metalness={0.1}
            envMapIntensity={0.8}
          />
        </mesh>
      );
    }
  }
  return <group rotation={[Math.PI / 2, 0, 0]}>{tiles}</group>;
}
