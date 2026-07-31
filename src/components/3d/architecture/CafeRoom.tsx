'use client';

import { useRef, type ReactElement } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Procedural cafe room — walls, floor, ceiling using PBR materials
export function CafeRoom() {
  const woodTexture = useRef<THREE.MeshStandardMaterial>(null);

  return (
    <group>
      {/* ── Floor ── warm cream travertine */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 12, 24, 24]} />
        <meshStandardMaterial
          color="#EDE3CF"
          roughness={0.6}
          metalness={0.02}
          envMapIntensity={0.4}
        />
      </mesh>

      {/* Floor tile grout lines via grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#D8C9AA" roughness={0.9} transparent opacity={0.3} wireframe={false} />
      </mesh>

      {/* ── Back wall ── soft ivory */}
      <mesh position={[0, 2.0, -5]} receiveShadow>
        <planeGeometry args={[12, 4.5]} />
        <meshStandardMaterial color="#F4EDDE" roughness={0.9} metalness={0.0} envMapIntensity={0.35} />
      </mesh>

      {/* Wainscoting panel — lower half of back wall (champagne) */}
      <mesh position={[0, 0.7, -4.97]}>
        <planeGeometry args={[12, 1.4]} />
        <meshStandardMaterial color="#E6D7B8" roughness={0.45} metalness={0.06} envMapIntensity={0.55} />
      </mesh>

      {/* ── Left wall ── warm cream plaster */}
      <mesh position={[-5.5, 2.0, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[12, 4.5]} />
        <meshStandardMaterial color="#F6F0E3" roughness={0.9} metalness={0.0} />
      </mesh>

      {/* ── Right wall ── warm cream plaster */}
      <mesh position={[5.5, 2.0, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[12, 4.5]} />
        <meshStandardMaterial color="#F6F0E3" roughness={0.9} metalness={0.0} />
      </mesh>

      {/* ── Ceiling ── warm white */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.2, 0]}>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#FAF6EC" roughness={0.95} metalness={0.0} />
      </mesh>

      {/* ── Ceiling beams ── light oak */}
      {[-3.6, -1.2, 1.2, 3.6].map((x, i) => (
        <mesh key={i} position={[x, 4.0, 0]} castShadow>
          <boxGeometry args={[0.18, 0.3, 12]} />
          <meshStandardMaterial color="#CDAF82" roughness={0.65} metalness={0.02} envMapIntensity={0.6} />
        </mesh>
      ))}

      {/* ── Baseboard trim ── antique gold */}
      <mesh position={[0, 0.06, -4.95]}>
        <boxGeometry args={[12, 0.12, 0.06]} />
        <meshStandardMaterial color="#B08D3E" roughness={0.32} metalness={0.12} />
      </mesh>

      {/* ── Feature wall tiles (back center) — hexagonal mosaic pattern ── */}
      <HexTileWall />

      {/* ── Skirting side walls ── */}
      <mesh position={[-5.45, 0.06, 0]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[12, 0.12, 0.06]} />
        <meshStandardMaterial color="#B08D3E" roughness={0.32} metalness={0.12} />
      </mesh>
      <mesh position={[5.45, 0.06, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <boxGeometry args={[12, 0.12, 0.06]} />
        <meshStandardMaterial color="#B08D3E" roughness={0.32} metalness={0.12} />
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
      // Champagne gold mosaic — subtle per-tile variation
      const shade = 0.72 + Math.random() * 0.12;

      tiles.push(
        <mesh key={`${r}-${c}`} position={[x, y, -4.93]} rotation={[0, 0, Math.PI / 6]}>
          <cylinderGeometry args={[0.1, 0.1, 0.015, 6]} />
          <meshStandardMaterial
            color={new THREE.Color(shade, shade * 0.82, shade * 0.5)}
            roughness={0.28}
            metalness={0.15}
            envMapIntensity={0.9}
          />
        </mesh>
      );
    }
  }
  return <group rotation={[Math.PI / 2, 0, 0]}>{tiles}</group>;
}
