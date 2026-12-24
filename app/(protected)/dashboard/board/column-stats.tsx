import { cn } from "@/lib/utils";
import { headcount } from "@/app/(protected)/dashboard/board/headcount";
import type { GuestRow } from "@/app/(protected)/dashboard/board/types";

/**
 * Column head-count: one `guests` figure per column. There is no adults/kids
 * split any more (the RSVP form asks for a single guest count), so the
 * Attending column no longer shows separate adults and kids totals.
 *
 * The figures are tabular: these numbers change under a drag, and proportional
 * digits make the whole row re-flow when a count crosses 9 or 99.
 *
 * The figure is full ink and the unit is the tertiary tone, which clears 4.5:1
 * on the white page (5.69:1) and on all three lane washes (4.58:1 at the
 * tightest, the clay one) — the two grounds this row actually renders on.
 */
function Stat({ value, unit, size }: { value: number; unit: string; size?: "sm" }) {
  return (
    <div className="flex items-baseline gap-1.5 whitespace-nowrap">
      <span
        className={cn(
          "leading-none tabular-nums text-foreground",
          size === "sm" ? "text-2xl" : "text-3xl",
        )}
      >
        {value}
      </span>
      <span className="label-caps text-muted-foreground">{unit}</span>
    </div>
  );
}

export function ColumnStats({ cards, size }: { cards: GuestRow[]; size?: "sm" }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      <Stat value={headcount(cards)} unit="guests" size={size} />
    </div>
  );
}
