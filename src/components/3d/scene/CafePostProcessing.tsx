'use client';

import { EffectComposer, Bloom, DepthOfField, Vignette, ChromaticAberration, Noise, SMAA } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { Vector2 } from 'three';
import { useSceneStore } from '@/lib/sceneStore';

interface PostProcessingProps {
  tier: 'high' | 'medium' | 'low';
}

export function CafePostProcessing({ tier }: PostProcessingProps) {
  const { activeSection } = useSceneStore();

  // Focus distance changes per section
  const focusDistance = activeSection === 'craft' ? 0.018 : 0.025;
  const focalLength   = activeSection === 'craft' ? 0.04  : 0.06;

  if (tier === 'low') {
    return (
      <EffectComposer multisampling={0}>
        <Bloom luminanceThreshold={0.9} luminanceSmoothing={0.3} intensity={0.4} />
        <Vignette eskil={false} offset={0.3} darkness={0.7} />
      </EffectComposer>
    );
  }

  if (tier === 'medium') {
    return (
      <EffectComposer multisampling={4}>
        <Bloom luminanceThreshold={0.75} luminanceSmoothing={0.025} intensity={0.8} />
        <Vignette eskil={false} offset={0.25} darkness={0.75} />
        <Noise opacity={0.025} premultiply blendFunction={BlendFunction.ADD} />
      </EffectComposer>
    );
  }

  // High quality
  return (
    <EffectComposer multisampling={8}>
      <SMAA />
      <DepthOfField
        focusDistance={focusDistance}
        focalLength={focalLength}
        bokehScale={3.5}
      />
      <Bloom
        luminanceThreshold={0.65}
        luminanceSmoothing={0.025}
        intensity={1.2}
        kernelSize={3}
      />
      <ChromaticAberration
        offset={new Vector2(0.0008, 0.0005)}
        radialModulation={false}
        modulationOffset={0}
      />
      <Noise opacity={0.032} premultiply blendFunction={BlendFunction.ADD} />
      <Vignette eskil={false} offset={0.22} darkness={0.8} />
    </EffectComposer>
  );
}
