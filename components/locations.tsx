'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState } from 'react';

const circuits = [
  {
    name: 'Halcyon City',
    art: 'city',
    alt: 'A sky train winds between rain-soaked neon towers.',
    detail: 'Wet streets • City sprint',
  },
  {
    name: 'Neon Skyway',
    art: 'skyway',
    alt: 'An elevated highway with pink and blue racing lines.',
    detail: 'High altitude • Speed circuit',
  },
  {
    name: 'Ion Tunnel',
    art: 'tunnel',
    alt: 'A luminous tunnel of violet and cyan accelerator rings.',
    detail: 'Zero gravity • Time trial',
  },
  {
    name: 'The Drift',
    art: 'orbit',
    alt: 'An orbital speedway crosses an asteroid belt at sunrise.',
    detail: 'Deep space • Endurance',
  },
];

export function Locations() {
  const [current, select] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const move = (step: number) => select((i) => (i + step + circuits.length) % circuits.length);
  const location = circuits[current];
  return (
    <section
      className="locations frame"
      id="locations"
      aria-labelledby="location-title"
      aria-roledescription="carousel"
    >
      <div className="section-row" data-reveal>
        <div>
          <p className="eyebrow">
            03 <span /> Circuit atlas
          </p>
          <h2 id="location-title">New locations</h2>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            className="square"
            aria-label="Previous location"
            onClick={() => move(-1)}
          >
            <ArrowLeft />
          </button>
          <button type="button" className="square" aria-label="Next location" onClick={() => move(1)}>
            <ArrowRight />
          </button>
        </div>
      </div>
      <div
        className="panorama"
        onTouchStart={(e) => {
          const finger = e.touches[0];
          touch.current = { x: finger.clientX, y: finger.clientY };
        }}
        onTouchEnd={(e) => {
          if (!touch.current) return;
          const dx = e.changedTouches[0].clientX - touch.current.x;
          const dy = e.changedTouches[0].clientY - touch.current.y;
          if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) move(dx < 0 ? 1 : -1);
          touch.current = null;
        }}
      >
        {circuits.map((circuit, i) => (
          <Image
            key={circuit.art}
            src={'/art/' + circuit.art + '.webp'}
            fill
            unoptimized
            loading="lazy"
            className="object-cover"
            alt={circuit.alt}
            aria-hidden={current !== i}
          />
        ))}
        <div className="location-caption" aria-live="polite" aria-atomic="true">
          <p>{location.detail}</p>
          <h3 key={current}>{location.name}</h3>
        </div>
        <div className="selectors">
          {circuits.map((item, i) => (
            <button
              key={item.art}
              type="button"
              aria-label={'Show ' + item.name}
              aria-pressed={current === i}
              onClick={() => select(i)}
            >
              0{i + 1}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
