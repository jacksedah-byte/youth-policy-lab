/**
 * PolicyMap — interactive SVG maps built on real Natural Earth geography
 * (@svg-maps/world). The Africa view crops the same source paths to the
 * continent's bounding box, so both maps share identical, accurate geometry.
 *
 * Colour is used analytically, not decoratively:
 *   - forest/sage fill  → structured country record (covered)
 *   - violet fill       → partial record (fields verified, rest unavailable)
 *   - neutral grey      → no record yet ("Data unavailable")
 */
import { useMemo, useState } from "react";
import world from "@svg-maps/world";
import {
  AFRICA_IDS,
  RECORD_BY_ID,
  SUBREGION_IDS,
  REGION_ANCHORS,
  REGION_IDS,
  type CountryRecord,
  type PolicyStatus,
} from "@/lib/mapData";
import { cn } from "@/lib/utils";

/**
 * Approximate the visual centre of an SVG path by walking its coordinates.
 * Good enough for pin placement (pins anchor to a representative country).
 */
function pathCenter(path: string): { x: number; y: number } {
  const tokens = path.match(/[a-zA-Z]|-?\.?\d+(?:\.\d+)?(?:e-?\d+)?/g) ?? [];
  let cx = 0, cy = 0, sx = 0, sy = 0;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const upd = (x: number, y: number) => {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  };
  let i = 0;
  while (i < tokens.length) {
    const t = tokens[i];
    if (/[a-zA-Z]/.test(t)) i++;
    const nums: number[] = [];
    while (i < tokens.length && !/[a-zA-Z]/.test(tokens[i])) {
      nums.push(parseFloat(tokens[i]));
      i++;
    }
    if (!nums.length) continue;
    const lower = t.toLowerCase();
    const isRel = t === lower;
    if (lower === "m" || lower === "l") {
      for (let j = 0; j < nums.length; j += 2) {
        if (isRel || j > 0) { cx += nums[j]; cy += nums[j + 1]; }
        else { cx = nums[j]; cy = nums[j + 1]; }
        upd(cx, cy);
        if (lower === "m" && j === 0) { sx = cx; sy = cy; }
      }
    } else if (lower === "h") {
      for (const dx of nums) { cx += isRel ? dx : -cx + dx; upd(cx, cy); }
    } else if (lower === "v") {
      for (const dy of nums) { cy += isRel ? dy : -cy + dy; upd(cx, cy); }
    } else if (lower === "z") {
      cx = sx; cy = sy;
    } else {
      // Curves/arcs: use the segment's end point as an approximation.
      const ex = nums[nums.length - 2];
      const ey = nums[nums.length - 1];
      if (ex !== undefined && ey !== undefined) {
        if (isRel) { cx += ex; cy += ey; } else { cx = ex; cy = ey; }
        upd(cx, cy);
      }
    }
  }
  if (minX === Infinity) return { x: 0, y: 0 };
  return { x: (minX + maxX) / 2, y: (minY + maxY) / 2 };
}

/* ------------------------------------------------------------------ */
/* Africa crop — bounding box of all African country paths in the      */
/* source projection, with breathing room for islands.                 */
/* ------------------------------------------------------------------ */
const AFRICA_VIEWBOX = "400 344 242 274";

export type MapStatusFilter = "all" | "covered" | "partial";

const STATUS_FILL: Record<PolicyStatus, string> = {
  Implemented: "#173C35",
  Adopted: "#527A69",
  "Under consultation": "#625C83",
  Proposed: "#847aa9",
  Draft: "#625C83",
  "Under review": "#a99f8a",
  Expired: "#c9c4b6",
};

export interface PolicyMapProps {
  /** Hovering or selecting a country highlights it. */
  selectedId?: string | null;
  onCountryClick?: (record: CountryRecord | undefined, id: string) => void;
  className?: string;
  /** Interactive by default; disable for static thumbnails. */
  interactive?: boolean;
}

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

function availabilityOf(id: string): "covered" | "partial" | "unavailable" {
  return RECORD_BY_ID.get(id)?.availability ?? "unavailable";
}

function fillFor(id: string, filter: MapStatusFilter, hovered: boolean, selected: boolean): string {
  if (selected) return "#0F2A25";
  if (hovered) return "#2b5a4f";
  const avail = availabilityOf(id);
  if (filter === "covered" && avail !== "covered") return "#E7E7E2";
  if (avail === "covered") {
    const st = RECORD_BY_ID.get(id)?.policyStatus;
    return st ? STATUS_FILL[st] : "#527A69";
  }
  if (avail === "partial") return "#625C83";
  return "#E7E7E2";
}

function strokeFor(id: string, hovered: boolean, selected: boolean): string {
  if (selected || hovered) return "#0F2A25";
  return "#FCFBF8";
}

/* ------------------------------------------------------------------ */
/* Africa map                                                          */
/* ------------------------------------------------------------------ */

export function AfricaMap({
  selectedId = null,
  onCountryClick,
  className,
  interactive = true,
  subRegionHighlight,
}: PolicyMapProps & { subRegionHighlight?: string | null }) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [clickedId, setClickedId] = useState<string | null>(null);

  const africaLocations = useMemo(
    () => world.locations.filter((l) => AFRICA_IDS.has(l.id)),
    [],
  );

  const dimmed = useMemo(() => {
    if (!subRegionHighlight) return null;
    return new Set(
      Object.entries(SUBREGION_IDS)
        .filter(([name]) => name !== subRegionHighlight)
        .flatMap(([, ids]) => ids),
    );
  }, [subRegionHighlight]);

  const active = hoveredId ?? clickedId;
  const activeRecord = active ? RECORD_BY_ID.get(active) : undefined;

  function handleClick(id: string) {
    if (!interactive) return;
    setClickedId((prev) => (prev === id ? null : id));
    onCountryClick?.(RECORD_BY_ID.get(id), id);
  }

  return (
    <div className={cn("relative", className)}>
      <svg
        viewBox={AFRICA_VIEWBOX}
        role="img"
        aria-label="Map of Africa — youth policy records by country"
        className="h-auto w-full select-none"
      >
        {/* Ocean plate */}
        <rect
          x="394"
          y="338"
          width="254"
          height="286"
          rx="10"
          fill="#0F2A25"
        />
        {/* Graticule — meridians & parallels inside the ocean plate */}
        <g stroke="#F7F6F2" strokeOpacity="0.06" strokeWidth="0.5" fill="none">
          {[420, 440, 460, 480, 500, 520, 540, 560, 580, 600, 620].map((x) => (
            <line key={`v${x}`} x1={x} y1={338} x2={x} y2={624} />
          ))}
          {[360, 380, 400, 420, 440, 460, 480, 500, 520, 540, 560, 580, 600].map((y) => (
            <line key={`h${y}`} x1={394} y1={y} x2={648} y2={y} />
          ))}
          {/* Equator & tropics, slightly stronger */}
          <line x1="394" y1="438" x2="648" y2="438" strokeOpacity="0.12" strokeDasharray="3 2" />
          <line x1="394" y1="364" x2="648" y2="364" strokeOpacity="0.1" strokeDasharray="3 2" />
          <line x1="394" y1="512" x2="648" y2="512" strokeOpacity="0.1" strokeDasharray="3 2" />
        </g>
        <text x="403" y="348" fontSize="5.5" fill="#F7F6F2" opacity="0.35" fontFamily="JetBrains Mono, monospace">
          EQUATOR
        </text>

        <g>
          {africaLocations.map((loc) => {
            const isDimmed = dimmed?.has(loc.id) ?? false;
            return (
              <path
                key={loc.id}
                d={loc.path}
                fill={
                  isDimmed
                    ? "#16352e"
                    : fillFor(loc.id, "all", hoveredId === loc.id, (clickedId ?? selectedId) === loc.id)
                }
                stroke={isDimmed ? "#1c4038" : strokeFor(loc.id, hoveredId === loc.id, (clickedId ?? selectedId) === loc.id)}
                strokeWidth={hoveredId === loc.id ? 0.9 : 0.45}
                className={cn(
                  "transition-[fill,stroke,stroke-width] duration-150",
                  interactive && "cursor-pointer",
                  isDimmed && "opacity-60",
                )}
                onMouseEnter={() => interactive && setHoveredId(loc.id)}
                onMouseLeave={() => interactive && setHoveredId(null)}
                onClick={() => handleClick(loc.id)}
              >
                <title>{loc.name}</title>
              </path>
            );
          })}
        </g>
      </svg>

      {/* Readout card */}
      {interactive && (
        <div className="pointer-events-none absolute right-3 bottom-3 w-44 rounded-md border border-white/15 bg-[#0F2A25]/85 p-3 text-paper backdrop-blur-sm">
          {activeRecord ? (
            <>
              <p className="eyebrow text-sand/90">
                {activeRecord.subRegion ?? activeRecord.region}
              </p>
              <p className="mt-0.5 font-serif-display text-lg leading-tight">
                {activeRecord.name}
              </p>
              <p className="mt-1 text-[11px] leading-snug text-paper/70">
                {activeRecord.availability === "unavailable"
                  ? "Data unavailable — no verified record yet."
                  : `${activeRecord.policyStatus ?? "Record partial"} · updated ${
                      activeRecord.lastUpdated ?? "—"
                    }`}
              </p>
            </>
          ) : (
            <>
              <p className="eyebrow text-sand/90">Africa</p>
              <p className="mt-0.5 font-serif-display text-lg leading-tight">
                54 states tracked
              </p>
              <p className="mt-1 text-[11px] leading-snug text-paper/70">
                Hover a country for its youth-policy record.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* World map                                                           */
/* ------------------------------------------------------------------ */

export interface WorldMapProps extends PolicyMapProps {
  /** Regional filter — dims every other region. */
  activeRegion?: string | null;
}

export function WorldMap({
  selectedId = null,
  onCountryClick,
  className,
  interactive = true,
  activeRegion = null,
}: WorldMapProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [clickedId, setClickedId] = useState<string | null>(null);

  const regionOf = useMemo(() => {
    const m = new Map<string, string>();
    for (const r of RECORD_BY_ID.values()) m.set(r.id, r.region);
    for (const [region, ids] of Object.entries(REGION_IDS)) {
      for (const id of ids) if (!m.has(id)) m.set(id, region);
    }
    return m;
  }, []);

  function handleClick(id: string) {
    if (!interactive) return;
    setClickedId((prev) => (prev === id ? null : id));
    onCountryClick?.(RECORD_BY_ID.get(id), id);
  }

  return (
    <div className={cn("relative", className)}>
      <svg
        viewBox={world.viewBox}
        role="img"
        aria-label="World map — youth policy coverage across regions"
        className="h-auto w-full select-none"
      >
        <rect
          x="0"
          y="0"
          width="1010"
          height="666"
          rx="8"
          fill="#F1EFE8"
        />
        <g stroke="#111315" strokeOpacity="0.045" strokeWidth="0.5">
          {Array.from({ length: 19 }, (_, i) => (
            <line key={`wv${i}`} x1={(i + 1) * 50} y1={0} x2={(i + 1) * 50} y2={666} />
          ))}
          {Array.from({ length: 12 }, (_, i) => (
            <line key={`wh${i}`} x1={0} y1={(i + 1) * 50} x2={1010} y2={(i + 1) * 50} />
          ))}
        </g>
        <g>
          {world.locations.map((loc) => {
            const rec = RECORD_BY_ID.get(loc.id);
            const region = rec?.region ?? regionOf.get(loc.id);
            const isActiveRegion = !activeRegion || region === activeRegion || rec === undefined;
            const isRecord = Boolean(rec);
            const hovered = hoveredId === loc.id;
            const selected = (clickedId ?? selectedId) === loc.id;
            let fill: string;
            if (selected) fill = "#173C35";
            else if (hovered && isActiveRegion) fill = "#4a4568";
            else if (!isRecord || !isActiveRegion) fill = "#E2E0D7";
            else if (rec!.availability === "covered") fill = "#527A69";
            else fill = "#625C83";
            return (
              <path
                key={loc.id}
                d={loc.path}
                fill={fill}
                stroke={hovered || selected ? "#111315" : "#F7F6F2"}
                strokeWidth={hovered ? 1 : 0.4}
                opacity={isActiveRegion ? 1 : 0.45}
                className={cn(
                  "transition-[fill,opacity] duration-150",
                  interactive && isRecord && "cursor-pointer",
                )}
                onMouseEnter={() => interactive && setHoveredId(loc.id)}
                onMouseLeave={() => interactive && setHoveredId(null)}
                onClick={() => handleClick(loc.id)}
              >
                <title>{loc.name}</title>
              </path>
            );
          })}
        </g>

        {/* Regional pins — anchored to representative countries */}
        {Object.entries(REGION_ANCHORS).map(([region, anchorId]) => {
          const loc = world.locations.find((l) => l.id === anchorId);
          if (!loc) return null;
          const { x, y } = pathCenter(loc.path);
          const visible = !activeRegion || activeRegion === region;
          return (
            <g
              key={region}
              transform={`translate(${x} ${y})`}
              opacity={visible ? 1 : 0.25}
              className="pointer-events-none transition-opacity"
            >
              <circle r="3.4" fill="#625C83" stroke="#F7F6F2" strokeWidth="1.1" />
              <text
                x="0"
                y="-6"
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="600"
                fill="#173C35"
                fontFamily="Inter, sans-serif"
                letterSpacing="0.4"
                stroke="#F1EFE8"
                strokeWidth="2.4"
                paintOrder="stroke"
              >
                {region.replace("Latin America & Caribbean", "Latin America")}
              </text>
            </g>
          );
        })}
      </svg>

      {interactive && (
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block size-2.5 rounded-[2px] bg-sage" />
            Structured record
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block size-2.5 rounded-[2px] bg-violet" />
            Partial record
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block size-2.5 rounded-[2px] bg-[#E2E0D7]" />
            No record yet
          </span>
          <span className="ml-auto hidden sm:inline num text-[10px] tracking-wide uppercase">
            Natural Earth · CC-BY
          </span>
        </div>
      )}
    </div>
  );
}
