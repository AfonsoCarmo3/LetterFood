"use client";

import type { RestaurantItem } from "@/data/catalogData";

/**
 * Schematic map of Portugal (islands in insets) with one pin per city (size = number of
 * partner restaurants). Equirectangular projection, x scaled by cos(39.5°).
 * Clicking a pin selects that city; clicking it again clears the filter.
 */

const LNG_MIN = -9.7;
const LAT_MAX = 42.25;
const X_SCALE = 77; // px per degree of longitude
const Y_SCALE = 100; // px per degree of latitude

const project = (lng: number, lat: number) => ({
  x: (lng - LNG_MIN) * X_SCALE,
  y: (LAT_MAX - lat) * Y_SCALE,
});

// Simplified mainland outline (lng, lat), clockwise from the Minho river mouth.
const OUTLINE: [number, number][] = [
  [-8.87, 41.87],
  [-8.65, 42.05],
  [-8.2, 42.15],
  [-7.9, 41.88],
  [-7.4, 41.85],
  [-7.2, 41.98],
  [-6.6, 41.95],
  [-6.2, 41.6],
  [-6.9, 41.0],
  [-6.8, 40.6],
  [-6.85, 40.25],
  [-7.0, 39.67],
  [-7.53, 39.66],
  [-7.0, 39.0],
  [-7.16, 38.88],
  [-7.3, 38.45],
  [-6.98, 38.13],
  [-7.25, 37.9],
  [-7.5, 37.55],
  [-7.4, 37.18],
  [-7.9, 37.0],
  [-8.3, 37.08],
  [-8.65, 37.1],
  [-8.99, 37.02],
  [-8.8, 37.4],
  [-8.8, 37.95],
  [-8.9, 38.48],
  [-9.2, 38.42],
  [-9.2, 38.68],
  [-9.5, 38.75],
  [-9.42, 39.0],
  [-9.38, 39.36],
  [-9.05, 39.6],
  [-8.87, 40.15],
  [-8.73, 40.64],
  [-8.67, 41.15],
  [-8.78, 41.55],
];

const OUTLINE_PATH =
  OUTLINE.map(([lng, lat], i) => {
    const { x, y } = project(lng, lat);
    return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ") + " Z";

/** The islands are drawn in small boxes over the ocean, west of the Alentejo coast. */
const ISLAND_INSETS = [
  { name: "Açores", minLng: -32, maxLng: -20, box: { x: 4, y: 392, w: 50, h: 60 } },
  { name: "Madeira", minLng: -20, maxLng: -14, box: { x: 4, y: 462, w: 50, h: 60 } },
];

function placePin(lng: number, lat: number) {
  const inset = ISLAND_INSETS.find((i) => lng >= i.minLng && lng < i.maxLng);
  if (!inset) return project(lng, lat);
  return { x: inset.box.x + inset.box.w / 2, y: inset.box.y + inset.box.h / 2 + 6 };
}

interface CityPin {
  city: string;
  count: number;
  x: number;
  y: number;
}

function toCityPins(restaurants: RestaurantItem[]): CityPin[] {
  const byCity = new Map<string, RestaurantItem[]>();
  for (const r of restaurants) byCity.set(r.city, [...(byCity.get(r.city) ?? []), r]);
  return [...byCity.entries()].map(([city, items]) => {
    const lat = items.reduce((s, r) => s + r.lat, 0) / items.length;
    const lng = items.reduce((s, r) => s + r.lng, 0) / items.length;
    return { city, count: items.length, ...placePin(lng, lat) };
  });
}

interface PortugalMapProps {
  restaurants: RestaurantItem[];
  selectedCity: string;
  onSelectCity: (city: string) => void;
}

export function PortugalMap({ restaurants, selectedCity, onSelectCity }: PortugalMapProps) {
  // Big pins first so nearby small ones (Porto / Matosinhos) stay clickable on top.
  const pins = toCityPins(restaurants).sort((a, b) => b.count - a.count);

  return (
    <figure className="bg-[#242328] border border-white/10 rounded-2xl p-4">
      <figcaption className="text-sm font-semibold text-white mb-1">Mapa de parceiros</figcaption>
      <p className="text-xs text-zinc-400 mb-3">
        Passa o rato pelos pontos e carrega numa cidade para filtrar.
      </p>
      <svg
        viewBox="0 0 290 540"
        className="w-full max-w-[260px] mx-auto h-auto"
        role="group"
        aria-label="Mapa esquemático de Portugal com restaurantes por cidade"
      >
        <path d={OUTLINE_PATH} className="fill-white/5 stroke-white/25" strokeWidth={1.5} />
        {ISLAND_INSETS.map(({ name, box }) => (
          <g key={name} aria-hidden="true">
            <rect
              x={box.x}
              y={box.y}
              width={box.w}
              height={box.h}
              rx={8}
              className="fill-white/[0.03] stroke-white/20"
              strokeDasharray="3 3"
            />
            <text
              x={box.x + box.w / 2}
              y={box.y + 12}
              textAnchor="middle"
              className="fill-zinc-500 text-[9px] font-semibold uppercase tracking-wider"
            >
              {name}
            </text>
          </g>
        ))}
        {pins.map((pin) => {
          const selected = selectedCity === pin.city;
          const radius = 5 + pin.count * 1.5;
          // Labels go left of pins in the east half so they stay inside the map.
          const labelLeft = pin.x > 150;
          return (
            <g
              key={pin.city}
              role="button"
              tabIndex={0}
              aria-pressed={selected}
              aria-label={`${pin.city}: ${pin.count} ${pin.count === 1 ? "restaurante" : "restaurantes"}`}
              onClick={() => onSelectCity(selected ? "all" : pin.city)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectCity(selected ? "all" : pin.city);
                }
              }}
              className="cursor-pointer focus:outline-none group"
            >
              <title>{`${pin.city}: ${pin.count} ${pin.count === 1 ? "restaurante" : "restaurantes"}`}</title>
              {/* Larger invisible hit target */}
              <circle cx={pin.x} cy={pin.y} r={radius + 10} fill="transparent" />
              <circle
                cx={pin.x}
                cy={pin.y}
                r={radius}
                className={`transition-colors stroke-[#2F2E33] ${
                  selected ? "fill-[#00E054]" : "fill-[#FF6B4A] group-hover:fill-[#ff8a6e]"
                } group-focus-visible:stroke-white`}
                strokeWidth={2}
              />
              <text
                x={labelLeft ? pin.x - radius - 5 : pin.x + radius + 5}
                y={pin.y + 4}
                textAnchor={labelLeft ? "end" : "start"}
                paintOrder="stroke"
                className={`fill-white stroke-[#242328] text-[13px] font-semibold pointer-events-none transition-opacity ${
                  selected
                    ? "opacity-100"
                    : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                }`}
                strokeWidth={4}
              >
                {pin.city} ({pin.count})
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
