import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const SERVICES = [
  'GENERAL SERVICE',
  'TINKER & PAINTING',
  'AC SERVICE',
  'ELECTRICAL WORKS',
  'ENGINE DIAGNOSTIC',
  'FOAM WATER WASH',
];

export const PromoVideo: React.FC<{ orientation: 'reel' | 'wide' }> = ({
  orientation,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleScale = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const ringRotate = interpolate(frame, [0, 300], [0, 360]);
  const serviceIndex = Math.min(
    SERVICES.length - 1,
    Math.floor(interpolate(frame, [60, 240], [0, SERVICES.length]))
  );

  const ctaOpacity = interpolate(frame, [230, 260], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isReel = orientation === 'reel';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#080b0f',
        color: '#f8fafc',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        justifyContent: 'center',
        alignItems: 'center',
        padding: isReel ? '80px 60px' : '60px 100px',
      }}
    >
      {/* Neon Glow Ring */}
      <div
        style={{
          position: 'absolute',
          width: isReel ? 680 : 540,
          height: isReel ? 680 : 540,
          borderRadius: '50%',
          border: '4px solid rgba(110, 235, 30, 0.35)',
          boxShadow: '0 0 120px rgba(110, 235, 30, 0.25)',
          transform: `rotate(${ringRotate}deg)`,
        }}
      />

      {/* Giant Watermark */}
      <div
        style={{
          position: 'absolute',
          fontSize: isReel ? 220 : 280,
          fontWeight: 900,
          letterSpacing: '0.06em',
          color: 'rgba(255,255,255,0.04)',
          userSelect: 'none',
        }}
      >
        NEXTGEN
      </div>

      {/* Main Content */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          textAlign: 'center',
          transform: `scale(${titleScale})`,
          maxWidth: 960,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '10px 24px',
            borderRadius: 999,
            border: '1px solid rgba(110,235,30,0.45)',
            backgroundColor: 'rgba(110,235,30,0.12)',
            color: '#6eeb1e',
            fontSize: isReel ? 28 : 22,
            fontWeight: 700,
            letterSpacing: '0.12em',
            marginBottom: 28,
          }}
        >
          MULTI BRAND CAR SERVICE CENTER
        </div>

        <h1
          style={{
            fontSize: isReel ? 94 : 84,
            lineHeight: 1.04,
            margin: 0,
            fontWeight: 800,
          }}
        >
          EXPRESS <span style={{ color: '#6eeb1e' }}>NEXTGEN</span> MOTORS
        </h1>

        <div
          style={{
            marginTop: 42,
            padding: '22px 36px',
            borderRadius: 18,
            backgroundColor: '#131a22',
            border: '2px solid #6eeb1e',
            fontSize: isReel ? 44 : 38,
            fontWeight: 800,
            color: '#6eeb1e',
            letterSpacing: '0.08em',
          }}
        >
          {SERVICES[serviceIndex]}
        </div>

        <div
          style={{
            marginTop: 48,
            opacity: ctaOpacity,
            fontSize: isReel ? 32 : 26,
            color: '#cbd5e1',
            lineHeight: 1.5,
          }}
        >
          <div>Mettukuppam, Thoraipakkam, Chennai - 600097</div>
          <div style={{ color: '#6eeb1e', fontWeight: 800, marginTop: 10 }}>
            Call / WhatsApp: +91 78714 44665
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
