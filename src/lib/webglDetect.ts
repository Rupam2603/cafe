'use client';

// Detect WebGL support and GPU capability tier
export function detectWebGL(): { supported: boolean; tier: 'high' | 'medium' | 'low' } {
  if (typeof window === 'undefined') return { supported: false, tier: 'low' };

  try {
    const canvas  = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return { supported: false, tier: 'low' };

    // Attempt to detect GPU via debug extension
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const renderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL).toLowerCase();
      // Low-tier heuristics
      if (
        renderer.includes('intel') && (renderer.includes('hd') || renderer.includes('uhd')) ||
        renderer.includes('swiftshader') ||
        renderer.includes('llvmpipe') ||
        renderer.includes('software')
      ) {
        return { supported: true, tier: 'medium' };
      }
      // High-tier GPU keywords
      if (
        renderer.includes('nvidia') ||
        renderer.includes('radeon rx') ||
        renderer.includes('apple m') ||
        renderer.includes('geforce')
      ) {
        return { supported: true, tier: 'high' };
      }
    }

    // Check number of texture units as proxy for GPU capability
    const maxTextures = gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS);
    if (maxTextures < 8) return { supported: true, tier: 'low' };
    if (maxTextures < 16) return { supported: true, tier: 'medium' };

    return { supported: true, tier: 'high' };
  } catch {
    return { supported: false, tier: 'low' };
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
