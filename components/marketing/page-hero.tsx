import Image from "next/image";

export function PageHero({
  eyebrow,
  title,
  description,
  image = "/images/hero-editorial.jpg",
}: {
  eyebrow: string;
  title: string;
  description: string;
  image?: string;
}) {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <Image
        src={image}
        alt=""
        fill
        priority
        className="object-cover object-[center_25%]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/55" />
      <div className="absolute inset-0 bg-gradient-to-t from-background/40 via-transparent to-background/30" />
      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <p className="text-xs tracking-[0.2em] text-accent uppercase">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl tracking-tight sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          {description}
        </p>
      </div>
    </section>
  );
}
