import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { buttonVariants } from "@/components/ui/button";
import { PRODUCT_NAME } from "@/lib/brand";
import {
  getShareCardByToken,
  sanitizeSharePayload,
  shareOgPath,
} from "@/lib/growth/share";
import { getSiteUrl } from "@/lib/seo/site";
import { cn } from "@/lib/utils";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ token: string }>;
}): Promise<Metadata> {
  const { token } = await params;
  const card = await getShareCardByToken(token);
  if (!card) {
    return { title: `Share · ${PRODUCT_NAME}` };
  }
  const payload = sanitizeSharePayload(card.payload);
  const og = `${getSiteUrl()}${shareOgPath(token)}`;
  return {
    title: `${payload.title} · ${PRODUCT_NAME}`,
    description: payload.subtitle || "A practice highlight from DAILOOM.",
    openGraph: {
      title: payload.title,
      description: payload.subtitle,
      images: [{ url: og }],
    },
    twitter: {
      card: "summary_large_image",
      title: payload.title,
      description: payload.subtitle,
      images: [og],
    },
  };
}

export default async function PublicShareCardPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  await connection();
  const { token } = await params;
  const card = await getShareCardByToken(token);
  if (!card) notFound();
  const payload = sanitizeSharePayload(card.payload);

  return (
    <div className="min-h-full bg-gradient-to-b from-mist via-background to-mist/50">
      <div className="mx-auto flex min-h-full max-w-lg flex-col justify-center px-4 py-16 sm:px-6">
        <p className="text-xs tracking-[0.2em] text-accent uppercase">
          {PRODUCT_NAME}
        </p>
        <h1 className="mt-3 font-display text-4xl tracking-tight">
          {payload.title}
        </h1>
        {payload.subtitle ? (
          <p className="mt-3 text-muted-foreground">{payload.subtitle}</p>
        ) : null}
        <dl className="mt-8 grid gap-3 sm:grid-cols-2">
          {payload.stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-[1rem] border border-border bg-card px-4 py-3"
            >
              <dt className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                {stat.label}
              </dt>
              <dd className="mt-1 font-display text-2xl tracking-tight">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-sm text-muted-foreground">
          Abstract practice stats only — no private photos.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/signup" className={cn(buttonVariants({ size: "lg" }))}>
            Start your practice
          </Link>
          <Link
            href="/features"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            See features
          </Link>
        </div>
      </div>
    </div>
  );
}
