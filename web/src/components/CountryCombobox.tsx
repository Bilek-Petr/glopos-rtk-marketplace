import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronDown, Globe } from "lucide-react";
import { countries } from "@/data/countries";
import { cn } from "@/lib/utils";

/* Searchable country picker (WAI-ARIA combobox with a listbox popup).
   value is a country slug, or "" for all countries. */
const plain = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

interface Props {
  value: string;
  onChange: (slug: string) => void;
}

export function CountryCombobox({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();
  const listRef = useRef<HTMLUListElement>(null);

  const selected = countries.find((c) => c.slug === value);
  const q = plain(query.trim());
  const options = useMemo(() => {
    const matches = countries.filter((c) => plain(c.name).includes(q));
    return q ? matches : [{ slug: "", name: "All countries", flag: "" }, ...matches];
  }, [q]);

  useEffect(() => setActive(0), [q, open]);
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const choose = (i: number) => {
    const o = options[i];
    if (!o) return;
    onChange(o.slug);
    setQuery("");
    setOpen(false);
  };

  return (
    <div
      className="relative flex-1"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setOpen(false);
          setQuery("");
        }
      }}
    >
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true">
        {selected && !open ? (
          <span className={`fi fis fi-${selected.flag} block rounded-full text-[18px]`} />
        ) : (
          <Globe className="h-[18px] w-[18px] text-muted-foreground" />
        )}
      </span>
      <input
        role="combobox"
        aria-label="Country"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        autoComplete="off"
        placeholder="All countries"
        value={open ? query : selected?.name ?? ""}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            if (!open) setOpen(true);
            else setActive((a) => Math.min(a + 1, options.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter" && open) {
            e.preventDefault();
            choose(active);
          } else if (e.key === "Escape" && open) {
            e.preventDefault();
            setOpen(false);
            setQuery("");
          }
        }}
        className="h-12 w-full rounded-full border border-input bg-card pl-12 pr-11 text-small shadow-soft placeholder:text-muted-foreground"
      />
      <ChevronDown
        className={cn("pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-transform", open && "rotate-180")}
        aria-hidden="true"
      />
      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label="Countries"
          className="absolute z-20 mt-2 max-h-72 w-full overflow-auto rounded-md bg-card p-1 text-left shadow-lifted"
        >
          {options.length === 0 && <li className="px-3 py-2 text-small text-muted-foreground">No country found.</li>}
          {options.map((o, i) => (
            <li
              key={o.slug || "all"}
              id={`${listId}-${i}`}
              data-i={i}
              role="option"
              aria-selected={o.slug === value}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(i)}
              onMouseEnter={() => setActive(i)}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-sm px-3 py-2 text-small",
                i === active && "bg-accent",
                o.slug === value && "font-medium",
              )}
            >
              {o.flag ? (
                <span className={`fi fis fi-${o.flag} shrink-0 rounded-full text-[18px]`} aria-hidden="true" />
              ) : (
                <Globe className="h-[18px] w-[18px] shrink-0 text-muted-foreground" aria-hidden="true" />
              )}
              {o.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
