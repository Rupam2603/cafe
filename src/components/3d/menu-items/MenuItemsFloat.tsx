'use client';

import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { liquidFragmentShader, liquidVertexShader, latteArtFragmentShader, latteArtVertexShader } from '../shaders';
import { useSceneStore } from '@/lib/sceneStore';

const MENU_ITEMS = [
  {
    id: 'filter-coffee',
    name: 'South Indian Filter Coffee',
    price: '₹120',
    description: 'Decoction brewed fresh, served in a traditional davara tumbler',
    topColor: new THREE.Color(0.35, 0.18, 0.06),
    bottomColor: new THREE.Color(0.12, 0.06, 0.02),
    position: [-2.0, 1.5, -0.5] as [number, number, number],
  },
  {
    id: 'masala-chai',
    name: 'Masala Chai',
    price: '₹90',
    description: 'Cardamom, ginger, cinnamon & fresh ginger chai',
    topColor: new THREE.Color(0.55, 0.28, 0.08),
    bottomColor: new THREE.Color(0.35, 0.15, 0.04),
    position: [0, 1.6, -1.0] as [number, number, number],
  },
  {
    id: 'cold-brew',
    name: 'Cold Brew',
    price: '₹180',
    description: '16-hour steeped Coorg Arabica, served over ice',
    topColor: new THREE.Color(0.18, 0.08, 0.03),
    bottomColor: new THREE.Color(0.06, 0.03, 0.01),
    position: [2.0, 1.4, -0.5] as [number, number, number],
  },
];

export function MenuItemsFloat() {
  const { activeSection } = useSceneStore();
  const visible = activeSection === 'menu' || activeSection === 'space';

  return (
    <group visible={visible}>
      {MENU_ITEMS.map((item) => (
        <FloatingCup key={item.id} item={item} />
      ))}
    </group>
  );
}

interface MenuItemDef {
  id: string;
  name: string;
  price: string;
  description: string;
  topColor: THREE.Color;
  bottomColor: THREE.Color;
  position: [number, number, number];
}

function FloatingCup({ item }: { item: MenuItemDef }) {
  const groupRef   = useRef<THREE.Group>(null);
  const liquidRef  = useRef<THREE.ShaderMaterial>(null);
  const latteRef   = useRef<THREE.ShaderMaterial>(null);
  const [hovered, setHovered] = useState(false);
  const { setHoveredItem } = useSceneStore();

  const liquidUniforms = useRef({
    uTime:        { value: 0 },
    uTopColor:    { value: item.topColor },
    uBottomColor: { value: item.bottomColor },
    uFoamLine:    { value: 0.88 },
    uOpacity:     { value: 0.95 },
    uFillLevel:   { value: 0.82 },
  });

  const latteUniforms = useRef({
    uTime:   { value: 0 },
    uReveal: { value: 0.0 },
  });

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;

    // Floating bob
    if (groupRef.current) {
      groupRef.current.position.y = item.position[1] + Math.sin(t * 0.7 + item.position[0]) * 0.06;
      groupRef.current.rotation.y = Math.sin(t * 0.3) * 0.08;

      // Scale up on hover
      const targetScale = hovered ? 1.18 : 1.0;
      groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }

    if (liquidRef.current) {
      liquidRef.current.uniforms.uTime.value = t;
    }

    if (latteRef.current) {
      latteRef.current.uniforms.uTime.value = t;
      // Latte art reveal over time
      latteRef.current.uniforms.uReveal.value = Math.min(1, t * 0.1);
    }
  });

  // Cup LatheGeometry profile
  const points = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.11, 0.0),
    new THREE.Vector2(0.11, 0.01),
    new THREE.Vector2(0.1,  0.02),
    new THREE.Vector2(0.095, 0.1),
    new THREE.Vector2(0.105, 0.18),
    new THREE.Vector2(0.115, 0.25),
    new THREE.Vector2(0.12, 0.32),
  ];

  return (
    <group
      ref={groupRef}
      position={item.position}
      onPointerEnter={() => { setHovered(true); setHoveredItem(item.id); document.body.style.cursor = 'pointer'; }}
      onPointerLeave={() => { setHovered(false); setHoveredItem(null); document.body.style.cursor = 'default'; }}
    >
      {/* Cup body — LatheGeometry */}
      <mesh castShadow>
        <latheGeometry args={[points, 24]} />
        <meshStandardMaterial
          color="#FAFAF8"
          roughness={0.15}
          metalness={0.0}
          envMapIntensity={0.8}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Liquid inside */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.093, 0.088, 0.3, 24, 1, true]} />
        <shaderMaterial
          ref={liquidRef}
          vertexShader={liquidVertexShader}
          fragmentShader={liquidFragmentShader}
          uniforms={liquidUniforms.current}
          transparent
          side={THREE.FrontSide}
          depthWrite={false}
        />
      </mesh>

      {/* Latte art on top surface */}
      <mesh position={[0, 0.265, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.092, 24]} />
        <shaderMaterial
          ref={latteRef}
          vertexShader={latteArtVertexShader}
          fragmentShader={latteArtFragmentShader}
          uniforms={latteUniforms.current}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Saucer */}
      <mesh position={[0, -0.01, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.14, 0.025, 24]} />
        <meshStandardMaterial color="#FAFAF8" roughness={0.2} metalness={0.0} />
      </mesh>

      {/* Handle */}
      <mesh position={[0.145, 0.15, 0]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.048, 0.012, 8, 14, Math.PI]} />
        <meshStandardMaterial color="#FAFAF8" roughness={0.15} />
      </mesh>

      {/* Floating label */}
      {hovered && (
        <Html
          position={[0, 0.6, 0]}
          center
          distanceFactor={4}
          style={{ pointerEvents: 'none' }}
        >
          <div style={{
            background: 'rgba(20, 12, 6, 0.92)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(245, 158, 11, 0.4)',
            borderRadius: '12px',
            padding: '12px 16px',
            minWidth: '180px',
            textAlign: 'center',
            color: '#FFF4E8',
            fontFamily: 'system-ui, sans-serif',
          }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#F5C842', marginBottom: '4px' }}>
              {item.name}
            </div>
            <div style={{ fontSize: '11px', color: '#D6C1A8', lineHeight: 1.4, marginBottom: '6px' }}>
              {item.description}
            </div>
            <div style={{ fontSize: '15px', fontWeight: 800, color: '#FBBF24' }}>
              {item.price}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
