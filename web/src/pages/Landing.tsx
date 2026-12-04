import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StatCard } from "@/components/StatCard";
import { WorldMap } from "@/components/WorldMap";
import { CountryCombobox } from "@/components/CountryCombobox";
import { CountryList } from "@/components/CountryList";
import { countries, totals } from "@/data/countries";
import { cn } from "@/lib/utils";
import { markLeavingLanding } from "@/lib/transition";

const LEAVE_MS = 900;
const HEAD_MIN = 7.5; // rem, the height of the title row on Browse (kept in step with Browse.tsx)

export default function Landing() {
  const [hover, setHover] = useState<string | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [pick, setPick] = useState("");
  const [src, setSrc] = useState<"map" | "list">("map");
  const mapRef = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  // Set when the visitor chooses where to go: the title and search fold away, the map grows and zooms, then the page changes.
  const [leaving, setLeaving] = useState<{ aspect: number; inset: number; foot: number; focus?: string } | null>(null);
  const covered = useMemo(() => new Set(countries.map((c) => c.id)), []);
  const hovered = countries.find((c) => c.id === hover);

  // Hovering a list item: put the card above that country (top of its main landmass).
  useLayoutEffect(() => {
    if (src !== "list" || !hover || !mapRef.current) return;
    const svg = mapRef.current.querySelector("svg");
    const path = svg?.querySelector<SVGPathElement>(`[data-id="${hover}"]`);
    const m = svg?.getScreenCTM();
    if (!svg || !path || !m) return;
    const [x0, y0, x1] = path.dataset.box!.split(",").map(Number);
    const pt = svg.createSVGPoint();
    pt.x = (x0 + x1) / 2;
    pt.y = y0;
    const p = pt.matrixTransform(m);
    const r = mapRef.current.getBoundingClientRect();
    setPos({ x: p.x - r.left, y: p.y - r.top });
  }, [hover, src]);

  const hoverFromMap = (id: string | null) => {
    setSrc("map");
    setHover(id);
  };
  const hoverFromList = (id: string | null) => {
    setSrc("list");
    setHover(id);
  };

  const go = (hash: string, focus?: string) => {
    if (leaving) return;
    const svg = mapRef.current?.querySelector("svg");
    const hero = heroRef.current;
    if (!svg || !hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.location.hash = hash;
      return;
    }
    window.scrollTo(0, 0);
    setHover(null);
    // Browse has no page scrollbar and a slightly different frame, so match it from the start: no scrollbar, the same room for its header, the same bottom gap and minimum height.
    document.documentElement.style.overflow = "hidden";
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const r = svg.getBoundingClientRect();
    const frame = mapRef.current!.parentElement!;
    const gap = parseFloat(getComputedStyle(mapRef.current!).paddingBottom) - 0.5 * rem; // pb-12 on this page, pb-2 on Browse
    const room = hero.offsetHeight - HEAD_MIN * rem; // what the hero gives back to the map
    const taller = Math.max(window.innerHeight, 46 * rem) - frame.offsetHeight; // the frame's minimum height drops from 960px to 46rem
    const foot = document.querySelector("footer")?.offsetHeight ?? 0; // Browse shows its footer inside the first screen
    const height = r.height + room + gap + taller - foot;
    setLeaving({ foot, aspect: r.width / height, inset: focus && r.width >= 1024 ? Math.min(512 / r.width, 0.5) : 0, focus });
    window.setTimeout(() => {
      markLeavingLanding();
      window.location.hash = hash;
      document.documentElement.style.overflow = "";
    }, LEAVE_MS + 50);
  };
  const openCountry = (id: string) => {
    const c = countries.find((x) => x.id === id);
    if (c) go(`#/country/${c.slug}`, c.id);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <main className={cn("flex-1", leaving && "pointer-events-none")}>
        {/* First screen is the window height (at least 960px, so the map stays big on laptops): header, hero, then the map fills the rest. */}
        <div
          style={{ transitionDuration: `${LEAVE_MS}ms`, paddingBottom: leaving ? leaving.foot : 0 }}
          className={cn("flex h-[100svh] flex-col transition-[min-height,padding] ease-in-out", leaving ? "min-h-[46rem]" : "min-h-[960px]")}
        >
        <Header />
        <div
          ref={heroRef}
          aria-hidden={leaving ? true : undefined}
          style={{ transitionDuration: `${LEAVE_MS}ms` }}
          className={cn("grid shrink-0 ease-in-out transition-[grid-template-rows]", leaving ? "grid-rows-[0fr]" : "grid-rows-[1fr]")}
        >
        <section className={cn("mx-auto min-h-[7.5rem] w-full max-w-3xl text-center", leaving && "overflow-hidden")}>
         <div className={cn("px-4 pb-8 pt-4 transition-opacity duration-500 sm:px-8 sm:pb-12 sm:pt-8", leaving && "opacity-0")}>
          <h1 className="text-[2.25rem] font-light leading-[1.08] tracking-[-0.06em] sm:text-display">
            Find an RTK correction network for your rover
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-body text-muted-foreground">
            See where providers work and activate a plan in a few steps.
          </p>
          <form
            className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              const c = countries.find((x) => x.slug === pick);
              if (c) go(`#/country/${c.slug}`, c.id);
              else go("#/browse");
            }}
          >
            <CountryCombobox value={pick} onChange={setPick} />
            <Button size="lg" type="submit">
              Find providers
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>
         </div>
        </section>
        </div>

        {/* Full-width map. Hover shows the country (the map has no labels); click opens it. */}
        <section
          aria-label="Coverage"
          ref={mapRef}
          style={{ transitionDuration: `${LEAVE_MS}ms` }}
          className={cn("relative mx-auto min-h-0 w-full max-w-[1440px] flex-1 px-4 transition-[padding] ease-in-out sm:px-8", leaving ? "pb-2" : "pb-8 sm:pb-12")}
          onMouseMove={(e) => {
            if (src !== "map") return;
            const r = e.currentTarget.getBoundingClientRect();
            setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
          }}
        >
          <WorldMap crop className="h-full w-full" covered={covered} focus={leaving?.focus} selected={leaving?.focus ? new Set([leaving.focus]) : undefined} aspect={leaving?.aspect} inset={leaving?.inset} highlighted={hover} onHover={hoverFromMap} onSelect={openCountry} />
          {hovered && !leaving && (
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
        </section>
        </div>

        <div className={cn("mx-auto w-full max-w-[1440px] px-4 transition-opacity duration-500 sm:px-8", leaving && "opacity-0")}>
          <section aria-label="In numbers" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard value={totals.countries} label="Countries covered" />
            <StatCard value={totals.networks} label="Networks listed" />
            <StatCard value={totals.glopos} label="Networks you can activate on Glopos" />
          </section>

          <section className="py-12">
            <h2 className="mb-6 text-heading">Browse by country</h2>
            <CountryList highlighted={hover} onHover={hoverFromList} />
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
