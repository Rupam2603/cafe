'use client';

import { useRef, useEffect, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor, AdaptiveDpr, AdaptiveEvents, Preload } from '@react-three/drei';
import { useSceneStore } from '@/lib/sceneStore';
import { CafeRoom } from '../architecture/CafeRoom';
import { CafeEnvironment } from './CafeEnvironment';
import { CameraRig } from './CameraRig';
import { TableGrid } from '../furniture/TableGrid';
import { Counter } from '../furniture/Counter';
import { EspressoMachine } from '../furniture/EspressoMachine';
import { DisplayCase } from '../furniture/DisplayCase';
import { Decor } from '../architecture/Decor';
import { Windows } from '../architecture/Windows';
import { LightingFixtures } from '../architecture/LightingFixtures';
import { AmbientParticles } from '../particles/AmbientParticles';
import { SteamPlume } from '../particles/SteamPlume';
import { MenuItemsFloat } from '../menu-items/MenuItemsFloat';
import { CafePostProcessing } from './CafePostProcessing';
import { HotspotLabel } from '../ui/HotspotLabel';
import * as THREE from 'three';

function SceneContent() {
  const { setPerformanceTier, performanceTier } = useSceneStore();

  return (
    <>
      {/* Adaptive performance */}
      <PerformanceMonitor
        onDecline={() => setPerformanceTier('low')}
        onIncline={() => setPerformanceTier('high')}
        flipflops={3}
        onFallback={() => setPerformanceTier('medium')}
      />
      <AdaptiveDpr pixelated />
      <AdaptiveEvents />

      {/* Camera */}
      <CameraRig />

      {/* Environment: HDRI, fog, ambient */}
      <CafeEnvironment />

      {/* Architecture */}
      <CafeRoom />
      <Windows />
      <LightingFixtures />
      <Decor />

      {/* Furniture */}
      <TableGrid />
      <Counter />
      <EspressoMachine position={[-1.2, 0.9, -3.8]} />
      <DisplayCase position={[1.4, 0, -3.9]} />

      {/* Atmospheric particles */}
      <AmbientParticles />
      <SteamPlume position={[-1.2, 1.38, -3.8]} />

      {/* 3D floating menu items (chapter 3) */}
      <MenuItemsFloat />

      {/* Hotspot labels */}
      <HotspotLabel
        position={[-1.2, 1.9, -3.8]}
        label="Our Craft"
        sublabel="Espresso bar • Single origin"
        section="craft"
      />
      <HotspotLabel
        position={[0, 1.4, -1.5]}
        label="Reserve a Table"
        sublabel="Walk-ins welcome • Book online"
        section="table"
      />

      {/* Post-processing */}
      <CafePostProcessing tier={performanceTier} />

      <Preload all />
    </>
  );
}

interface CafeSceneProps {
  className?: string;
  /** Positioning mode - 'fixed' for full-screen immersive pages, 'absolute' for inline embeds */
  position?: 'absolute' | 'fixed';
}

export function CafeScene({ className, position = 'absolute' }: CafeSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { setSceneReady } = useSceneStore();

  return (
    <div ref={containerRef} className={className} style={{ width: '100%', height: '100%', position, inset: 0 }}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 1.6, 6], fov: 60, near: 0.1, far: 100 }}
        gl={{
          // antialias is off because the EffectComposer does its own MSAA
          // resolve — leaving renderer MSAA on caused glBlitFramebuffer
          // depth-stencil conflicts in postprocessing v6.
          antialias: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={() => setSceneReady(true)}
      >
        <Suspense fallback={null}>
          <SceneContent />
        </Suspense>
      </Canvas>
    </div>
  );
}
