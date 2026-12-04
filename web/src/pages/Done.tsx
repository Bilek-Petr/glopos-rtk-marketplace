import { useState } from "react";
import { CircleCheck, Download, Eye, EyeOff } from "lucide-react";
import { PageHead, Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { networkById, offerOf } from "@/data/networks";
import { creditTermOf, fmtDate, termOf } from "@/lib/format";

const EMAIL = "you@example.com"; // placeholder: the address entered at checkout
/* Placeholder NTRIP details. The real values come from the provider's Glopos account. */
const NTRIP: [string, string][] = [
  ["Server", "ntrip.example.com"],
  ["Port", "2101"],
  ["Mountpoint", "DEMO-MSM4"],
  ["Username", "demo-user"],
];
const NTRIP_PASSWORD = "demo-password";

export default function Done({ id, planId }: { id: string; planId: string }) {
  const [showPw, setShowPw] = useState(false);
  const [sent, setSent] = useState(false);
  const n = networkById(id);
  const offer = n && offerOf(n, planId);
  if (!n || !offer) return <Shell><PageHead title="Plan not found" /></Shell>;
  const credits = offer.kind === "credits";
  // What the summary says differs: a subscription is active until a date, credits are a balance that expires.
  const t = credits ? creditTermOf(n.creditMonths ?? 12) : termOf(offer.kind === "subscription" ? offer.plan.days : 0);
  const rows: [string, string][] = credits
    ? [
        ["Provider", n.name],
        ["Credit pack", `${offer.pack.credits} credits, ${offer.pack.price}`],
        ["Added", fmtDate(t.start)],
        ["Expire on", fmtDate(t.end)],
      ]
    : [
        ["Provider", n.name],
        ["Plan", `${offer.plan.name}, ${offer.plan.days} days, ${offer.plan.price}`],
        ["Started", fmtDate(t.start)],
        ["Ends on", fmtDate(t.end)],
      ];

  // A plain text file the user can keep or share with their team.
  const download = () => {
    const text = [`${n.name} (NTRIP connection details)`, "", ...NTRIP.map(([k, v]) => `${k}: ${v}`), `Password: ${NTRIP_PASSWORD}`, ""].join("\r\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${n.id}-ntrip-details.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Shell>
      <div className="mb-8 flex items-center gap-4 rounded-lg bg-accent p-6 sm:p-8">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <CircleCheck className="h-8 w-8" aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-heading">Payment successful</h1>
          <p className="mt-1 text-body text-muted-foreground">
            {credits ? `Your ${offer.pack.credits} credits have been added to your Glopos account` : "Your subscription has been activated"}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[26rem_1fr] lg:items-stretch">
      <section aria-labelledby="t-h" className="grid content-start gap-6 rounded-lg bg-card p-6 shadow-soft">
        <div>
          <h2 id="t-h" className="text-subheading">
            {credits ? `${offer.pack.credits} credits added` : `Active until ${fmtDate(t.end)}`}
          </h2>
          <p className="mt-1 text-small text-muted-foreground">
            {credits ? `Valid until ${fmtDate(t.end)}.` : `${offer.plan.days} days from today.`}{" "}
            {credits && (
              <a href={`#/network/${n.id}/plan/credits`} className="text-foreground underline underline-offset-4">
                Buy another pack
              </a>
            )}
          </p>
        </div>
        <dl className="grid gap-3 border-t pt-6 text-small">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="text-right">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="contents">
        <section aria-labelledby="m-h" className="rounded-lg bg-card p-6 shadow-soft">
          <h2 id="m-h" className="text-subheading">Your Glopos login</h2>
          <p className="mt-2 text-small">
            We sent your Glopos login to <b>{EMAIL}</b>. Open the email to sign in to Glopos.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a href="https://www.glopos.net/" target="_blank" rel="noopener noreferrer">
              <Button>Open Glopos</Button>
            </a>
            <Button variant="secondary" type="button" onClick={() => setSent(true)}>Resend email</Button>
          </div>
          <p role="status" className={sent ? "mt-3 text-small text-muted-foreground" : "sr-only"}>{sent ? `Email sent to ${EMAIL}.` : ""}</p>
        </section>

        <section aria-labelledby="s-h" className="rounded-lg bg-card p-6 shadow-soft lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="s-h" className="text-subheading">Connection details</h2>
            <Button variant="secondary" type="button" onClick={download}>
              <Download className="h-4 w-4" aria-hidden="true" />
              Download details
            </Button>
          </div>
          <p className="mt-2 text-small text-muted-foreground">Enter these in the NTRIP settings of your receiver or its app.</p>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-8 gap-y-3 rounded-md bg-background p-4 text-small">
            {NTRIP.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="tabular-nums">{v}</dd>
              </div>
            ))}
            <dt className="text-muted-foreground">Password</dt>
            <dd className="flex items-center gap-2">
              <span className="tabular-nums">{showPw ? NTRIP_PASSWORD : "••••••••••••"}</span>
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? "Hide password" : "Show password"}
                className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {showPw ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            </dd>
          </dl>
        </section>
      </div>
      </div>
    </Shell>
  );
}
