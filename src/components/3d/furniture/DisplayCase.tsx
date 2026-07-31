'use client';

import * as THREE from 'three';

interface DisplayCaseProps {
  position?: [number, number, number];
}

export function DisplayCase({ position = [0, 0, 0] }: DisplayCaseProps) {
  return (
    <group position={position}>
      {/* Base platform — light oak */}
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.1, 0.6, 0.55]} />
        <meshStandardMaterial color="#C9A97C" roughness={0.5} metalness={0.05} />
      </mesh>

      {/* Marble top inside */}
      <mesh position={[0, 0.61, 0]}>
        <boxGeometry args={[1.08, 0.01, 0.53]} />
        <meshStandardMaterial color="#E8E0D8" roughness={0.15} metalness={0.0} />
      </mesh>

      {/* Glass panels — front */}
      <mesh position={[0, 0.82, 0.285]}>
        <boxGeometry args={[1.08, 0.4, 0.01]} />
        <meshPhysicalMaterial
          color="#AADDFF"
          transmission={0.94}
          thickness={0.02}
          roughness={0.04}
          ior={1.5}
          transparent
          opacity={0.12}
        />
      </mesh>

      {/* Glass side left */}
      <mesh position={[-0.555, 0.82, 0.0]}>
        <boxGeometry args={[0.01, 0.4, 0.55]} />
        <meshPhysicalMaterial
          color="#AADDFF"
          transmission={0.94}
          thickness={0.02}
          roughness={0.04}
          ior={1.5}
          transparent
          opacity={0.12}
        />
      </mesh>

      {/* Glass side right */}
      <mesh position={[0.555, 0.82, 0.0]}>
        <boxGeometry args={[0.01, 0.4, 0.55]} />
        <meshPhysicalMaterial
          color="#AADDFF"
          transmission={0.94}
          thickness={0.02}
          roughness={0.04}
          ior={1.5}
          transparent
          opacity={0.12}
        />
      </mesh>

      {/* Glass top */}
      <mesh position={[0, 1.02, 0]}>
        <boxGeometry args={[1.1, 0.01, 0.57]} />
        <meshPhysicalMaterial
          color="#AADDFF"
          transmission={0.94}
          roughness={0.04}
          ior={1.5}
          transparent opacity={0.12}
        />
      </mesh>

      {/* Brass frame corners */}
      {[[-0.55, -0.275], [-0.55, 0.275], [0.55, -0.275], [0.55, 0.275]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.82, z]}>
          <boxGeometry args={[0.016, 0.42, 0.016]} />
          <meshStandardMaterial color="#C8902A" roughness={0.1} metalness={0.75} />
        </mesh>
      ))}

      {/* Interior items: pastries */}
      <Croissant position={[-0.3, 0.625, 0.05]} />
      <Croissant position={[0.0, 0.625, 0.05]} />
      <Croissant position={[0.3, 0.625, 0.05]} />
      <CakeSlice position={[-0.3, 0.625, -0.18]} />
      <CakeSlice position={[0.1, 0.625, -0.18]} />
      <Cookie position={[0.32, 0.625, -0.18]} />
      <Cookie position={[-0.1, 0.625, -0.15]} />

      {/* Interior LED strip */}
      <rectAreaLight position={[0, 0.99, 0]} rotation={[Math.PI / 2, 0, 0]} width={1.0} height={0.5} intensity={6} color="#FFF5E0" />
    </group>
  );
}

function Croissant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, Math.random() * Math.PI, 0]}>
      {/* Main body — elongated torus arc */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.055, 0.022, 6, 12, Math.PI * 1.3]} />
        <meshStandardMaterial color="#C8842A" roughness={0.85} metalness={0.0} />
      </mesh>
    </group>
  );
}

function CakeSlice({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Cake wedge */}
      <mesh rotation={[0, Math.PI / 4, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.07, 3]} />
        <meshStandardMaterial color="#D4956A" roughness={0.8} metalness={0.0} />
      </mesh>
      {/* Frosting top */}
      <mesh position={[0, 0.038, 0]} rotation={[0, Math.PI / 4, 0]}>
        <cylinderGeometry args={[0.062, 0.062, 0.01, 3]} />
        <meshStandardMaterial color="#F9F0E8" roughness={0.7} />
      </mesh>
    </group>
  );
}

function Cookie({ position }: { position: [number, number, number] }) {
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, Math.random() * 0.5]}>
      <cylinderGeometry args={[0.04, 0.04, 0.012, 14]} />
      <meshStandardMaterial color="#8B5E20" roughness={0.88} metalness={0.0} />
    </mesh>
  );
}
