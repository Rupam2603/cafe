'use client';

import * as THREE from 'three';

export function Counter() {
  return (
    <group position={[0, 0, -4.3]}>
      {/* Main counter body — light oak */}
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[7, 1.0, 0.7]} />
        <meshStandardMaterial color="#C9A97C" roughness={0.5} metalness={0.04} />
      </mesh>

      {/* Marble counter top */}
      <mesh position={[0, 1.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[7.05, 0.06, 0.76]} />
        <meshStandardMaterial
          color="#F4EFE6"
          roughness={0.12}
          metalness={0.0}
          envMapIntensity={0.9}
        />
      </mesh>

      {/* Marble veining overlay */}
      <mesh position={[0, 1.055, 0]}>
        <boxGeometry args={[7.0, 0.002, 0.72]} />
        <meshStandardMaterial color="#D8C9AA" roughness={0.9} transparent opacity={0.2} />
      </mesh>

      {/* Front panel — warm champagne wood */}
      <mesh position={[0, 0.5, 0.36]} castShadow>
        <boxGeometry args={[7, 1.02, 0.04]} />
        <meshStandardMaterial color="#B59268" roughness={0.55} metalness={0.03} envMapIntensity={0.4} />
      </mesh>

      {/* Brass kick strip at base */}
      <mesh position={[0, 0.02, 0.37]}>
        <boxGeometry args={[7, 0.04, 0.02]} />
        <meshStandardMaterial color="#C9A24B" roughness={0.15} metalness={0.75} envMapIntensity={1.2} />
      </mesh>

      {/* Under-counter storage doors */}
      {[-2.5, -0.8, 0.9, 2.7].map((x, i) => (
        <group key={i} position={[x, 0.5, 0.38]}>
          <mesh>
            <boxGeometry args={[1.4, 0.85, 0.02]} />
            <meshStandardMaterial color="#A98462" roughness={0.6} />
          </mesh>
          {/* Door handle */}
          <mesh position={[0, 0, 0.02]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.012, 0.012, 0.3, 6]} />
            <meshStandardMaterial color="#D4B36A" roughness={0.1} metalness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Back counter (raised shelf) */}
      <mesh position={[0, 1.42, -0.3]} receiveShadow>
        <boxGeometry args={[7, 0.04, 0.5]} />
        <meshStandardMaterial color="#F4EFE6" roughness={0.12} metalness={0.0} />
      </mesh>

      {/* Back wall shelf */}
      <mesh position={[0, 2.1, -0.55]} receiveShadow>
        <boxGeometry args={[7, 0.04, 0.4]} />
        <meshStandardMaterial color="#C9A97C" roughness={0.5} metalness={0.05} />
      </mesh>

      {/* Coffee cups displayed on shelf */}
      {[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((x, i) => (
        <DisplayCup key={i} position={[x, 2.14, -0.55]} />
      ))}

      {/* Tip jar */}
      <mesh position={[2.8, 1.07, 0.1]}>
        <cylinderGeometry args={[0.065, 0.065, 0.14, 10]} />
        <meshStandardMaterial color="#E0F0FF" roughness={0.05} transparent opacity={0.6} envMapIntensity={1} />
      </mesh>

      {/* POS terminal */}
      <POSTerminal position={[2.2, 1.06, 0.1]} />
    </group>
  );
}

function DisplayCup({ position }: { position: [number, number, number] }) {
  const colors = ['#FFFFFF', '#F5E8D0', '#D4A83C', '#8B4513', '#E8D8C0', '#C0C0C0'];
  const idx = Math.floor(Math.random() * colors.length);
  return (
    <group position={position}>
      <mesh>
        <cylinderGeometry args={[0.04, 0.032, 0.07, 10]} />
        <meshStandardMaterial color={colors[idx]} roughness={0.3} metalness={0.02} />
      </mesh>
      <mesh position={[0, 0.036, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.004, 10]} />
        <meshStandardMaterial color={colors[idx]} roughness={0.3} />
      </mesh>
    </group>
  );
}

function POSTerminal({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Base */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.16, 0.02, 0.12]} />
        <meshStandardMaterial color="#1A1A1A" roughness={0.3} metalness={0.5} />
      </mesh>
      {/* Screen */}
      <mesh position={[0, 0.1, -0.02]} rotation={[-0.4, 0, 0]}>
        <boxGeometry args={[0.14, 0.09, 0.01]} />
        <meshStandardMaterial color="#0A2040" roughness={0.1} metalness={0.3} emissive="#1A4080" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}
