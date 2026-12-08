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
};

function Mark({
  className,
  inverse,
}: {
  className?: string;
  inverse?: boolean;
}) {
  return (
    <Image
      src="/logo-mark.png"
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
}: {
  className?: string;
  inverse?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Mark className="size-7" inverse={inverse} />
      <span className="font-body text-lg font-semibold tracking-[0.22em] uppercase">
        {PRODUCT_NAME}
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
}: BrandLogoProps) {
  const content =
    variant === "mark" ? (
      <Mark className={className} inverse={inverse} />
    ) : variant === "full" ? (
      <FullLockup className={className} priority={priority} />
    ) : (
      <Wordmark className={className} inverse={inverse} />
    );

  if (!href) {
    return (
      <span className="inline-flex" aria-label={PRODUCT_NAME}>
        {content}
      </span>
    );
  }

  return (
    <Link
      href={href}
      className="inline-flex transition-opacity hover:opacity-90"
      aria-label={`${PRODUCT_NAME} home`}
    >
      {content}
    </Link>
  );
}
