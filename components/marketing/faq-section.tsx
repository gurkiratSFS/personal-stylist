export function FaqSection({
  eyebrow = "FAQ",
  title,
  description,
  items,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  items: readonly { question: string; answer: string }[];
}) {
  return (
    <section className="border-b border-border py-20">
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
        <dl className="mx-auto max-w-3xl space-y-4">
          {items.map((item) => (
            <div
              key={item.question}
              className="rounded-2xl border border-border bg-card p-6"
            >
              <dt className="font-display text-xl tracking-tight">
                {item.question}
              </dt>
              <dd className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {item.answer}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
