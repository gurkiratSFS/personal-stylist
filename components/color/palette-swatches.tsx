import { labelFor, PALETTE_ROLES } from "@/lib/color/options";
import type { PaletteSwatch } from "@/lib/color/schemas";

const ROLE_ORDER = PALETTE_ROLES.map((role) => role.value);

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

  const known = new Set<string>(ROLE_ORDER);
  const groups = [
    ...ROLE_ORDER.map((role) => ({
      role,
      items: swatches.filter((swatch) => swatch.role === role),
    })),
    {
      role: "other",
      items: swatches.filter((swatch) => !known.has(swatch.role)),
    },
  ].filter((group) => group.items.length > 0);

  return (
    <div className="space-y-6">
      {groups.map((group) => {
        const meta = PALETTE_ROLES.find((role) => role.value === group.role);
        return (
          <section key={group.role} className="space-y-3">
            <div>
              <h3 className="font-medium text-foreground">
                {meta?.label ?? "Other colors"}
              </h3>
              {meta?.hint ? (
                <p className="mt-1 text-sm text-muted-foreground">{meta.hint}</p>
              ) : null}
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {group.items.map((swatch) => (
                <li
                  key={`${swatch.hex}-${swatch.name}-${swatch.role}`}
                  className="flex gap-3 rounded-xl border border-border bg-card/40 p-3"
                >
                  <span
                    aria-hidden
                    className="mt-0.5 h-12 w-12 shrink-0 rounded-lg border border-border"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <div className="min-w-0">
                    <p className="font-medium text-foreground">{swatch.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {labelFor(PALETTE_ROLES, swatch.role) ?? swatch.role}
                    </p>
                    {swatch.note ? (
                      <p className="mt-1 text-sm text-muted-foreground">{swatch.note}</p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
