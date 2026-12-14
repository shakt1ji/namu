import { useRef, useState, type ReactNode } from 'react';

interface InteractiveTiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}

/**
 * Finger & pointer reactive 3D tilt card with a soft holographic rose-gold glare
 * that glides right underneath the user's touch or cursor.
 */
export function InteractiveTiltCard({
  children,
  className = '',
  maxTilt = 13,
}: InteractiveTiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const updateFromPoint = (clientX: number, clientY: number) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const ry = (px - 0.5) * maxTilt * 2;
    const rx = -(py - 0.5) * maxTilt * 2;
    setTilt({ rx, ry, gx: px * 100, gy: py * 100, active: true });
  };

  const reset = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div style={{ perspective: 1000 }} className="w-full flex justify-center">
      <div
        ref={cardRef}
        onPointerDown={(e) => updateFromPoint(e.clientX, e.clientY)}
        onPointerMove={(e) => {
          if (e.pointerType === 'mouse' || e.buttons > 0) {
            updateFromPoint(e.clientX, e.clientY);
          }
        }}
        onPointerLeave={reset}
        onPointerUp={reset}
        onPointerCancel={reset}
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale(${tilt.active ? 1.025 : 1})`,
          transition: tilt.active
            ? 'transform 90ms ease-out'
            : 'transform 480ms cubic-bezier(0.16, 1, 0.3, 1)',
          transformStyle: 'preserve-3d',
        }}
        className={`relative will-change-transform ${className}`}
      >
        {children}

        {/* Dynamic rose-gold holographic sheen following finger / cursor */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: tilt.active ? 0.62 : 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255, 240, 210, 0.42) 0%, rgba(255, 145, 205, 0.18) 34%, transparent 68%)`,
            mixBlendMode: 'screen',
          }}
        />
      </div>
    </div>
  );
}
