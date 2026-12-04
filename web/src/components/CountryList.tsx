import { countries } from "@/data/countries";

interface Props {
  highlighted: string | null;
  onHover: (id: string | null) => void;
}

export function CountryList({ highlighted, onHover }: Props) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {countries.map((c) => (
        <li key={c.id}>
          <a
            href={`#/country/${c.slug}`}
            onMouseEnter={() => onHover(c.id)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(c.id)}
            onBlur={() => onHover(null)}
            className={`flex items-center gap-3 rounded-md bg-card px-4 py-3 shadow-soft transition-colors hover:bg-accent ${
              highlighted === c.id ? "bg-accent" : ""
            }`}
          >
            <span className={`fi fis fi-${c.flag} shrink-0 rounded-full text-[18px]`} aria-hidden="true" />
            <span className="flex-1 text-small">{c.name}</span>
            <span className="text-caption text-muted-foreground">
              {c.networks} {c.networks === 1 ? "network" : "networks"}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
