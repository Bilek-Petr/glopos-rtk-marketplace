import { Check } from "lucide-react";
import { BackLink, PageHead, Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { countries } from "@/data/countries";
import { networkById } from "@/data/networks";

/* Step 1. Two workflows: a subscription plan (fixed period set in Glopos) or a credit pack (a balance that expires). */
export default function Plan({ id, kind }: { id: string; kind: "subscription" | "credits" }) {
  const n = networkById(id);
  if (!n || (!n.plans && !n.credits)) return <Shell><PageHead title="No plans to choose" /></Shell>;
  const country = countries.find((c) => c.id === n.country)!;
  // A provider with one type only always shows that type.
  const mode = kind === "credits" && n.credits ? "credits" : n.plans ? "subscription" : "credits";
  const other = mode === "credits" ? n.plans : n.credits;

  return (
    <Shell>
      <BackLink href={`#/network/${n.id}`}>{n.name}</BackLink>
      {mode === "subscription" ? (
        <PageHead
          title="Choose a plan"
          meta={`${n.name} · ${country.name}`}
          lead="Plans differ in what they include. Each runs for a fixed period set in Glopos."
        />
      ) : (
        <PageHead
          title="Choose a credit pack"
          meta={`${n.name} · ${country.name}`}
          lead={`Credits are added to your Glopos account. They expire ${n.creditMonths} months after purchase.`}
        />
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {mode === "subscription"
          ? n.plans!.map((p) => (
              <article key={p.id} aria-labelledby={`pl-${p.id}`} className="flex flex-col rounded-lg bg-card p-6 shadow-soft">
                <h2 id={`pl-${p.id}`} className="text-subheading">{p.name}</h2>
                <div className="mt-2 text-heading tabular-nums">{p.price}</div>
                <p className="text-small text-muted-foreground">for {p.days} days</p>
                <a href={`#/network/${n.id}/pay/${p.id}`} className="mt-6">
                  <Button size="lg" className="w-full">Choose {p.name}</Button>
                </a>
                <p className="mb-3 mt-6 text-caption text-muted-foreground">This includes</p>
                <ul className="grid gap-2 text-small">
                  {[...p.features, `Full ${country.name} coverage`, `Access for ${p.days} days from today`, "Glopos login sent to your email"].map((t) => (
                    <li key={t} className="flex gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" aria-hidden="true" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))
          : n.credits!.map((c) => (
              <article key={c.id} aria-labelledby={`pl-${c.id}`} className="flex flex-col rounded-lg bg-card p-6 shadow-soft">
                <h2 id={`pl-${c.id}`} className="text-subheading">{c.credits} credits</h2>
                <div className="mt-2 text-heading tabular-nums">{c.price}</div>
                <a href={`#/network/${n.id}/pay/${c.id}`} className="mt-6">
                  <Button size="lg" className="w-full">Buy {c.credits} credits</Button>
                </a>
                <p className="mb-3 mt-6 text-caption text-muted-foreground">This includes</p>
                <ul className="grid gap-2 text-small">
                  {[
                    `${c.credits} credits added to your Glopos account`,
                    `Valid for ${n.creditMonths} months from today`,
                    `Full ${country.name} coverage`,
                    "Glopos login sent to your email",
                  ].map((t) => (
                    <li key={t} className="flex gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-text" aria-hidden="true" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
      </div>

      {other && (
        <p className="mt-8 text-small text-muted-foreground">
          {mode === "subscription" ? "Prefer credits? " : "Prefer a fixed period? "}
          <a
            href={mode === "subscription" ? `#/network/${n.id}/plan/credits` : `#/network/${n.id}/plan`}
            className="text-foreground underline underline-offset-4"
          >
            {mode === "subscription" ? "See credit packs" : "See subscription plans"}
          </a>
        </p>
      )}
    </Shell>
  );
}
