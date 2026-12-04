import { Header } from "@/components/Header";

export default function Placeholder({ title }: { title: string }) {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-[1440px] px-4 py-16 sm:px-8">
        <h1 className="text-heading">{title}</h1>
        <p className="mt-3 text-muted-foreground">This page is designed next.</p>
        <a href="#/" className="mt-6 inline-block text-small underline underline-offset-4">
          Back to start
        </a>
      </main>
    </div>
  );
}
