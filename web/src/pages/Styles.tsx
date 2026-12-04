import { Shell, PageHead } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/* Style guide: the tokens in index.css and tailwind.config.ts, shown in one place.
   Contrast ratios were calculated on 2026-12-03 (WCAG 2.1). */
const colors: { name: string; cls: string; value: string; role: string; contrast?: string }[] = [
  { name: "background", cls: "bg-background", value: "210 20% 96%", role: "Page", contrast: "Text 16.6:1" },
  { name: "card", cls: "bg-card", value: "0 0% 100%", role: "Surfaces, panels, rows", contrast: "Text 18.1:1" },
  { name: "foreground", cls: "bg-foreground", value: "180 12% 8%", role: "Text" },
  { name: "muted-foreground", cls: "bg-muted-foreground", value: "207 11% 40%", role: "Secondary text", contrast: "5.3:1 on page, 5.8:1 on card" },
  { name: "primary", cls: "bg-primary", value: "14.6 100% 50%", role: "Orange #FF3F01: buttons, covered countries", contrast: "White text 3.5:1" },
  { name: "accent-text", cls: "bg-accent-text", value: "14 100% 38%", role: "Orange used as text or icon, focus ring", contrast: "5.2:1 on page" },
  { name: "accent", cls: "bg-accent", value: "13.3 100% 96.5%", role: "Orange tint: hover, chips, Glopos group in the panel", contrast: "Text 8.2:1" },
  { name: "muted", cls: "bg-muted", value: "210 20% 93%", role: "Quiet fills, placeholders" },
  { name: "land", cls: "bg-land", value: "206 19% 89%", role: "Map land" },
  { name: "border", cls: "bg-border", value: "206 18% 91%", role: "Dividers" },
  { name: "input", cls: "bg-input", value: "207 12% 55%", role: "Form control borders", contrast: "3.4:1 on card" },
];

const type = [
  { token: "text-display", spec: "56 / 300 · line 1.05 · tracking -6%", sample: "Find an RTK network", use: "Landing headline only" },
  { token: "text-heading", spec: "32 / 400 · line 1.2 · tracking -1%", sample: "Choose a plan", use: "Page titles, big numbers" },
  { token: "text-subheading", spec: "20 / 500 · line 1.4", sample: "Glopos clients", use: "Section titles, card titles" },
  { token: "text-body", spec: "16 / 400 · line 1.6", sample: "Each plan runs for a fixed period set in Glopos.", use: "Paragraphs, names in lists" },
  { token: "text-small", spec: "14 / 400 · line 1.5", sample: "Activate here. Your login is sent to your email.", use: "Notes, buttons, form text" },
  { token: "text-caption", spec: "12 / 500 · line 1.4 · tracking +1%", sample: "This includes", use: "Metadata only. Never the only place for something the user must read." },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="mb-4 text-subheading">{title}</h2>
      {children}
    </section>
  );
}

export default function Styles() {
  return (
    <Shell>
      <PageHead title="Style guide" lead="Tokens and type as they are in the code. Change them in index.css and tailwind.config.ts, then everything follows." />

      <Section title="Colour">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {colors.map((c) => (
            <li key={c.name} className="flex gap-4 rounded-md bg-card p-3 shadow-soft">
              <span className={cn("h-14 w-14 shrink-0 rounded-md border", c.cls)} aria-hidden="true" />
              <div className="min-w-0 text-small">
                <div className="font-medium">{c.name}</div>
                <div className="text-muted-foreground">{c.role}</div>
                <div className="text-caption text-muted-foreground">
                  hsl({c.value}){c.contrast ? ` · ${c.contrast}` : ""}
                </div>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-small text-muted-foreground">
          Rule: white text on orange reaches only 3.5:1, which meets AA for large text but not for the 14 px button label (needs 4.5:1). Decided by the product owner; revisit before launch. The orange on the map is
          3.5:1 on white, so it passes for graphics, and the list still repeats what the map shows.
        </p>
      </Section>

      <Section title="Type · Public Sans">
        <div className="divide-y rounded-lg bg-card shadow-soft">
          {type.map((t) => (
            <div key={t.token} className="grid gap-2 p-5 md:grid-cols-[14rem_1fr] md:items-baseline">
              <div className="text-small">
                <div className="font-medium">{t.token}</div>
                <div className="text-caption text-muted-foreground">{t.spec}</div>
              </div>
              <div>
                <div className={t.token}>{t.sample}</div>
                <div className="mt-1 text-caption text-muted-foreground">{t.use}</div>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-small text-muted-foreground">
          Numbers use tabular figures. Phones use 36 px for the display size.
        </p>
      </Section>

      <Section title="Shape and depth">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-card p-5 shadow-soft text-small">radius lg · 16 px<div className="text-caption text-muted-foreground">Panels, cards</div></div>
          <div className="rounded-md bg-card p-5 shadow-soft text-small">radius md · 12 px<div className="text-caption text-muted-foreground">Rows, inputs in forms</div></div>
          <div className="rounded-full bg-card px-6 py-5 shadow-lifted text-small">full · pills<div className="text-caption text-muted-foreground">Buttons, chips, toggles</div></div>
        </div>
        <p className="mt-3 text-small text-muted-foreground">
          Two shadows only: <b>soft</b> for rows and panels, <b>lifted</b> for the map. No gradients, no borders on cards.
        </p>
      </Section>

      <Section title="Components">
        <div className="flex flex-wrap items-center gap-3 rounded-lg bg-card p-6 shadow-soft">
          <Button>Activate</Button>
          <Button variant="secondary">Resend email</Button>
          <Button variant="ghost" className="text-muted-foreground">Visit provider</Button>
          <Button size="lg">Find providers</Button>
          <Button disabled>Disabled</Button>
          <span className="inline-flex h-9 items-center rounded-full bg-accent px-3 text-small text-accent-foreground">Austria ✕</span>
          <input
            placeholder="Search by network or provider"
            className="h-12 w-72 rounded-full border border-input bg-card px-4 text-small placeholder:text-muted-foreground"
          />
        </div>
        <p className="mt-3 text-small text-muted-foreground">
          One solid orange button per card: View details (Glopos clients) is the primary action, Visit provider is always quieter. Tab to see the focus ring.
        </p>
      </Section>
    </Shell>
  );
}
