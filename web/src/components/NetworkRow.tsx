import { ArrowUpRight } from "lucide-react";
import type { Network } from "@/data/networks";
import { countries } from "@/data/countries";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/* Top: what it is (name, operator). Bottom: the decision (price, action). */
export function NetworkRow({ n, showCountry, flat }: { n: Network; showCountry?: boolean; flat?: boolean }) {
  const country = countries.find((c) => c.id === n.country);
  const free = n.price === "Free";

  return (
    <li className={cn("relative rounded-md bg-card p-4", !flat && "shadow-soft")}>
      {showCountry && country && (
        <span
          className={`fi fis fi-${country.flag} absolute right-4 top-4 rounded-full text-[20px]`}
          role="img"
          aria-label={country.name}
          title={country.name}
        />
      )}
      <h3 className={cn("text-body font-semibold", showCountry && "pr-8")}>{n.name}</h3>
      <p className="mt-0.5 line-clamp-2 text-small text-muted-foreground">{n.operator}</p>
      <div className="mt-4 flex items-center justify-between gap-4">
        <div className="tabular-nums">
          {!free && <span className="mr-1 text-small text-muted-foreground">from</span>}
          <span className="text-subheading">{n.price}</span>
        </div>
        {n.glopos ? (
          <a href={`#/network/${n.id}`}>
            <Button size="sm" variant="subtle" aria-label={`View details of ${n.name}`}>View details</Button>
          </a>
        ) : (
          <Button
            size="sm"
            variant="ghost"
            aria-label={`Visit provider of ${n.name}`}
            className="border border-solid border-foreground/15 text-muted-foreground"
          >
            Visit provider
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>
    </li>
  );
}
