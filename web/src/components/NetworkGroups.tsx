import type { Network } from "@/data/networks";
import { NetworkRow } from "@/components/NetworkRow";
import { cn } from "@/lib/utils";

function Group({ title, hint, items, showCountry, tone, columns }: { title: string; hint: React.ReactNode; items: Network[]; showCountry: boolean; tone?: string; columns?: boolean }) {
  if (items.length === 0) return null;
  return (
    <section
      className={cn(tone && cn("rounded-lg p-4", tone), columns && "w-full")}
      // A few cards hug their content; a full row of cards fills the width.
      style={columns ? { maxWidth: `calc(${items.length} * 20rem + ${items.length - 1} * 1rem + 2rem)` } : undefined}
    >
      <h2 className={cn("text-subheading", tone && "px-1")}>{title}</h2>
      <p className={cn("mb-3 mt-1 text-small text-muted-foreground", tone && "px-1")}>{hint}</p>
      <ul className={cn("grid grid-cols-1 gap-2", columns && "sm:grid-cols-[repeat(auto-fit,minmax(20rem,1fr))] sm:gap-4")}>
        {items.map((n) => (
          <NetworkRow key={n.id} n={n} showCountry={showCountry} flat={!!tone} />
        ))}
      </ul>
    </section>
  );
}

/* Glopos clients first, external providers second (decision D5). */
/* `contained`: each group sits on its own tinted surface (used in the side panel, which is white). */
export function NetworkGroups({ items, showCountry = false, contained = false, columns = false, externalTone = "bg-background" }: { items: Network[]; showCountry?: boolean; contained?: boolean; columns?: boolean; externalTone?: string }) {
  if (items.length === 0) {
    return <p className="rounded-md bg-card p-6 text-small text-muted-foreground shadow-soft">No providers match.</p>;
  }
  return (
    <div className={cn(columns ? "flex flex-col items-start gap-4" : "grid grid-cols-1", !columns && (contained ? "gap-4" : "gap-8"))}>
      <Group
        title="Glopos clients"
        hint={
          <>
            Activate directly. Your{" "}
            <a href="https://www.glopos.net/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
              Glopos
            </a>{" "}
            login is sent by email.
          </>
        }
        items={items.filter((n) => n.glopos)}
        showCountry={showCountry}
        columns={columns}
        tone={contained ? "bg-accent" : undefined}
      />
      <Group
        title="External providers"
        hint="You finish the purchase on the provider's website."
        items={items.filter((n) => !n.glopos)}
        showCountry={showCountry}
        columns={columns}
        tone={contained ? externalTone : undefined}
      />
    </div>
  );
}
