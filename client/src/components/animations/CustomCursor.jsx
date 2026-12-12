import { useEffect, useState } from 'react';
import { useUIStore } from '../../stores/uiStore';

export default function CustomCursor() {
  const cursorText = useUIStore((s) => s.cursorText);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch) return;
    setEnabled(true);

    const onMove = (e) => {
      setPos({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  if (!enabled) return null;

  return (
    <div
      className="pointer-events-none fixed top-0 left-0 z-[90] hidden lg:block transition-transform duration-100 ease-out"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
      }}
    >
      {/* Outer champagne-gold ring */}
      <div
        className={`-translate-x-1/2 -translate-y-1/2 rounded-full border border-[#C5A46D] flex items-center justify-center transition-all duration-200 ${
          cursorText
            ? 'h-16 w-16 bg-[#641C34]/90 border-[#C5A46D]'
            : 'h-7 w-7 bg-transparent'
        }`}
      >
        {cursorText ? (
          <span className="font-ui text-[9px] font-semibold tracking-[0.2em] text-[#FFFBF4]">
            {cursorText}
          </span>
        ) : (
          <div className="h-1.5 w-1.5 rounded-full bg-[#641C34]" />
        )}
      </div>
    </div>
  );
}
