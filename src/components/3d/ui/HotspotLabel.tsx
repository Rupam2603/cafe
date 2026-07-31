'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useSceneStore } from '@/lib/sceneStore';

interface HotspotLabelProps {
  position: [number, number, number];
  label: string;
  sublabel?: string;
  section: string;
}

export function HotspotLabel({ position, label, sublabel, section }: HotspotLabelProps) {
  const [hovered, setHovered] = useState(false);
  const ringRef = useRef<THREE.Mesh>(null);
  const { activeSection } = useSceneStore();

  const visible = activeSection === section || activeSection === 'space';

  useFrame(({ clock }) => {
    if (ringRef.current) {
      ringRef.current.rotation.z = clock.elapsedTime * 0.8;
      const pulse = 1 + Math.sin(clock.elapsedTime * 2) * 0.08;
      ringRef.current.scale.setScalar(pulse);
    }
  });

  if (!visible) return null;

  return (
    <group
      position={position}
      onPointerEnter={() => { setHovered(true); document.body.style.cursor = 'pointer'; }}
      onPointerLeave={() => { setHovered(false); document.body.style.cursor = 'default'; }}
    >
      {/* Pulsing ring beacon */}
      <mesh ref={ringRef}>
        <torusGeometry args={[0.08, 0.008, 6, 24]} />
        <meshStandardMaterial
          color="#F5C842"
          emissive="#F5C842"
          emissiveIntensity={hovered ? 2.5 : 1.2}
          transparent
          opacity={hovered ? 1 : 0.8}
        />
      </mesh>

      {/* Center dot */}
      <mesh>
        <sphereGeometry args={[0.02, 8, 8]} />
        <meshStandardMaterial color="#FBBF24" emissive="#FBBF24" emissiveIntensity={2.0} />
      </mesh>

      {/* HTML label */}
      <Html
        position={[0, 0.2, 0]}
        center
        distanceFactor={5}
        occlude={false}
      >
        <div
          style={{
            pointerEvents: 'none',
            background: hovered
              ? 'rgba(10, 6, 3, 0.96)'
              : 'rgba(10, 6, 3, 0.82)',
            backdropFilter: 'blur(8px)',
            border: `1px solid rgba(245, 200, 66, ${hovered ? 0.7 : 0.35})`,
            borderRadius: '10px',
            padding: '8px 12px',
            minWidth: '140px',
            textAlign: 'center',
            transform: `scale(${hovered ? 1.05 : 1.0})`,
            transition: 'all 0.2s ease',
            whiteSpace: 'nowrap',
          }}
        >
          <div style={{
            fontSize: '12px',
            fontWeight: 700,
            color: '#F5C842',
            fontFamily: 'system-ui, sans-serif',
            letterSpacing: '0.5px',
          }}>
            {label}
          </div>
          {sublabel && (
            <div style={{
              fontSize: '10px',
              color: '#A89880',
              marginTop: '2px',
              fontFamily: 'system-ui, sans-serif',
            }}>
              {sublabel}
            </div>
          )}
        </div>
      </Html>
    </group>
  );
}
