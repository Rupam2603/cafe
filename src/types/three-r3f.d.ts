/**
 * @react-three/fiber JSX namespace augmentation for React 19
 *
 * R3F v9 extends the global JSX.IntrinsicElements interface. With React 19
 * and @types/react v19, TypeScript resolves JSX from React.JSX. We bridge
 * both here so tsc picks up the Three.js element names (mesh, group, etc.)
 */
import type { ThreeElements } from '@react-three/fiber';

declare global {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}

// Also augment React.JSX for React 19 compatibility
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}

export {};
