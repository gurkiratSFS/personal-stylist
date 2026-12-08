import Image from "next/image";
import Link from "next/link";

import { PRODUCT_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";

type BrandLogoVariant = "mark" | "wordmark" | "full";

type BrandLogoProps = {
  variant?: BrandLogoVariant;
  href?: string;
  className?: string;
  /** Light mark for dark backgrounds (footer, overlays). */
  inverse?: boolean;
  priority?: boolean;
  /** Optional line under the wordmark (e.g. sidebar tagline). */
  tagline?: string;
};

function Mark({
  className,
  inverse,
}: {
  className?: string;
  inverse?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- SVG mark keeps currentColor + crisp edges
    <img
      src="/logo-mark.svg"
      alt=""
      width={32}
      height={32}
      className={cn(
        "size-8 shrink-0 object-contain",
        inverse && "brightness-0 invert",
        className,
      )}
      aria-hidden
    />
  );
}

function Wordmark({
  className,
  inverse,
  tagline,
}: {
  className?: string;
  inverse?: boolean;
  tagline?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Mark className="size-7" inverse={inverse} />
      <span className="min-w-0">
        <span
          className={cn(
            "block font-body text-lg font-semibold leading-none tracking-[0.22em] uppercase",
            inverse && "text-inherit",
          )}
        >
          {PRODUCT_NAME}
        </span>
        {tagline ? (
          <span className="mt-1.5 block text-xs font-normal tracking-normal text-muted-foreground normal-case">
            {tagline}
          </span>
        ) : null}
      </span>
    </span>
  );
}

function FullLockup({
  className,
  priority,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src="/logo.png"
      alt={PRODUCT_NAME}
      width={480}
      height={320}
      priority={priority}
      className={cn("h-auto w-full max-w-xs object-contain", className)}
    />
  );
}

export function BrandLogo({
  variant = "wordmark",
  href,
  className,
  inverse,
  priority,
  tagline,
}: BrandLogoProps) {
  const content =
    variant === "mark" ? (
      <Mark className={className} inverse={inverse} />
    ) : variant === "full" ? (
      <FullLockup className={className} priority={priority} />
    ) : (
      <Wordmark className={className} inverse={inverse} tagline={tagline} />
    );

  if (!href) {
    return (
      <span className="inline-flex items-center" aria-label={PRODUCT_NAME}>
        {content}
      </span>
    );
  }

  return (
    <Link
      href={href}
      className="inline-flex items-center transition-opacity hover:opacity-90"
      aria-label={`${PRODUCT_NAME} home`}
    >
      {content}
    </Link>
  );
}
