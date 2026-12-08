"use client";

import { useMemo, useState } from "react";

import { PaletteSwatches } from "@/components/color/palette-swatches";
import { Label } from "@/components/ui/label";
import {
  COLOR_OCCASIONS,
  COLOR_UNDERTONES,
  GARMENT_SEED_COLORS,
  labelFor,
} from "@/lib/color/options";
import {
  getOccasionPalettes,
  suggestFromGarmentColor,
} from "@/lib/color/suggestions";

export function ColorExplore({
  defaultUndertone,
}: {
  defaultUndertone: "warm" | "cool" | "neutral";
}) {
  const [undertone, setUndertone] = useState(defaultUndertone);
  const [seed, setSeed] = useState<(typeof GARMENT_SEED_COLORS)[number]["value"]>(
    GARMENT_SEED_COLORS[0].value,
  );
  const [occasion, setOccasion] = useState<string>("");

  const occasions = useMemo(() => getOccasionPalettes(undertone), [undertone]);
  const garment = useMemo(
    () =>
      suggestFromGarmentColor(
        seed,
        undertone,
        occasion || undefined,
      ),
    [seed, undertone, occasion],
  );

  return (
    <div className="space-y-10">
      <div className="space-y-2 max-w-sm">
        <Label htmlFor="explore-undertone">Undertone for suggestions</Label>
        <select
          id="explore-undertone"
          className="h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm"
          value={undertone}
          onChange={(event) =>
            setUndertone(event.target.value as "warm" | "cool" | "neutral")
          }
        >
          {COLOR_UNDERTONES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <p className="text-sm text-muted-foreground">
          {undertone === "warm"
            ? "Warm means gold, cream, and earth tones usually sit closer to your coloring than icy blue-white."
            : undertone === "cool"
              ? "Cool means crisp white, blue-gray, and berry usually stay clearer on you than orange or camel."
              : "Neutral means both warm and cool colors can work. Keep one quiet base so the outfit doesn’t fight itself."}
        </p>
      </div>

      <section className="space-y-4">
        <div>
          <h2 className="font-display text-3xl tracking-tight">Occasion palettes</h2>
          <p className="mt-1 text-muted-foreground">
            Clothing color sets that tend to sit well for {labelFor(COLOR_UNDERTONES, undertone)}.
          </p>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          {occasions.map((entry) => (
            <div
              key={entry.occasion}
              className="rounded-[1.2rem] border border-border bg-card/40 px-5 py-5 space-y-4"
            >
              <h3 className="font-medium text-foreground">{entry.label}</h3>
              <PaletteSwatches swatches={entry.swatches} />
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="font-display text-3xl tracking-tight">
            From a garment color
          </h2>
          <p className="mt-1 text-muted-foreground">
            Pick a seed color you already own; get complementary piece ideas.
          </p>
        </div>
        <div className="flex flex-wrap gap-4">
          <div className="space-y-2">
            <Label htmlFor="seed-color">Garment color</Label>
            <select
              id="seed-color"
              className="h-11 min-w-[12rem] rounded-lg border border-input bg-transparent px-2.5 text-sm"
              value={seed}
              onChange={(event) =>
                setSeed(
                  event.target
                    .value as (typeof GARMENT_SEED_COLORS)[number]["value"],
                )
              }
            >
              {GARMENT_SEED_COLORS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="seed-occasion">Occasion (optional)</Label>
            <select
              id="seed-occasion"
              className="h-11 min-w-[12rem] rounded-lg border border-input bg-transparent px-2.5 text-sm"
              value={occasion}
              onChange={(event) => setOccasion(event.target.value)}
            >
              <option value="">Any</option>
              {COLOR_OCCASIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="h-10 w-10 rounded-lg border border-border"
            style={{ backgroundColor: garment.seed.hex }}
          />
          <p className="text-sm text-muted-foreground">
            {garment.note}{" "}
            {undertone === "warm"
              ? `With ${garment.seed.label}, stay near cream, camel, and brown rather than stark blue-white.`
              : undertone === "cool"
                ? `With ${garment.seed.label}, stay near white, charcoal, and blue-gray rather than orange.`
                : `With ${garment.seed.label}, pair one stronger color with a quiet neutral.`}
          </p>
        </div>
        <ol className="list-decimal space-y-2 pl-5 text-foreground">
          {garment.suggestions.map((item) => (
            <li key={item.rank}>{item.content}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}
