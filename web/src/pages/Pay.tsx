import { Lock } from "lucide-react";
import { BackLink, PageHead, Panel, Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { countries } from "@/data/countries";
import { networkById, offerOf } from "@/data/networks";
import { creditTermOf, fmtDate, termOf } from "@/lib/format";

export default function Pay({ id, planId }: { id: string; planId: string }) {
  const n = networkById(id);
  const offer = n && offerOf(n, planId);
  if (!n || !offer) return <Shell><PageHead title="Plan not found" /></Shell>;
  const credits = offer.kind === "credits";
  const country = countries.find((c) => c.id === n.country)!;
  const price = credits ? offer.pack.price : offer.plan.price;
  const label = credits ? `${offer.pack.credits} credits` : `${offer.plan.name} (${offer.plan.days} days)`;
  const lines: [string, string][] = credits
    ? (() => {
        const t = creditTermOf(n.creditMonths ?? 12);
        return [
          ["Provider", n.name],
          ["Credit pack", label],
          ["Added to your account", `Today, ${fmtDate(t.start)}`],
          ["Valid until", fmtDate(t.end)],
        ];
      })()
    : (() => {
        const t = termOf(offer.plan.days);
        return [
          ["Provider", n.name],
          ["Plan", label],
          ["Starts", `Today, ${fmtDate(t.start)}`],
          ["Access until", fmtDate(t.end)],
        ];
      })();

  return (
    <Shell>
      <BackLink href={`#/network/${n.id}`}>{n.name}</BackLink>
      <PageHead title="Payment" meta={`${n.name} · ${label}`} />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_20rem] lg:items-stretch">
        <form
          id="pay-form"
          className="flex flex-col"
          onSubmit={(e) => {
            e.preventDefault();
            window.location.hash = `#/network/${n.id}/done/${planId}`;
          }}
        >
          <div role="group" aria-label="Stripe payment, mocked" className="flex-1 rounded-lg bg-card p-6 shadow-soft">
            <h2 className="text-subheading">Payment details</h2>
            <div className="mt-6 grid grid-cols-2 gap-4">
              {(
                [
                  ["Email", "you@example.com", "col-span-2"],
                  ["Card number", "1234 1234 1234 1234", "col-span-2"],
                  ["Expiry", "MM / YY", ""],
                  ["Security code", "CVC", ""],
                  ["Name on card", "Full name", ""],
                  ["Country", country.name, ""],
                ] as const
              ).map(([label, hint, span]) => (
                <div key={label} className={span} aria-hidden="true">
                  <div className="mb-1.5 text-small text-muted-foreground">{label}</div>
                  <div className="flex h-12 items-center rounded-md bg-background px-4 text-small text-muted-foreground">{hint}</div>
                </div>
              ))}
            </div>
          </div>
        </form>
        <Panel aria-label="Summary" className="flex flex-col">
          <h2 className="text-subheading">Summary</h2>
          <dl className="mt-4 grid gap-3 text-small">
            {lines.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-right">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex items-baseline justify-between border-t pt-5">
            <span className="text-body font-medium">Total today</span>
            <span className="text-heading tabular-nums">{price}</span>
          </div>
          <div className="mt-auto pt-6">
            <Button size="lg" type="submit" form="pay-form" className="w-full">Pay {price} with Stripe</Button>
            <p className="mt-3 flex items-center justify-center gap-2 text-caption text-muted-foreground">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Secure payment by Stripe
            </p>
          </div>
        </Panel>
      </div>
    </Shell>
  );
}
