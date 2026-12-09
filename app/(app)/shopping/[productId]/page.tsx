import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { WishlistButton } from "@/components/shopping/wishlist-button";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import {
  affiliateDisclosureLabel,
  requireAffiliateDisclosure,
} from "@/lib/shopping/affiliate";
import { formatMoney } from "@/lib/shopping/currency";
import { labelFor, SHOPPING_RETAILERS } from "@/lib/shopping/options";
import { getProductDetail } from "@/lib/shopping/service";
import { cn } from "@/lib/utils";

export const metadata = { title: "Product" };
export const instant = false;

function reviewsOf(value: unknown) {
  if (!value) return null;
  if (Array.isArray(value)) return value[0] ?? null;
  return value as {
    rating: number | null;
    review_count: number;
    summary_text?: string | null;
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  await connection();
  const user = await requireUser();
  const { productId } = await params;
  const product = await getProductDetail(user.id, productId);
  if (!product) notFound();

  const offers = product.offers ?? [];
  const primary = offers[0];
  const secondary = offers[1];
  const reviews = reviewsOf(product.reviews);
  const disclosure = primary
    ? requireAffiliateDisclosure({
        product_url: primary.product_url,
        is_affiliate: primary.is_affiliate,
      })
    : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-3 text-sm">
        <Link href="/shopping" className="text-muted-foreground underline">
          ← Search
        </Link>
        <Link
          href="/shopping/wishlist"
          className="text-muted-foreground underline"
        >
          Wishlist
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
        <div className="relative aspect-square overflow-hidden rounded-[1.3rem] border border-border bg-mist">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt=""
              fill
              unoptimized
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
              No image
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            <p className="text-xs tracking-[0.18em] text-accent uppercase">
              {labelFor(SHOPPING_RETAILERS, product.provider)}
              {product.brand ? ` · ${product.brand}` : ""}
            </p>
            <h1 className="font-display text-4xl tracking-tight">
              {product.title}
            </h1>
            <p className="text-lg">
              {formatMoney(primary?.price, primary?.currency) ??
                "Price unavailable"}
              {reviews?.rating != null
                ? ` · ${reviews.rating.toFixed(1)}★ (${reviews.review_count})`
                : ""}
            </p>
          </div>

          {product.description ? (
            <p className="text-muted-foreground whitespace-pre-wrap">
              {product.description}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <WishlistButton productId={product.id} saved={product.saved} />
            {primary ? (
              <a
                href={primary.product_url}
                target="_blank"
                rel="noreferrer sponsored"
                className={cn(buttonVariants({ size: "sm" }))}
              >
                {affiliateDisclosureLabel(primary.is_affiliate)}
              </a>
            ) : null}
          </div>

          {disclosure?.ok && disclosure.disclosure ? (
            <p className="text-xs text-muted-foreground">
              {disclosure.disclosure}
            </p>
          ) : null}

          {secondary ? (
            <div className="rounded-[1.2rem] border border-border bg-card p-4 space-y-2">
              <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                Compare offer
              </p>
              <p className="text-sm">
                {labelFor(SHOPPING_RETAILERS, secondary.retailer)} ·{" "}
                {formatMoney(secondary.price, secondary.currency) ?? "—"}
              </p>
              <a
                href={secondary.product_url}
                target="_blank"
                rel="noreferrer sponsored"
                className="text-sm underline"
              >
                {affiliateDisclosureLabel(secondary.is_affiliate)}
              </a>
            </div>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Link
              href="/wardrobe/combinations"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Try in wardrobe
            </Link>
            <Link
              href="/analyze?new=1"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Analyze a look
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
