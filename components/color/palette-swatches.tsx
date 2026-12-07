import { labelFor, PALETTE_ROLES } from "@/lib/color/options";
import type { PaletteSwatch } from "@/lib/color/schemas";

export function PaletteSwatches({
  swatches,
}: {
  swatches: Array<Pick<PaletteSwatch, "name" | "hex" | "role"> & { note?: string }>;
}) {
  if (!swatches.length) {
    return (
      <p className="text-sm text-muted-foreground">No palette swatches yet.</p>
    );
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {swatches.map((swatch) => (
        <li
          key={`${swatch.hex}-${swatch.name}-${swatch.role}`}
          className="flex gap-3"
        >
          <span
            aria-hidden
            className="mt-0.5 h-12 w-12 shrink-0 rounded-lg border border-border"
            style={{ backgroundColor: swatch.hex }}
          />
          <div className="min-w-0">
            <p className="font-medium text-foreground">{swatch.name}</p>
            <p className="text-xs text-muted-foreground">
              {swatch.hex} · {labelFor(PALETTE_ROLES, swatch.role)}
            </p>
            {swatch.note ? (
              <p className="mt-1 text-sm text-muted-foreground">{swatch.note}</p>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
