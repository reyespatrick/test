'use client';

import { useRef, useState } from 'react';

interface BeforeAfterProps {
  beforeUrl: string;
  afterUrl: string;
  alt: string;
}

/**
 * Comparateur avant/après : deux photos superposées, révélées par un curseur.
 *
 * C'est l'élément central des pages de chantier — celui qui doit donner envie
 * d'appeler l'artisan. Le curseur est un `input[type=range]` natif, ce qui rend
 * le composant utilisable au clavier et correctement annoncé par les lecteurs
 * d'écran, sans dépendance externe.
 */
export function BeforeAfter({ beforeUrl, afterUrl, alt }: BeforeAfterProps) {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={containerRef}
      className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-slate-100 select-none"
    >
      {/* Photo « après » en fond, visible sur toute la surface. */}
      <img
        src={afterUrl}
        alt={`${alt} — après travaux`}
        className="absolute inset-0 h-full w-full object-cover"
        draggable={false}
      />

      {/* Photo « avant » rognée à la position du curseur. */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeUrl}
          alt={`${alt} — avant travaux`}
          className="h-full w-full object-cover"
          draggable={false}
        />
      </div>

      <div
        className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_6px_rgba(0,0,0,0.5)]"
        style={{ left: `${position}%` }}
      />

      <input
        type="range"
        min={0}
        max={100}
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        aria-label={`Comparer avant et après : ${alt}`}
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />

      <span className="pointer-events-none absolute bottom-3 left-3 rounded bg-black/60 px-2 py-1 text-xs font-medium text-white">
        Avant
      </span>
      <span className="pointer-events-none absolute right-3 bottom-3 rounded bg-black/60 px-2 py-1 text-xs font-medium text-white">
        Après
      </span>
    </div>
  );
}
