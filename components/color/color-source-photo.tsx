import Image from "next/image";

export function ColorSourcePhoto({
  src,
  undertoneLabel,
}: {
  src: string | null;
  undertoneLabel: string;
}) {
  if (!src) return null;

  return (
    <figure className="w-full max-w-[14rem] shrink-0 space-y-2">
      <div className="relative aspect-[3/4] overflow-hidden rounded-[1.3rem] border border-border bg-mist">
        <Image
          src={src}
          alt={`Photo used for your ${undertoneLabel} coloring`}
          fill
          unoptimized
          className="object-contain"
        />
      </div>
      <figcaption className="text-xs text-muted-foreground">
        Your uploaded photo — this is what your {undertoneLabel.toLowerCase()}{" "}
        coloring is based on.
      </figcaption>
    </figure>
  );
}
