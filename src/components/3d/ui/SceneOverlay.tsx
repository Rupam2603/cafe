'use client';

import { useEffect, useState } from 'react';
import { useSceneStore } from '@/lib/sceneStore';

export function SceneOverlay() {
  const { sceneReady, isLoading, activeSection, scrollProgress } = useSceneStore();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (sceneReady) {
      const t = setTimeout(() => setVisible(false), 1200);
      return () => clearTimeout(t);
    }
  }, [sceneReady]);

  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: '#0A0603',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'opacity 1.2s ease',
        opacity: sceneReady ? 0 : 1,
        pointerEvents: sceneReady ? 'none' : 'all',
      }}
    >
      {/* Animated coffee bean */}
      <div style={{
        width: 64, height: 64,
        borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
        background: 'linear-gradient(135deg, #8B4513, #4A2208)',
        animation: 'coffeeSpin 1.8s ease-in-out infinite',
        position: 'relative',
        marginBottom: 24,
      }}>
        <div style={{
          position: 'absolute',
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '2px', height: '70%',
          background: 'rgba(0,0,0,0.3)',
          borderRadius: 4,
        }} />
      </div>

      <div style={{
        color: '#F5C842',
        fontFamily: 'system-ui, sans-serif',
        fontSize: 13,
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
        opacity: 0.8,
      }}>
        Brewing your experience…
      </div>

      <style>{`
        @keyframes coffeeSpin {
          0% { transform: rotate(0deg) scale(1); }
          50% { transform: rotate(180deg) scale(1.1); }
          100% { transform: rotate(360deg) scale(1); }
        }
      `}</style>
    </div>
  );
}

// Scroll indicator — shown in first chapter
export function ScrollIndicator() {
  const { activeSection } = useSceneStore();
  if (activeSection !== 'entry') return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: 32,
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 100,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 8,
      opacity: 0.7,
      animation: 'fadeInUp 1s ease 2s both',
      pointerEvents: 'none',
    }}>
      <span style={{ color: '#D6C1A8', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: 'system-ui' }}>
        Scroll to explore
      </span>
      <div style={{
        width: 24, height: 40,
        border: '2px solid rgba(245,200,66,0.5)',
        borderRadius: 12,
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        padding: '6px 0',
      }}>
        <div style={{
          width: 4, height: 10,
          background: '#F5C842',
          borderRadius: 2,
          animation: 'scrollDot 1.6s ease infinite',
        }} />
      </div>
      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateX(-50%) translateY(20px); } to { opacity: 0.7; transform: translateX(-50%) translateY(0); } }
        @keyframes scrollDot { 0%,100% { transform: translateY(0); opacity: 1; } 50% { transform: translateY(12px); opacity: 0.3; } }
      `}</style>
    </div>
  );
}

// Chapter title overlay — shows which section we're in
export function ChapterTitle() {
  const { activeSection } = useSceneStore();

  const titles: Record<string, { title: string; subtitle: string }> = {
    entry:  { title: 'Aura Artisan Café', subtitle: 'Where warmth meets craft' },
    space:  { title: 'Our Space', subtitle: 'A sanctuary of flavour & comfort' },
    craft:  { title: 'Our Craft', subtitle: 'Single-origin espresso, perfected' },
    menu:   { title: 'The Menu', subtitle: 'South Indian specialties & more' },
    table:  { title: 'Reserve a Table', subtitle: 'Book your moment with us' },
  };

  const current = titles[activeSection];

  return (
    <div style={{
      position: 'fixed',
      top: 90,
      left: 32,
      zIndex: 100,
      pointerEvents: 'none',
    }}>
      <div
        key={activeSection}
        style={{
          animation: 'slideIn 0.5s ease',
        }}
      >
        <div style={{
          fontSize: 11,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: '#F5C842',
          fontFamily: 'system-ui, sans-serif',
          marginBottom: 4,
          opacity: 0.9,
        }}>
          {current?.subtitle}
        </div>
        <div style={{
          fontSize: 28,
          fontWeight: 800,
          color: '#FFF4E8',
          fontFamily: 'system-ui, sans-serif',
          lineHeight: 1.1,
        }}>
          {current?.title}
        </div>
      </div>
      <style>{`
        @keyframes slideIn { from { opacity: 0; transform: translateX(-16px); } to { opacity: 1; transform: translateX(0); } }
      `}</style>
    </div>
  );
}

// Cart badge HUD
export function CartHUDBadge({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <div style={{
      position: 'fixed',
      bottom: 32,
      right: 32,
      zIndex: 200,
      background: 'linear-gradient(135deg, #F59E0B, #D97706)',
      color: '#140D09',
      fontFamily: 'system-ui, sans-serif',
      fontWeight: 800,
      borderRadius: '50px',
      padding: '10px 18px',
      fontSize: 14,
      cursor: 'pointer',
      boxShadow: '0 8px 32px rgba(245,158,11,0.4)',
      animation: 'badgePop 0.3s ease',
    }}>
      🛒 {count} item{count !== 1 ? 's' : ''}
      <style>{`
        @keyframes badgePop { from { transform: scale(0.8); } to { transform: scale(1); } }
      `}</style>
    </div>
  );
}
