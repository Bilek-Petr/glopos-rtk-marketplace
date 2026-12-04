import { useEffect, useRef, useState } from "react";
import { Check, Palette } from "lucide-react";
import themeList from "@/lib/theme-list.json";
import { cn } from "@/lib/utils";

const GLOPOS = {
  id: "glopos",
  name: "Glopos",
  note: "Orange",
  light: { bg: "210 20% 96%", card: "0 0% 100%", primary: "14.6 100% 50%" },
};
const DEFAULT = "modern-minimal";
const THEMES = [...themeList, GLOPOS]; // Modern Minimal (blue) is the default
const KEY = "rtk-appearance";

function read(): string {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || "{}");
    return THEMES.some((t) => t.id === s.theme) ? s.theme : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

/* A button in the bottom right corner that opens a small menu to switch colour scheme.
   Themes come from the 21st.dev community (see scripts/build-themes.cjs); Glopos is ours. */
export function ThemeSwitcher() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(read);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(KEY, JSON.stringify({ theme }));
    } catch {
      /* the choice just is not remembered */
    }
  }, [theme]);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={root} className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
      {open && (
        <div id="appearance-menu" role="group" aria-label="Appearance" className="w-72 rounded-lg bg-card p-4 text-card-foreground shadow-lifted">
          <h2 className="text-subheading">Appearance</h2>
          <p className="mb-2 mt-3 text-caption text-muted-foreground">Colour scheme</p>
          <ul className="grid gap-1">
            {THEMES.map((t) => {
              const sw = t.light;
              const on = theme === t.id;
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setTheme(t.id)}
                    className={cn("flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors hover:bg-muted", on && "bg-muted")}
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-12 shrink-0 overflow-hidden rounded-full border border-foreground/10"
                      style={{ background: `hsl(${sw.bg})` }}
                    >
                      <span className="ml-auto h-full w-1/2" style={{ background: `hsl(${sw.primary})` }} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-small font-medium">{t.name}</span>
                      <span className="block text-caption text-muted-foreground">{t.note}</span>
                    </span>
                    {on && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <button
        type="button"
        aria-label="Change colour scheme"
        aria-expanded={open}
        aria-controls="appearance-menu"
        onClick={() => setOpen((o) => !o)}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-card text-foreground shadow-lifted transition-colors hover:bg-muted"
      >
        <Palette className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
