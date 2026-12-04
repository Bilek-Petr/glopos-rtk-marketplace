import { useEffect, useMemo, useRef, useState } from "react";
import { Map as MapIcon, List, Minus, Plus, Search, X } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MAX_ZOOM, NO_ZOOM, WorldMap, type Zoom } from "@/components/WorldMap";
import { NetworkGroups } from "@/components/NetworkGroups";
import { countries } from "@/data/countries";
import { networks } from "@/data/networks";
import { cn } from "@/lib/utils";
import { cameFromLanding } from "@/lib/transition";

type View = "map" | "list";
const PANEL = 480; // px, width of the side panel on large screens

export default function Browse({ initialCountry }: { initialCountry?: string }) {
  const [view, setView] = useState<View>("map");
  // Map view shows one country in the side panel; List view can filter by several.
  const [country, setCountry] = useState<string | null>(initialCountry ?? null);
  const [selected, setSelected] = useState<Set<string>>(() => new Set(initialCountry ? [initialCountry] : []));
  const [hover, setHover] = useState<string | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<Zoom>(NO_ZOOM);
  const [minZoom, setMinZoom] = useState(1); // below 1 while a country is in focus, so you can zoom out to the world
  const [query, setQuery] = useState("");
  const [box, setBox] = useState({ w: 1200, h: 600 });
  // Arriving from the landing animation: the map is already where it ends up (the landing page leaves room for this header), so the header only fades in and the panel follows quickly.
  const [entered] = useState(cameFromLanding);
  const [shown, setShown] = useState(!entered);
  useEffect(() => {
    if (!entered) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    return () => cancelAnimationFrame(id);
  }, [entered]);
  const wrapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const covered = useMemo(() => new Set(countries.map((c) => c.id)), []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setBox({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, [view]);

  // A new country gets its own framing, so the zoom resets in the same step as the selection.
  const pick = (id: string | null) => {
    setCountry(id);
    setZoom(NO_ZOOM);
  };

  useEffect(() => {
    if (country) panelRef.current?.focus({ preventScroll: true }); // focusing the off-screen panel must not scroll the map box
  }, [country]);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const q = query.trim().toLowerCase();
  const listItems = networks.filter(
    (n) =>
      (selected.size === 0 || selected.has(n.country)) &&
      (!q || n.name.toLowerCase().includes(q) || n.operator.toLowerCase().includes(q)),
  );
  const current = countries.find((c) => c.id === country);
  const panelItems = networks.filter((n) => n.country === country);
  const hovered = countries.find((c) => c.id === hover);
  const wide = box.w >= 1024; // side panel on large screens, bottom sheet below
  const inset = country && wide ? Math.min((PANEL + 32) / box.w, 0.5) : 0;

  return (
    <div className={cn("flex flex-col", view === "map" ? "h-[100svh] min-h-[46rem]" : "min-h-screen")}>
      <Header />
      <main className={cn("mx-auto flex w-full flex-1 flex-col", view === "map" ? "min-h-0 pb-2" : "pb-12")}>
        <div className={cn("mx-auto w-full max-w-[1440px] px-4 transition-opacity duration-500 ease-out sm:px-8", shown ? "opacity-100" : "opacity-0")}>
        {/* HEAD_MIN is the height the landing page leaves for this block, so the two pages line up. */}
        <div className={cn("flex flex-wrap items-start justify-between gap-4 pb-10 pt-2", view === "map" && "min-h-[7.5rem]")}>
          <div>
            <h1 className="text-heading">Find providers</h1>
            {view === "map" && <p className="mt-1 text-body text-muted-foreground">Select a country on the map to see its providers.</p>}
          </div>
          <div role="group" aria-label="View" className="inline-flex rounded-full bg-card p-1 shadow-soft">
            {(
              [
                ["map", "Map", MapIcon],
                ["list", "List", List],
              ] as const
            ).map(([v, label, Icon]) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-full px-4 text-small font-medium transition-colors",
                  view === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        </div>
        </div>

        {view === "map" ? (
          <div
            ref={wrapRef}
            className="relative mx-auto w-[calc(100%-2rem)] max-w-[86rem] sm:w-[calc(100%-4rem)] min-h-[28rem] flex-1 overflow-hidden rounded-lg"
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") pick(null);
            }}
          >
            <WorldMap
              crop
              className="h-full w-full"
              covered={covered}
              selected={new Set(country ? [country] : [])}
              highlighted={hover}
              focus={country}
              aspect={box.w / box.h}
              inset={inset}
              insetBottom={country && !wide ? 0.64 : 0}
              zoom={zoom}
              onZoom={setZoom}
              onMinZoom={setMinZoom}
              onHover={setHover}
              onSelect={(id) => pick(id === country ? null : id)}
            />
            <div role="group" aria-label="Zoom" className="absolute bottom-4 left-4 z-10 flex flex-col rounded-full bg-card p-1 shadow-soft">
              {(
                [
                  ["Zoom in", Plus, () => setZoom((z) => ({ ...z, k: Math.min(MAX_ZOOM, z.k * 1.6) })), zoom.k >= MAX_ZOOM],
                  ["Zoom out", Minus, () => setZoom((z) => (minZoom >= 1 && z.k / 1.6 < 1.1 ? NO_ZOOM : { ...z, k: Math.max(minZoom, z.k / 1.6) })), zoom.k <= minZoom * 1.001],
                ] as const
              ).map(([label, Icon, run, off]) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  disabled={off}
                  onClick={run}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted disabled:text-muted-foreground disabled:opacity-50 disabled:hover:bg-transparent"
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </button>
              ))}
            </div>
            {hovered && hovered.id !== country && (
              <div
                className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+16px)] rounded-md bg-card px-4 py-3 shadow-lifted"
                style={{ left: pos.x, top: pos.y }}
                role="status"
              >
                <div className="text-caption uppercase tracking-wider text-accent-text">{hovered.name}</div>
                <div className="text-small">
                  {hovered.networks} {hovered.networks === 1 ? "network" : "networks"}
                </div>
              </div>
            )}

            {current && (
              <aside
                ref={panelRef}
                style={{ animationDuration: "450ms", animationDelay: entered ? "250ms" : "550ms", animationTimingFunction: "ease-in-out", animationFillMode: "both" }}
                tabIndex={-1}
                aria-label={`Providers in ${current.name}`}
                className="fixed inset-x-0 bottom-0 z-30 flex max-h-[70svh] flex-col rounded-t-lg bg-card shadow-lifted outline-none max-lg:animate-slide-in-up lg:absolute lg:inset-y-0 lg:left-auto lg:right-0 lg:max-h-none lg:w-[30rem] lg:rounded-lg lg:animate-slide-in-right"
              >
                <div className="flex items-center gap-3 p-6 pb-4">
                  <span className={`fi fis fi-${current.flag} shrink-0 rounded-full text-[28px]`} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <h2 className="text-subheading">{current.name}</h2>
                    <p className="text-small text-muted-foreground">
                      {panelItems.length} {panelItems.length === 1 ? "provider" : "providers"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => pick(null)}
                    aria-label="Close"
                    className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
                <div key={country} className="overflow-y-auto px-6 pb-6">
                  <NetworkGroups items={panelItems} contained />
                </div>
              </aside>
            )}
          </div>
        ) : (
          <>
            <div className="mx-auto mb-6 grid w-full max-w-[1440px] gap-4 px-4 sm:px-8">
              <label className="relative block">
                <span className="sr-only">Search providers</span>
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by network or provider"
                  className="h-12 w-full rounded-full border border-input bg-card pl-11 pr-4 text-small placeholder:text-muted-foreground"
                />
              </label>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Countries">
                {countries.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={selected.has(c.id)}
                    onClick={() => toggle(c.id)}
                    className={cn(
                      "inline-flex h-9 items-center gap-2 rounded-full px-3 text-small shadow-soft transition-colors",
                      selected.has(c.id) ? "bg-primary text-primary-foreground" : "bg-card hover:bg-accent",
                    )}
                  >
                    <span className={`fi fis fi-${c.flag} shrink-0 rounded-full text-[18px]`} aria-hidden="true" />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-8">
              {selected.size >= 1 && listItems.length > 0 ? (
                // Countries picked: one section per country, so it is clear what belongs to what.
                <div className="grid grid-cols-1 gap-12">
                  {countries
                    .filter((c) => selected.has(c.id))
                    .map((c) => {
                      const items = listItems.filter((n) => n.country === c.id);
                      if (items.length === 0) return null;
                      return (
                        <section key={c.id} aria-label={c.name}>
                          <div className="mb-4 flex items-center gap-3">
                            <span className={`fi fis fi-${c.flag} shrink-0 rounded-full text-[28px]`} aria-hidden="true" />
                            <h2 className="text-heading">{c.name}</h2>
                          </div>
                          <NetworkGroups items={items} columns contained externalTone="bg-muted" />
                        </section>
                      );
                    })}
                </div>
              ) : (
                <NetworkGroups items={listItems} showCountry columns contained externalTone="bg-muted" />
              )}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
