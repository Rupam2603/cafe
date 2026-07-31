'use client';

import { EffectComposer, Bloom, Vignette, ChromaticAberration, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { Vector2 } from 'three';
import { useSceneStore } from '@/lib/sceneStore';

interface PostProcessingProps {
  tier: 'high' | 'medium' | 'low';
}

/**
 * Post-processing pipeline.
 *
 * NOTE: multisampling is intentionally 0 and DepthOfField/SMAA are omitted.
 * In @react-three/postprocessing v3 + postprocessing v6, MSAA + depth-reading
 * effects (DoF/SMAA) trigger `glBlitFramebuffer` depth-stencil conflicts on
 * some GPUs, which spams the console and can drop the final blit. Bloom + CA +
 * noise + vignette give the warm café glow without the depth headaches.
 */
export function CafePostProcessing({ tier }: PostProcessingProps) {
  const { activeSection } = useSceneStore();

  if (tier === 'low') {
    return (
      <EffectComposer multisampling={0}>
        <Bloom luminanceThreshold={0.9} luminanceSmoothing={0.3} intensity={0.35} />
        <Vignette eskil={false} offset={0.3} darkness={0.25} />
      </EffectComposer>
    );
  }

  if (tier === 'medium') {
    return (
      <EffectComposer multisampling={0}>
        <Bloom luminanceThreshold={0.8} luminanceSmoothing={0.025} intensity={0.6} />
        <Vignette eskil={false} offset={0.25} darkness={0.2} />
        <Noise opacity={0.015} premultiply blendFunction={BlendFunction.ADD} />
      </EffectComposer>
    );
  }

  // High quality
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        luminanceThreshold={0.75}
        luminanceSmoothing={0.025}
        intensity={0.9}
        kernelSize={3}
      />
      <ChromaticAberration
        offset={new Vector2(0.0006, 0.0004)}
        radialModulation={false}
        modulationOffset={0}
      />
      <Noise opacity={0.018} premultiply blendFunction={BlendFunction.ADD} />
      <Vignette eskil={false} offset={0.22} darkness={0.28} />
    </EffectComposer>
  );
}
