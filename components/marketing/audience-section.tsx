export function AudienceSection({
  eyebrow = "Who it’s for",
  title,
  description,
  items,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  items: readonly { title: string; body: string }[];
}) {
  return (
    <section className="border-b border-border bg-mist/50 py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs tracking-[0.2em] text-accent uppercase">
            {eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-4xl">
            {title}
          </h2>
          {description ? (
            <p className="mt-3 text-muted-foreground">{description}</p>
          ) : null}
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-border bg-card p-6"
            >
              <h3 className="font-display text-xl">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
