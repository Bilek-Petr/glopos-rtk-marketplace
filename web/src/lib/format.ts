export const fmtDate = (d: Date) =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/* A plan runs for a fixed period from today; the period comes from Glopos. */
export function termOf(days: number) {
  const start = new Date();
  const end = new Date(start);
  end.setDate(end.getDate() + days);
  return { start, end };
}

/* Credits expire a set number of months after purchase (a placeholder value for now). */
export function creditTermOf(months: number) {
  const start = new Date();
  const end = new Date(start);
  end.setMonth(end.getMonth() + months);
  return { start, end };
}

/* "30, 90 and 365": a short spoken list. */
export const listOf = (items: (string | number)[]) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
