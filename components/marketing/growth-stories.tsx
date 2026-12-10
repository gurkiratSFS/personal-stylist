import { getCachedFeaturedGrowthStories } from "@/lib/growth/marketing-stories";

export async function GrowthStories() {
  const { source, rows } = await getCachedFeaturedGrowthStories(6);

  return (
    <section className="border-b border-border bg-mist/40 py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs tracking-[0.2em] text-accent uppercase">
            Real practice
          </p>
          <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
            Growth stories from people building a wardrobe habit
          </h2>
          <p className="mt-3 text-muted-foreground">
            Opt-in only, practice-focused highlights — never private photos.
            {source === "examples" ? " Sample stories shown until members feature theirs." : null}
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {rows.map((row) => {
            const stats = (row.stats ?? {}) as Record<string, string | number>;
            const statLine = Object.entries(stats)
              .slice(0, 3)
              .map(([k, v]) => `${k}: ${v}`)
              .join(" · ");
            return (
              <article key={row.id} className="space-y-3">
                <h3 className="font-display text-xl">{row.display_name}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {row.blurb}
                </p>
                {statLine ? (
                  <p className="text-xs tracking-wide text-accent/80 uppercase">
                    {statLine}
                  </p>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
