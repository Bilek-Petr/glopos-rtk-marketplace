import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, CircleCheck } from "lucide-react";
import { BackLink, PageHead, Shell } from "@/components/Shell";
import { WorldMap } from "@/components/WorldMap";
import { Button } from "@/components/ui/button";
import { countries } from "@/data/countries";
import { networkById } from "@/data/networks";
import { cn } from "@/lib/utils";

/* The map fills its card: the card's own size sets the map's aspect ratio. */
function CoverageMap({ country }: { country: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [aspect, setAspect] = useState(2);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => el.clientHeight && setAspect(el.clientWidth / el.clientHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="flex-1 overflow-hidden rounded-lg bg-card shadow-soft">
      <div ref={ref} className="relative h-full min-h-[14rem] w-full">
        <WorldMap className="absolute inset-0 h-full w-full" covered={new Set([country])} selected={new Set([country])} focus={country} aspect={aspect} />
      </div>
    </div>
  );
}

const COLUMNS: Record<number, string> = { 1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3" };

export default function Network({ id }: { id: string }) {
  const n = networkById(id);
  const [tab, setTab] = useState<"subscription" | "credits">(n?.plans ? "subscription" : "credits");
  if (!n) return <Shell><PageHead title="Network not found" /></Shell>;
  const country = countries.find((c) => c.id === n.country)!;
  // The chosen tab, unless this provider only offers the other type.
  const mode = tab === "credits" && n.credits ? "credits" : n.plans ? "subscription" : "credits";
  const price = n.glopos ? `${n.from ? "from " : ""}${n.price}` : n.unit ? `${n.price} / ${n.unit}` : n.price;

  const facts: [string, string][] = [["Available in", country.name]];
  if (n.networkType) facts.push(["Network type", n.networkType]);
  if (n.constellations) facts.push(["Constellations", n.constellations]);
  if (n.formats) facts.push(["Correction formats", n.formats]);
  facts.push(["Price", price]);
  if (n.plans) facts.push(["Subscriptions", n.plans.map((p) => `${p.name}, ${p.days} days (${p.price})`).join(", ")]);
  if (n.credits) {
    facts.push(["Credit packages", n.credits.map((c) => `${c.credits} credits (${c.price})`).join(", ")]);
    facts.push(["Credits expire", `${n.creditMonths} months after purchase`]);
  }
  if (n.checked) facts.push(["Price checked", n.checked]);

  // What the user can activate: one card per plan or credit package.
  const offers = n.glopos
    ? mode === "subscription"
      ? n.plans!.map((p) => ({ id: p.id, title: p.name, price: p.price, note: `Billed for ${p.days} days`, label: `Activate ${p.name}` }))
      : n.credits!.map((c) => ({ id: c.id, title: `${c.credits} credits`, price: c.price, note: `Valid for ${n.creditMonths} months`, label: `Activate ${c.credits} credits` }))
    : [];

  return (
    <Shell>
      <BackLink href={`#/country/${country.slug}`}>Back to providers</BackLink>
      <div className="mb-8">
        <h1 className="text-heading">{n.name}</h1>
        <p className="text-body text-muted-foreground">Operated by {n.operator}</p>
      </div>

      {/* Supporting facts: details and coverage, level with each other. */}
      <div className="mb-10 grid grid-cols-1 lg:grid-cols-[1fr_24rem] lg:grid-rows-[2.5rem_auto] lg:gap-x-8">
        <h2 className="text-subheading lg:col-start-1 lg:row-start-1">Provider details</h2>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-8 gap-y-3 rounded-lg bg-card p-6 text-small shadow-soft lg:col-start-1 lg:row-start-2 lg:mt-0">
          {facts.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-muted-foreground">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <section aria-labelledby="cov" className="mt-8 flex flex-col lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
          <div className="mb-3 flex items-center justify-between gap-4">
            <h2 id="cov" className="text-subheading">Coverage</h2>
            <p className="flex items-center gap-2 text-small">
              {country.name}
              <span className={`fi fis fi-${country.flag} shrink-0 rounded-full text-[20px]`} aria-hidden="true" />
            </p>
          </div>
          <CoverageMap country={n.country} />
        </section>
      </div>

      {/* The thing to do: choose a plan and activate it. */}
      {n.glopos ? (
        <section aria-labelledby="buy-h" className="rounded-lg bg-accent p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 id="buy-h" className="text-heading">Choose your plan</h2>
              <p className="mt-1 text-body text-muted-foreground">
                {mode === "subscription" ? "Each plan runs for the period shown." : `Credits expire ${n.creditMonths} months after purchase.`} Your Glopos login is sent by email.
              </p>
            </div>
            {n.plans && n.credits && (
              <div role="group" aria-label="Plan type" className="inline-flex rounded-full bg-card p-1 shadow-soft">
                {(
                  [
                    ["subscription", "Subscription"],
                    ["credits", "Credits"],
                  ] as const
                ).map(([v, label]) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={mode === v}
                    onClick={() => setTab(v)}
                    className={cn(
                      "h-9 rounded-full px-4 text-small font-medium transition-colors",
                      mode === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <ul className={cn("mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2", COLUMNS[Math.min(offers.length, 3)])} aria-label={mode === "subscription" ? "Subscription plans" : "Credit packages"}>
            {offers.map((o) => (
              <li key={o.id} className="flex flex-col rounded-lg bg-card p-6 shadow-soft">
                <h3 className="text-subheading">{o.title}</h3>
                <p className="mt-6 text-display tabular-nums">{o.price}</p>
                <p className="mt-2 text-small text-muted-foreground">{o.note}</p>
                <a href={`#/network/${n.id}/pay/${o.id}`} className="mt-8 block">
                  <Button size="lg" className="w-full" aria-label={`${o.label}, ${o.price}`}>Activate</Button>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section aria-label="Buy" className="flex flex-wrap items-center justify-between gap-6 rounded-lg bg-card p-6 shadow-soft sm:p-8">
          <div>
            <p className="text-display tabular-nums">
              {n.price}
              {n.unit && <span className="ml-2 text-body font-normal tracking-normal text-muted-foreground">/ {n.unit}</span>}
            </p>
            <p className="mt-2 flex items-center gap-2 text-small text-muted-foreground">
              <CircleCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              You buy and activate on the provider's site.
            </p>
          </div>
          <Button size="lg" variant="secondary">
            Visit provider
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </section>
      )}
    </Shell>
  );
}
