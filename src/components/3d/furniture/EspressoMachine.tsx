'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface EspressoMachineProps {
  position?: [number, number, number];
}

export function EspressoMachine({ position = [0, 0, 0] }: EspressoMachineProps) {
  const pumpRef  = useRef<THREE.Mesh>(null);
  const gaugeRef = useRef<THREE.Mesh>(null);
  const steamLedRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;

    // Pump oscillation (plunger)
    if (pumpRef.current) {
      pumpRef.current.position.y = 0.48 + Math.abs(Math.sin(t * 1.8)) * 0.03;
    }

    // Gauge needle rotation
    if (gaugeRef.current) {
      const pressure = (Math.sin(t * 0.5) + 1) * 0.5; // 0–1
      gaugeRef.current.rotation.z = -Math.PI * 0.75 + pressure * Math.PI * 1.5;
    }

    // Steam LED pulse
    if (steamLedRef.current) {
      steamLedRef.current.emissiveIntensity = 0.8 + Math.sin(t * 3.0) * 0.3;
    }
  });

  return (
    <group position={position}>
      {/* ── Main body ── */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <boxGeometry args={[0.44, 0.44, 0.34]} />
        <meshStandardMaterial color="#C0C0C0" roughness={0.08} metalness={0.9} envMapIntensity={1.5} />
      </mesh>

      {/* Front face — darker panel */}
      <mesh position={[0, 0.22, 0.175]}>
        <boxGeometry args={[0.42, 0.42, 0.01]} />
        <meshStandardMaterial color="#303030" roughness={0.15} metalness={0.7} />
      </mesh>

      {/* Top section */}
      <mesh position={[0, 0.46, 0]} castShadow>
        <boxGeometry args={[0.44, 0.08, 0.34]} />
        <meshStandardMaterial color="#B0B0B0" roughness={0.06} metalness={0.95} envMapIntensity={1.8} />
      </mesh>

      {/* Water boiler dome */}
      <mesh position={[0, 0.56, 0]}>
        <sphereGeometry args={[0.1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#C8C8C8" roughness={0.06} metalness={0.92} />
      </mesh>

      {/* ── Group head ── */}
      <mesh position={[-0.1, 0.05, 0.18]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.065, 0.06, 14]} />
        <meshStandardMaterial color="#888888" roughness={0.12} metalness={0.8} />
      </mesh>

      {/* Portafilter handle — warm walnut */}
      <mesh position={[-0.1, -0.04, 0.22]} rotation={[0.3, 0, 0.2]} castShadow>
        <cylinderGeometry args={[0.018, 0.018, 0.22, 10]} />
        <meshStandardMaterial color="#8B5A30" roughness={0.6} metalness={0.05} />
      </mesh>

      {/* ── Steam wand ── */}
      <mesh position={[0.2, 0.12, 0.16]} rotation={[0, 0, -0.5]}>
        <cylinderGeometry args={[0.008, 0.008, 0.22, 8]} />
        <meshStandardMaterial color="#C0C0C0" roughness={0.1} metalness={0.9} />
      </mesh>
      {/* Steam tip */}
      <mesh position={[0.31, 0.01, 0.16]}>
        <sphereGeometry args={[0.01, 6, 6]} />
        <meshStandardMaterial color="#A0A0A0" roughness={0.1} metalness={0.9} />
      </mesh>

      {/* ── Pressure pump (animated) ── */}
      <mesh ref={pumpRef} position={[0.16, 0.48, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.04, 8]} />
        <meshStandardMaterial color="#888888" roughness={0.1} metalness={0.9} />
      </mesh>

      {/* ── Pressure gauge ── */}
      <group position={[0.08, 0.28, 0.177]}>
        {/* Gauge face */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.008, 20]} />
          <meshStandardMaterial color="#F5F0E8" roughness={0.8} />
        </mesh>
        {/* Needle */}
        <mesh ref={gaugeRef} position={[0, 0, 0.005]}>
          <boxGeometry args={[0.006, 0.042, 0.002]} />
          <meshStandardMaterial color="#CC2010" roughness={0.8} />
        </mesh>
        {/* Gauge ring */}
        <mesh position={[0, 0, 0.005]}>
          <torusGeometry args={[0.052, 0.005, 6, 20]} />
          <meshStandardMaterial color="#707070" roughness={0.1} metalness={0.8} />
        </mesh>
      </group>

      {/* ── Control buttons ── */}
      {[-0.1, 0, 0.1].map((x, i) => (
        <group key={i} position={[x, 0.32, 0.179]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 0.012, 10]} />
            <meshStandardMaterial
              color={i === 1 ? '#2080FF' : '#404040'}
              roughness={0.2}
              metalness={0.5}
              emissive={i === 1 ? '#0040CC' : '#000000'}
              emissiveIntensity={0.5}
            />
          </mesh>
        </group>
      ))}

      {/* Steam LED indicator */}
      <mesh position={[-0.16, 0.32, 0.179]}>
        <sphereGeometry args={[0.01, 8, 8]} />
        <meshStandardMaterial ref={steamLedRef} color="#00FF80" emissive="#00FF80" emissiveIntensity={0.8} />
      </mesh>

      {/* Drip tray */}
      <mesh position={[0, -0.04, 0.16]}>
        <boxGeometry args={[0.38, 0.02, 0.14]} />
        <meshStandardMaterial color="#808080" roughness={0.3} metalness={0.7} />
      </mesh>

      {/* Drip tray grate */}
      <mesh position={[0, -0.028, 0.16]}>
        <boxGeometry args={[0.36, 0.01, 0.12]} />
        <meshStandardMaterial color="#606060" roughness={0.5} metalness={0.6} wireframe />
      </mesh>

      {/* ── Espresso cup on drip tray ── */}
      <EspressoCup position={[-0.06, -0.02, 0.18]} />
    </group>
  );
}

function EspressoCup({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Cup body */}
      <mesh castShadow>
        <cylinderGeometry args={[0.025, 0.02, 0.042, 10]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.15} metalness={0.02} />
      </mesh>
      {/* Saucer */}
      <mesh position={[0, -0.025, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.005, 16]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.15} metalness={0.02} />
      </mesh>
      {/* Coffee surface */}
      <mesh position={[0, 0.018, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.003, 10]} />
        <meshStandardMaterial color="#3A1A08" roughness={0.05} metalness={0.0} />
      </mesh>
    </group>
  );
}
