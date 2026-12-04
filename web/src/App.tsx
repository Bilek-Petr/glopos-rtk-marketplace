import { useEffect, useState } from "react";
import Landing from "@/pages/Landing";
import Browse from "@/pages/Browse";
import Network from "@/pages/Network";
import Plan from "@/pages/Plan";
import Pay from "@/pages/Pay";
import Done from "@/pages/Done";
import Styles from "@/pages/Styles";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { countries } from "@/data/countries";

function useHash() {
  const [hash, setHash] = useState(window.location.hash || "#/");
  useEffect(() => {
    const on = () => {
      setHash(window.location.hash || "#/");
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return hash;
}

/* Routes: #/  #/browse  #/country/:slug  #/network/:id  #/network/:id/plan  #/network/:id/plan/credits
   #/network/:id/pay/:plan  #/network/:id/done/:plan */
export default function App() {
  return (
    <>
      <Routes />
      <ThemeSwitcher />
    </>
  );
}

function Routes() {
  const hash = useHash();
  const [, kind, a, b, c] = hash.split("/");

  if (kind === "network" && a) {
    if (b === "plan") return <Plan id={a} kind={c === "credits" ? "credits" : "subscription"} />;
    if (b === "pay" && c) return <Pay id={a} planId={c} />;
    if (b === "done" && c) return <Done id={a} planId={c} />;
    return <Network key={a} id={a} />;
  }
  if (kind === "country") {
    const country = countries.find((x) => x.slug === a);
    return <Browse key={hash} initialCountry={country?.id} />;
  }
  if (kind === "styles") return <Styles />;
  if (kind === "browse") return <Browse key={hash} />;
  return <Landing />;
}
