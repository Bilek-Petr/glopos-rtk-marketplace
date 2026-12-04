import { ChevronLeft } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { cn } from "@/lib/utils";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-12 sm:px-8">{children}</main>
      <Footer />
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="mb-4 inline-flex items-center gap-1 text-small text-muted-foreground hover:text-foreground">
      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      {children}
    </a>
  );
}

export function PageHead({ title, meta, lead }: { title: string; meta?: React.ReactNode; lead?: string }) {
  return (
    <div className="mb-8">
      <h1 className="text-heading">{title}</h1>
      {meta && <p className="mt-1 text-body text-muted-foreground">{meta}</p>}
      {lead && <p className="mt-3 max-w-xl text-body text-muted-foreground">{lead}</p>}
    </div>
  );
}

export function Panel({ children, className, ...rest }: React.HTMLAttributes<HTMLElement>) {
  return (
    <aside className={cn("rounded-lg bg-card p-6 shadow-soft", className)} {...rest}>
      {children}
    </aside>
  );
}
