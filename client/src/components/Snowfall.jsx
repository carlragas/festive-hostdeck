import { useMemo } from 'react';

export default function Snowfall({ count = 24 }) {
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        size: `${8 + (i % 4) * 4}px`,
        duration: `${10 + (i % 8) * 2.2}s`,
        delay: `${-(i * 1.3)}s`,
      })),
    [count]
  );

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
      {flakes.map((f) => (
        <span
          key={f.id}
          className="snowflake"
          style={{
            left: f.left,
            fontSize: f.size,
            animationDuration: f.duration,
            animationDelay: f.delay,
          }}
        >
          ❄
        </span>
      ))}
    </div>
  );
}
