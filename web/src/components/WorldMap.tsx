import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { geoArea, geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import world from "world-atlas/countries-50m.json";
import { cn } from "@/lib/utils";

const W = 960;
const H = 500;

/** User zoom on top of the base view: scale, and pan of the view centre in map units. */
export interface Zoom {
  k: number;
  px: number;
  py: number;
}
export const NO_ZOOM: Zoom = { k: 1, px: 0, py: 0 };
export const MAX_ZOOM = 8;

type Extent = number[];
/** Limits a zoom: scale between minK and MAX_ZOOM, and the view kept over the map (inside it when smaller, centred on it when larger). */
function clampZoom(z: Zoom, [bx, by, bw, bh]: number[], ex: Extent, ey: Extent, minK: number): Zoom {
  const k = Math.min(MAX_ZOOM, Math.max(minK, z.k));
  const place = (centre: number, size: number, [lo, hi]: Extent) =>
    size >= hi - lo ? (lo + hi) / 2 : Math.min(hi - size / 2, Math.max(lo + size / 2, centre));
  const cx = place(bx + bw / 2 + z.px, bw / k, ex);
  const cy = place(by + bh / 2 + z.py, bh / k, ey);
  return { k, px: cx - bx - bw / 2, py: cy - by - bh / 2 };
}

interface Props {
  covered: Set<string>;
  highlighted?: string | null;
  selected?: Set<string>;
  /** Zoom to this country (its largest landmass). */
  focus?: string | null;
  /** Width / height of the box the map is drawn in, so the zoom fills it. */
  aspect?: number;
  /** Share of the width (0 to 1) covered on the right by a panel; the zoomed country is centred in the rest. */
  inset?: number;
  /** Share of the height covered at the bottom by a sheet (phones). */
  insetBottom?: number;
  /** Trim the empty polar bands, for a wide landing map. */
  crop?: boolean;
  /** Zoom with the wheel or pinch (eased), pan by dragging. Controlled: the parent owns the state. */
  zoom?: Zoom;
  onZoom?: (z: Zoom) => void;
  /** Reports the smallest scale allowed (below 1 when a country is in focus, so the user can zoom out to the world). */
  onMinZoom?: (k: number) => void;
  onHover?: (id: string | null) => void;
  onSelect?: (id: string) => void;
  className?: string;
}

/* Flat grey land, no labels; covered countries in orange. */
export function WorldMap({ covered, highlighted, selected, focus, aspect, inset = 0, insetBottom = 0, crop, zoom = NO_ZOOM, onZoom, onMinZoom, onHover, onSelect, className }: Props) {
  const { shapes, boxes, west, east } = useMemo(() => {
    const topo = world as unknown as Topology;
    const fc = feature(topo, topo.objects.countries) as unknown as GeoJSON.FeatureCollection;
    const projection = geoNaturalEarth1().fitExtent(
      [
        [8, 8],
        [W - 8, H - 8],
      ],
      { type: "Sphere" } as never,
    );
    const path = geoPath(projection);
    const boxes: Record<string, [[number, number], [number, number]]> = {};
    const shapes = fc.features
      .filter((f) => f.id !== undefined && f.id !== "010") // Antarctica; features without an ISO id
      .map((f) => {
        const id = String(f.id).padStart(3, "0");
        let main: GeoJSON.Feature = f;
        if (f.geometry.type === "MultiPolygon") {
          const best = f.geometry.coordinates
            .map((coordinates) => ({ type: "Polygon", coordinates }) as GeoJSON.Polygon)
            .sort((a, b) => geoArea(b) - geoArea(a))[0];
          main = { type: "Feature", properties: {}, geometry: best };
        }
        boxes[id] = path.bounds(main) as [[number, number], [number, number]];
        return { id, d: path(f) ?? "", box: boxes[id] };
      });
    // Land edges for the crop: Alaska on the west, New Zealand on the east, so the map touches both sides of its container.
    const polys = (id: string) => {
      const f = fc.features.find((x) => String(x.id).padStart(3, "0") === id)!;
      const g = f.geometry as GeoJSON.Polygon | GeoJSON.MultiPolygon;
      const list = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
      return list.map((coordinates) => path.bounds({ type: "Polygon", coordinates } as GeoJSON.Polygon));
    };
    const west = Math.min(...polys("840").filter((b) => b[1][0] - b[0][0] > 15 && b[0][0] < W / 2) // skip the tiny Aleutian islands
        .map((b) => b[0][0]));
    const east = Math.max(...polys("554").map((b) => b[1][0]));
    return { shapes, boxes, west, east };
  }, []);

  let base = crop ? [west, 12, east - west, 424] : [0, 0, W, H];
  const b = focus ? boxes[focus] : null;
  if (b) {
    const ar = aspect ?? W / H;
    const cx = (b[0][0] + b[1][0]) / 2;
    const cy = (b[0][1] + b[1][1]) / 2;
    let h = Math.max((b[1][1] - b[0][1]) * 2.2, 60);
    let w = h * ar;
    if (w * (1 - inset) < (b[1][0] - b[0][0]) * 1.8) {
      w = ((b[1][0] - b[0][0]) * 1.8) / (1 - inset);
      h = w / ar;
    }
    base = [cx - ((1 - inset) * w) / 2, cy - ((1 - insetBottom) * h) / 2, w, h];
  }
  const [bx, by, bw, bh] = base;
  // The land the user may roam over, and how far they may zoom out: with a country in focus the whole map, otherwise the first view.
  const ex = crop ? [west, east] : [0, W];
  const ey = crop ? [12, 436] : [0, H];
  const minK = focus ? Math.min(1, bw / (ex[1] - ex[0]), bh / (ey[1] - ey[0])) : 1;
  const zc = clampZoom(zoom, base, ex, ey, minK); // also catches buttons and a changed window size
  const vw = bw / zc.k;
  const vh = bh / zc.k;
  const vx = bx + (bw - vw) / 2 + zc.px;
  const vy = by + (bh - vh) / 2 + zc.py;
  const viewBox = `${vx} ${vy} ${vw} ${vh}`;

  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  useEffect(() => onMinZoom?.(minK), [minK]); // eslint-disable-line react-hooks/exhaustive-deps
  // Latest values for the wheel listener, which is attached once.
  const live = useRef({ zoom: zc, vx, vy, vw, vh, bx, by, bw, bh, onZoom, minK });
  live.current = { zoom: zc, vx, vy, vw, vh, bx, by, bw, bh, onZoom, minK };

  // Changing the focused country (or leaving it) glides the view there with ease-in-out. Anything else, like the user zooming or the window resizing, applies at once.
  const shown = useRef<number[] | null>(null);
  const lastFocus = useRef<string | null | undefined>(undefined);
  const glide = useRef(0);
  useLayoutEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const to = [vx, vy, vw, vh];
    const from = shown.current;
    const changed = lastFocus.current !== undefined && lastFocus.current !== (focus ?? null);
    lastFocus.current = focus ?? null;
    cancelAnimationFrame(glide.current);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!changed || !from || reduce) {
      shown.current = to;
      return;
    }
    const show = (v: number[]) => {
      shown.current = v;
      el.setAttribute("viewBox", v.join(" "));
    };
    show(from); // React has just written the target; start from where the view was
    const t0 = performance.now();
    const DURATION = 900;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / DURATION);
      const s = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; // ease-in-out
      const ln = (a: number, b: number) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * s);
      const w = ln(from[2], to[2]);
      const h = ln(from[3], to[3]);
      // the centre follows the zoom progress, so the move feels even whether it zooms in, out or just pans
      const f = Math.abs(from[2] - to[2]) > 1e-6 ? (from[2] - w) / (from[2] - to[2]) : s;
      const cx = from[0] + from[2] / 2 + (to[0] + to[2] / 2 - from[0] - from[2] / 2) * f;
      const cy = from[1] + from[3] / 2 + (to[1] + to[3] / 2 - from[1] - from[3] / 2) * f;
      show(p < 1 ? [cx - w / 2, cy - h / 2, w, h] : to);
      if (p < 1) glide.current = requestAnimationFrame(step);
    };
    glide.current = requestAnimationFrame(step);
  }, [vx, vy, vw, vh, focus]);
  useEffect(() => () => cancelAnimationFrame(glide.current), []);
  // Reads the latest view through the live ref, so the wheel listener (attached once) never clamps against a stale view.
  const clamp = (z: Zoom): Zoom => {
    const m = live.current;
    return clampZoom(z, [m.bx, m.by, m.bw, m.bh], ex, ey, m.minK);
  };

  useEffect(() => {
    const el = svgRef.current;
    if (!el || !onZoom) return;
    // Wheel input sets a target scale; a frame loop eases towards it around the cursor, so zooming feels smooth.
    let raf = 0;
    let target = 1;
    let cur = 1;
    let anchor = { x: 0, y: 0, fx: 0.5, fy: 0.5 };
    const frame = () => {
      const m = live.current;
      cur += (target - cur) * 0.2;
      if (Math.abs(target - cur) < 0.002) cur = target;
      const w2 = m.bw / cur;
      const h2 = m.bh / cur;
      const x2 = anchor.x - anchor.fx * w2;
      const y2 = anchor.y - anchor.fy * h2;
      if (cur <= 1 && m.minK >= 1) m.onZoom?.(NO_ZOOM);
      else m.onZoom?.(clamp({ k: cur, px: x2 - (m.bx + (m.bw - w2) / 2), py: y2 - (m.by + (m.bh - h2) / 2) }));
      raf = cur === target ? 0 : requestAnimationFrame(frame);
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const m = live.current;
      const ctm = el.getScreenCTM();
      if (!ctm || !m.onZoom) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      if (!raf) cur = target = m.zoom.k;
      target = Math.min(MAX_ZOOM, Math.max(m.minK, target * Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.002))));
      anchor = { x: p.x, y: p.y, fx: (p.x - m.vx) / m.vw, fy: (p.y - m.vy) / m.vh };
      if (!raf) raf = requestAnimationFrame(frame);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("wheel", onWheel);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!onZoom]);

  const hit = shapes.filter((s) => covered.has(s.id));

  return (
    <svg
      ref={svgRef}
      viewBox={viewBox}
      style={onZoom ? { touchAction: "pan-y" } : undefined}
      className={cn("h-auto w-full select-none", onZoom && (zc.k > 1 || minK < 1) && "cursor-grab active:cursor-grabbing", className)}
      onPointerDown={(e) => {
        if (onZoom && e.button === 0) drag.current = { x: e.clientX, y: e.clientY, moved: false };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        const ctm = svgRef.current?.getScreenCTM();
        if (!d || !ctm || !onZoom || e.buttons !== 1) return;
        if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
        d.moved = true;
        if (zc.k <= 1 && minK >= 1) return;
        onZoom(clamp({ ...zc, px: zc.px - (e.clientX - d.x) / ctm.a, py: zc.py - (e.clientY - d.y) / ctm.d }));
        d.x = e.clientX;
        d.y = e.clientY;
      }}
      onPointerUp={() => setTimeout(() => (drag.current = null))}
      onPointerLeave={() => (drag.current = null)}
      onClickCapture={(e) => {
        if (drag.current?.moved) e.stopPropagation(); // a drag is not a click
      }}
      role="img"
      aria-label="World map. Countries with RTK networks are highlighted in orange."
    >
      {shapes.map(({ id, d, box }, i) => {
        const on = covered.has(id);
        const hot = highlighted === id || selected?.has(id);
        const dim = on && !hot && (selected?.size ?? 0) > 0;
        return (
          <path
            key={`${id}-${i}`}
            d={d}
            data-id={id}
            data-box={box.flat().join(",")}
            className={cn(
              "stroke-background transition-colors",
              on ? "" : "fill-land",
              on && (hot ? "fill-accent-text" : dim ? "fill-primary/35" : "fill-primary"),
            )}
            strokeWidth={0.6}
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
      {/* Invisible, wider click targets on top: small countries are easy to hit and never hidden by a neighbour. */}
      {hit.map(({ id, d }) => (
        <path
          key={`hit-${id}`}
          d={d}
          fill="transparent"
          stroke="transparent"
          strokeWidth={14}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          pointerEvents="all"
          className="cursor-pointer"
          onMouseEnter={() => onHover?.(id)}
          onMouseLeave={() => onHover?.(null)}
          onClick={() => onSelect?.(id)}
        />
      ))}
    </svg>
  );
}
