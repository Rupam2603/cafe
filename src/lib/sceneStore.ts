import { create } from 'zustand';
import * as THREE from 'three';

export type SceneSection = 'entry' | 'space' | 'craft' | 'menu' | 'table';

interface SceneState {
  // Scene lifecycle
  sceneReady: boolean;
  isLoading: boolean;
  setSceneReady: (ready: boolean) => void;
  setIsLoading: (loading: boolean) => void;

  // Camera & scroll
  activeSection: SceneSection;
  scrollProgress: number; // 0–1 across the entire page
  cameraTarget: THREE.Vector3;
  setActiveSection: (section: SceneSection) => void;
  setScrollProgress: (progress: number) => void;
  setCameraTarget: (target: THREE.Vector3) => void;

  // Interaction
  hoveredItem: string | null;
  selectedItem: string | null;
  setHoveredItem: (id: string | null) => void;
  setSelectedItem: (id: string | null) => void;

  // Performance tier
  performanceTier: 'high' | 'medium' | 'low';
  setPerformanceTier: (tier: 'high' | 'medium' | 'low') => void;

  // Ambient
  timeOfDay: 'morning' | 'afternoon' | 'evening';
  isDaytime: boolean;
}

export const useSceneStore = create<SceneState>((set) => ({
  // Lifecycle
  sceneReady: false,
  isLoading: true,
  setSceneReady: (ready) => set({ sceneReady: ready }),
  setIsLoading: (loading) => set({ isLoading: loading }),

  // Camera & scroll
  activeSection: 'entry',
  scrollProgress: 0,
  cameraTarget: new THREE.Vector3(0, 1.6, 0),
  setActiveSection: (section) => set({ activeSection: section }),
  setScrollProgress: (progress) => set({ scrollProgress: progress }),
  setCameraTarget: (target) => set({ cameraTarget: target }),

  // Interaction
  hoveredItem: null,
  selectedItem: null,
  setHoveredItem: (id) => set({ hoveredItem: id }),
  setSelectedItem: (id) => set({ selectedItem: id }),

  // Performance tier (detected at mount)
  performanceTier: 'high',
  setPerformanceTier: (tier) => set({ performanceTier: tier }),

  // Time of day (derived from real clock)
  timeOfDay: (() => {
    const h = new Date().getHours();
    if (h < 12) return 'morning';
    if (h < 17) return 'afternoon';
    return 'evening';
  })(),
  isDaytime: new Date().getHours() >= 6 && new Date().getHours() < 20,
}));
