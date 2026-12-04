import { networks } from "@/data/networks";

/* Dummy data, same as docs/sketch.html. `id` is the numeric ISO 3166 code used by world-atlas. */
export interface Country {
  id: string;
  slug: string;
  name: string;
  flag: string; // ISO 3166-1 alpha-2, lowercase, for flag-icons
  networks: number;
  glopos: number; // networks that can be activated on Glopos
}

const base: Omit<Country, "networks" | "glopos">[] = [
  { id: "040", slug: "austria", name: "Austria", flag: "at" },
  { id: "203", slug: "czechia", name: "Czechia", flag: "cz" },
  { id: "276", slug: "germany", name: "Germany", flag: "de" },
  { id: "250", slug: "france", name: "France", flag: "fr" },
  { id: "826", slug: "united-kingdom", name: "United Kingdom", flag: "gb" },
  { id: "528", slug: "netherlands", name: "Netherlands", flag: "nl" },
  { id: "616", slug: "poland", name: "Poland", flag: "pl" },
  { id: "703", slug: "slovakia", name: "Slovakia", flag: "sk" },
  { id: "705", slug: "slovenia", name: "Slovenia", flag: "si" },
  { id: "440", slug: "lithuania", name: "Lithuania", flag: "lt" },
  { id: "442", slug: "luxembourg", name: "Luxembourg", flag: "lu" },
  { id: "578", slug: "norway", name: "Norway", flag: "no" },
  { id: "792", slug: "turkiye", name: "Türkiye", flag: "tr" },
  { id: "356", slug: "india", name: "India", flag: "in" },
  { id: "710", slug: "south-africa", name: "South Africa", flag: "za" },
  { id: "504", slug: "morocco", name: "Morocco", flag: "ma" },
  { id: "032", slug: "argentina", name: "Argentina", flag: "ar" },
  { id: "124", slug: "canada", name: "Canada", flag: "ca" },
];

/* Counts come from the network list, so the numbers on the pages can never drift apart. */
export const countries: Country[] = base
  .map((c) => {
    const own = networks.filter((n) => n.country === c.id);
    return { ...c, networks: own.length, glopos: own.filter((n) => n.glopos).length };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

export const totals = {
  countries: countries.length,
  networks: countries.reduce((n, c) => n + c.networks, 0),
  glopos: countries.reduce((n, c) => n + c.glopos, 0),
};
