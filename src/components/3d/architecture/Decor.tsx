'use client';

import { useMemo } from 'react';
import * as THREE from 'three';

// Instanced decor — plants, bookshelves, art frames
export function Decor() {
  return (
    <group>
      {/* Plants along left wall */}
      <PlantPot position={[-4.8, 0, 1.5]} scale={1.0} />
      <PlantPot position={[-4.8, 0, -0.5]} scale={0.8} />
      <PlantPot position={[-4.8, 0, 3.0]} scale={1.2} />
      <PlantPot position={[4.8, 0, 1.5]} scale={0.9} />
      <PlantPot position={[4.8, 0, 3.2]} scale={1.1} />

      {/* Bookshelf on left wall */}
      <Bookshelf position={[-5.2, 1.2, -3.0]} />

      {/* Art frames on walls */}
      <ArtFrame position={[0, 2.5, -4.9]} size={[1.2, 0.8]} color="#C9A24B" />
      <ArtFrame position={[-2.5, 2.5, -4.9]} size={[0.7, 0.9]} color="#B08D5A" />
      <ArtFrame position={[2.5, 2.5, -4.9]} size={[0.9, 0.7]} color="#8A9A7B" />

      {/* Small chalkboard menu board */}
      <ChalkBoard position={[-2.5, 2.2, -4.88]} />

      {/* Hanging plants from ceiling beams */}
      <HangingPlant position={[-3.6, 3.8, -1.5]} />
      <HangingPlant position={[3.6, 3.8, -1.5]} />

      {/* Condiment tray on counter */}
      <CondimentTray position={[0.2, 0.95, -3.5]} />
    </group>
  );
}

function PlantPot({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      {/* Pot — warm cream terracotta */}
      <mesh position={[0, 0.18, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.11, 0.22, 10]} />
        <meshStandardMaterial color="#D8B08C" roughness={0.8} metalness={0.0} />
      </mesh>
      {/* Soil */}
      <mesh position={[0, 0.29, 0]}>
        <cylinderGeometry args={[0.135, 0.135, 0.04, 10]} />
        <meshStandardMaterial color="#3D2012" roughness={0.95} />
      </mesh>
      {/* Leaves (simple crossed planes) */}
      {[0, Math.PI / 3, 2 * Math.PI / 3].map((angle, i) => (
        <mesh key={i} position={[0, 0.55 + i * 0.08, 0]} rotation={[Math.PI * 0.1, angle, 0]} castShadow>
          <planeGeometry args={[0.35, 0.45]} />
          <meshStandardMaterial
            color={`hsl(${110 + i * 12}, ${55 + i * 8}%, ${22 + i * 5}%)`}
            side={THREE.DoubleSide}
            roughness={0.85}
          />
        </mesh>
      ))}
    </group>
  );
}

function Bookshelf({ position }: { position: [number, number, number] }) {
  const books = useMemo(() => Array.from({ length: 12 }, (_, i) => ({
    color: `hsl(${Math.random() * 60 + 10}, 60%, ${Math.random() * 20 + 20}%)`,
    width: 0.04 + Math.random() * 0.04,
    height: 0.28 + Math.random() * 0.12,
    tilt: (Math.random() - 0.5) * 0.12,
  })), []);

  return (
    <group position={position} rotation={[0, Math.PI / 2, 0]}>
      {/* Shelf board — light oak */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.06, 0.6, 1.2]} />
        <meshStandardMaterial color="#C9A97C" roughness={0.6} metalness={0.02} />
      </mesh>
      {/* Books */}
      {books.map((book, i) => (
        <mesh
          key={i}
          position={[-0.25 + i * 0.09, book.height / 2 + 0.01, 0]}
          rotation={[0, 0, book.tilt]}
          castShadow
        >
          <boxGeometry args={[book.width, book.height, 0.22]} />
          <meshStandardMaterial color={book.color} roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function ArtFrame({ position, size, color }: {
  position: [number, number, number];
  size: [number, number];
  color: string;
}) {
  return (
    <group position={position}>
      {/* Frame — champagne wood */}
      <mesh>
        <boxGeometry args={[size[0] + 0.06, size[1] + 0.06, 0.025]} />
        <meshStandardMaterial color="#C9A97C" roughness={0.5} metalness={0.2} />
      </mesh>
      {/* Canvas */}
      <mesh position={[0, 0, 0.015]}>
        <planeGeometry args={size} />
        <meshStandardMaterial color={color} roughness={0.9} metalness={0.0} />
      </mesh>
    </group>
  );
}

function ChalkBoard({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Board */}
      <mesh>
        <boxGeometry args={[1.1, 0.7, 0.04]} />
        <meshStandardMaterial color="#1A3020" roughness={0.95} />
      </mesh>
      {/* Chalk frame — warm caramel */}
      <mesh>
        <boxGeometry args={[1.14, 0.74, 0.03]} />
        <meshStandardMaterial color="#B08D5A" roughness={0.5} metalness={0.1} wireframe={false} />
      </mesh>
    </group>
  );
}

function HangingPlant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* String */}
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[0.005, 0.005, 0.3, 4]} />
        <meshStandardMaterial color="#8A6A42" />
      </mesh>
      {/* Pot — soft terracotta */}
      <mesh position={[0, -0.4, 0]}>
        <cylinderGeometry args={[0.09, 0.07, 0.14, 8]} />
        <meshStandardMaterial color="#D8A878" roughness={0.7} />
      </mesh>
      {/* Hanging vines */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[Math.cos(i * Math.PI / 2) * 0.06, -0.52 - i * 0.06, Math.sin(i * Math.PI / 2) * 0.06]} rotation={[Math.PI * 0.25, i, 0]}>
          <planeGeometry args={[0.12, 0.4]} />
          <meshStandardMaterial color="#2A5020" side={THREE.DoubleSide} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function CondimentTray({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Tray — light oak */}
      <mesh>
        <boxGeometry args={[0.4, 0.02, 0.18]} />
        <meshStandardMaterial color="#C9A97C" roughness={0.4} metalness={0.1} />
      </mesh>
      {/* Salt shaker */}
      <mesh position={[-0.12, 0.07, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.12, 8]} />
        <meshStandardMaterial color="#F0F0F0" roughness={0.15} metalness={0.05} />
      </mesh>
      {/* Pepper shaker */}
      <mesh position={[-0.06, 0.07, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.12, 8]} />
        <meshStandardMaterial color="#1A1A1A" roughness={0.2} metalness={0.05} />
      </mesh>
      {/* Sugar jar */}
      <mesh position={[0.08, 0.06, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.09, 8]} />
        <meshStandardMaterial color="#F5F0E8" roughness={0.1} metalness={0.02} transparent opacity={0.7} />
      </mesh>
    </group>
  );
}
