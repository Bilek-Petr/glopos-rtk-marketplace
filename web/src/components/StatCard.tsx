/* Label on top, big number below. The number sits at the bottom so the three cards line up
   even when one label wraps to two lines. */
export function StatCard({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-lg bg-card p-5 shadow-soft">
      <div className="text-caption uppercase tracking-[0.08em] text-muted-foreground">{label}</div>
      <div className="text-display tabular-nums">{value}</div>
    </div>
  );
}
