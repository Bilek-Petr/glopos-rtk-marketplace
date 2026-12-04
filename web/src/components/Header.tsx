import logo from "@/assets/glopos-logo.png";

export function Header() {
  return (
    <header className="mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 py-6 sm:px-8">
      <a href="#/" aria-label="RTK Marketplace, home" className="rounded-md">
        <img src={logo} alt="Glopos" className="h-11 w-auto" />
      </a>
      <a
        href="https://www.glopos.net/"
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full px-4 py-2 text-small text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
      >
        About Glopos
      </a>
    </header>
  );
}
