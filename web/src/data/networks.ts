/* Dummy data. 60 networks, 16 of them can be activated on Glopos (the "Demo ... Network" ones).
   A Glopos client offers subscription plans, credit packs, or both (Netherlands and Norway: credits only;
   Austria, Czechia, France, UK, Canada: both; the rest: subscriptions only).
   Prices, plans and the Demo networks are placeholders. Network and operator names are the real
   ones where we know them (RTKfix list and public names); check them before showing a client.
   `country` is the numeric ISO id. */
export interface Network {
  id: string;
  country: string;
  name: string;
  operator: string;
  type: "National" | "Commercial" | "Cloud" | "Not specified";
  glopos: boolean;
  price: string;
  unit?: string; // period shown next to the price (external providers)
  from?: boolean; // Glopos clients with several offers show "from" the cheapest one
  desc?: string;
  networkType?: string;
  constellations?: string;
  formats?: string;
  plans?: Plan[]; // Subscription plans (tiers with features), each with one fixed period set in Glopos (Glopos clients only)
  credits?: CreditPack[]; // Credit packs (Glopos clients only). A provider can offer plans, credits or both
  creditMonths?: number; // credits expire this many months after purchase (placeholder value)
  checked?: string; // external providers: when the price was checked
}

export interface Plan {
  id: string;
  name: string; // tier name (placeholder)
  features: string[]; // what the tier includes (placeholder)
  days: number; // each tier has one fixed period
  price: string;
}

export interface CreditPack {
  id: string;
  credits: number;
  price: string;
}

/* Placeholder tiers: the real names and features come from each provider's Glopos setup (open question D12).
   glo() gives a provider's plans these tiers in order, cheapest first. */
const TIERS: { name: string; features: string[] }[] = [
  { name: "Basic", features: ["1 device", "Email support"] },
  { name: "Standard", features: ["3 devices", "Email support"] },
  { name: "Pro", features: ["10 devices", "Priority support"] },
];
const P = (days: number, price: string): Plan => ({ id: "d" + days, name: "", features: [], days, price });
const C = (credits: number, price: string): CreditPack => ({ id: "c" + credits, credits, price });
const amount = (price: string) => Number(price.replace(/[^0-9.]/g, ""));
const SPEC = { networkType: "Nearest base, VRS", constellations: "BeiDou, Galileo, GLONASS, GPS", formats: "MSM4, RTCM 3.2" };

const AUT = "040", CZE = "203", DEU = "276", FRA = "250", GBR = "826", NLD = "528", POL = "616";
const SVK = "703", SVN = "705", LTU = "440", LUX = "442", NOR = "578", TUR = "792", IND = "356";
const ZAF = "710", MAR = "504", ARG = "032", CAN = "124";
const DEMO = "Demo Provider s.r.o.";
const DEMO_OP = "Demo Operator";

type Type = Network["type"];
/* External provider: you finish the purchase on its site. */
const ext = (id: string, country: string, name: string, operator: string, type: Type, price: string, unit: string | undefined = "year"): Network =>
  ({ id, country, name, operator, type, glopos: false, price, unit });
/* Glopos client: activated here. Offers subscription plans, credit packs, or both; the price shown is the cheapest. */
const glo = (id: string, country: string, name: string, plans: Plan[], credits: CreditPack[] = []): Network => {
  const prices = [...plans.map((p) => p.price), ...credits.map((c) => c.price)];
  const cheapest = prices.reduce((a, b) => (amount(b) < amount(a) ? b : a));
  return {
    id,
    country,
    name,
    operator: DEMO,
    type: "Commercial",
    glopos: true,
    price: cheapest,
    from: prices.length > 1,
    plans: plans.length
      ? plans.map((p, i) => {
          const t = TIERS[plans.length === 2 && i === 1 ? 2 : i];
          return { ...p, name: t.name, features: t.features };
        })
      : undefined,
    credits: credits.length ? credits : undefined,
    creditMonths: credits.length ? 12 : undefined,
  };
};

const list: Network[] = [
  // Austria
  ext("apos", AUT, "APOS", "BEV", "National", "€90"),
  ext("eposa", AUT, "EPOSA", "EPOSA", "Commercial", "€250"),
  glo("demo", AUT, "Demo Network", [P(30, "€29"), P(90, "€79"), P(365, "€290")], [C(100, "€25"), C(500, "€110"), C(1000, "€200")]),
  // Czechia
  ext("vesog", CZE, "VESOG", "VESOG", "Not specified", "€100"),
  ext("czepos", CZE, "CZEPOS", "Czech Office for Surveying, Mapping and Cadastre", "National", "€70"),
  ext("topnet-cz", CZE, "TopNET Live Czechia", "Topcon", "Commercial", "€210"),
  glo("demo-cz", CZE, "Demo Czech Network", [P(30, "€25"), P(180, "€125")], [C(50, "€20"), C(200, "€70")]),
  glo("demo-cz-prague", CZE, "Demo Prague Network", [P(30, "€27"), P(90, "€72"), P(365, "€260")]),
  glo("demo-cz-moravia", CZE, "Demo Moravia Network", [P(14, "€15"), P(30, "€24")]),
  // Germany
  ext("sapos", DEU, "SAPOS", "SAPOS", "Not specified", "€120"),
  ext("ascos", DEU, "ascos", "ALLSAT", "Commercial", "€260"),
  ext("smartnet-de", DEU, "HxGN SmartNet Germany", "Hexagon", "Commercial", "€390"),
  ext("vrsnow-de", DEU, "Trimble VRS Now Germany", "Trimble", "Commercial", "€420"),
  glo("demo-de", DEU, "Demo Germany Network", [P(30, "€32"), P(365, "€320")]),
  // France
  ext("regina", FRA, "REGINA-CNES", "CNES", "Not specified", "€40"),
  ext("orpheon", FRA, "Orphéon", "Geodata Diffusion", "Commercial", "€300"),
  ext("teria", FRA, "TERIA", "Hexagon", "Commercial", "€280"),
  glo("demo-fr", FRA, "Demo France Network", [P(30, "€30"), P(90, "€80")], [C(100, "€28"), C(300, "€75")]),
  // United Kingdom
  ext("uk", GBR, "RTKF.net UK", "RTKF.net", "Cloud", "€150"),
  ext("osnet", GBR, "OS Net", "Ordnance Survey", "National", "€180"),
  ext("smartnet-uk", GBR, "HxGN SmartNet UK", "Hexagon", "Commercial", "€410"),
  glo("demo-uk", GBR, "Demo UK Network", [P(30, "€28"), P(180, "€140"), P(365, "€260")], [C(100, "€30"), C(400, "€110"), C(1000, "€240")]),
  // Poland
  ext("agh", POL, "AGH Poland", "AGH", "Not specified", "€50"),
  ext("asg-eupos", POL, "ASG-EUPOS", "Head Office of Geodesy and Cartography", "National", "Free", undefined),
  ext("tpi", POL, "TPI NETpro", "TPI", "Commercial", "€190"),
  glo("demo-pl", POL, "Demo Poland Network", [P(30, "€22"), P(90, "€60")]),
  // Netherlands
  ext("nl-survey", NLD, "Netherlands Surveying", "06-gps.nl", "Cloud", "€200"),
  ext("nl-agri", NLD, "Netherlands Agriculture", "movertk.nl", "Cloud", "€180"),
  ext("kadnap", NLD, "KADNAP", "Kadaster", "National", "€110"),
  glo("demo-nl", NLD, "Demo Netherlands Network", [], [C(100, "€33"), C(500, "€150")]),
  // Norway
  ext("satref-no", NOR, "SATREF Norway", "Norwegian Mapping Authority", "Not specified", "€110"),
  ext("cpos", NOR, "CPOS", "Norwegian Mapping Authority", "National", "€130"),
  glo("demo-no", NOR, "Demo Norway Network", [], [C(100, "€36"), C(250, "€80"), C(500, "€150")]),
  // Slovenia
  ext("slovenija", SVN, "Slovenija", "Surveying and mapping institute of Slovenia", "Not specified", "€80"),
  ext("signal", SVN, "SIGNAL", "Surveying and Mapping Authority of Slovenia", "National", "€75"),
  glo("demo-si", SVN, "Demo Slovenia Network", [P(30, "€20"), P(90, "€55")]),
  // Slovakia, Lithuania, Luxembourg
  ext("skpos", SVK, "SKPOS", "GKU Bratislava", "Not specified", "€60"),
  ext("demo-sk", SVK, "Demo Slovakia Cloud Network", DEMO_OP, "Cloud", "€95"),
  ext("litpos", LTU, "Litpos Lithuania", "Litpos", "Not specified", "€70"),
  ext("demo-lt", LTU, "Demo Lithuania Network", DEMO_OP, "Commercial", "€85"),
  ext("spslux", LUX, "SPSLUX", "SPSLUX", "Not specified", "Free", undefined),
  ext("demo-lu", LUX, "Demo Luxembourg Cloud Network", DEMO_OP, "Cloud", "€90"),
  // Türkiye
  ext("tusaga", TUR, "TUSAGA-AKTIF", "Not specified", "Not specified", "€60"),
  ext("demo-tr", TUR, "Demo Türkiye Network", DEMO_OP, "Commercial", "€75"),
  glo("demo-tr-glo", TUR, "Demo Türkiye Activate Network", [P(30, "€18"), P(180, "€95")]),
  // India
  ext("demo-in-survey", IND, "Demo India Surveying Network", DEMO_OP, "Commercial", "€120"),
  ext("demo-in-agri", IND, "Demo India Agriculture Network", DEMO_OP, "Commercial", "€110"),
  glo("demo-in", IND, "Demo India Network", [P(30, "€19")]),
  // Africa
  ext("trignet", ZAF, "Trignet SA", "Trignet", "Not specified", "€90"),
  ext("smartnet-za", ZAF, "HxGN SmartNet South Africa", "Hexagon", "Commercial", "€350"),
  glo("demo-za", ZAF, "Demo South Africa Network", [P(30, "€26"), P(365, "€250")]),
  ext("demo-ma", MAR, "Demo Morocco Network", DEMO_OP, "Commercial", "€150"),
  ext("demo-ma-cloud", MAR, "Demo Morocco Cloud Network", DEMO_OP, "Cloud", "€130"),
  // Argentina
  ext("igna", ARG, "IGNA", "Instituto Geográfico Nacional", "National", "Free", undefined),
  ext("ramsac", ARG, "RAMSAC NTRIP", "RAMSAC", "Not specified", "€40"),
  ext("demo-ar", ARG, "Demo Argentina Cloud Network", DEMO_OP, "Cloud", "€65"),
  glo("demo-ar-glo", ARG, "Demo Argentina Network", [P(30, "€21"), P(90, "€58")]),
  // Canada
  ext("cacs", CAN, "CACS", "Natural Resources Canada", "National", "Free", undefined),
  ext("smartnet-ca", CAN, "HxGN SmartNet Canada", "Hexagon", "Commercial", "€370"),
  glo("demo-ca", CAN, "Demo Canada Network", [P(14, "€19"), P(30, "€35"), P(365, "€350")], [C(100, "€32"), C(500, "€140")]),
];

export const networks: Network[] = list
  .map((n) => ({
    ...n,
    desc: n.desc ?? (n.glopos ? "A dummy network that shows the buying flow." : "A GNSS reference station network."),
    ...(n.glopos ? SPEC : { checked: "1 Nov" }),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export const networkById = (id: string) => networks.find((n) => n.id === id);

/* What was chosen on the plan step: a subscription plan or a credit pack. The id tells which. */
export type Offer = { kind: "subscription"; plan: Plan } | { kind: "credits"; pack: CreditPack };
export const offerOf = (n: Network, id: string): Offer | undefined => {
  const plan = n.plans?.find((p) => p.id === id);
  if (plan) return { kind: "subscription", plan };
  const pack = n.credits?.find((c) => c.id === id);
  return pack ? { kind: "credits", pack } : undefined;
};
