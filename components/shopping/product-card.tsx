import Image from "next/image";
import Link from "next/link";

import { WishlistButton } from "@/components/shopping/wishlist-button";
import { affiliateDisclosureLabel } from "@/lib/shopping/affiliate";
import { formatMoney } from "@/lib/shopping/currency";
import { labelFor, SHOPPING_RETAILERS } from "@/lib/shopping/options";

export type ProductCardItem = {
  id: string;
  title: string;
  brand: string | null;
  image_url: string | null;
  provider: string;
  saved: boolean;
  offers: Array<{
    retailer: string;
    price: number | null;
    currency: string;
    product_url: string;
    is_affiliate: boolean;
  }>;
  reviews?: { rating: number | null; review_count: number } | null;
};

export function ProductCard({ item }: { item: ProductCardItem }) {
  const offer = item.offers[0];
  const price = formatMoney(offer?.price, offer?.currency);
  const retailer =
    labelFor(SHOPPING_RETAILERS, offer?.retailer || item.provider) ??
    item.provider;

  return (
    <article className="flex flex-col overflow-hidden rounded-[1.2rem] border border-border bg-card">
      <Link
        href={`/shopping/${item.id}`}
        className="relative block aspect-square bg-mist"
      >
        {item.image_url ? (
          <Image
            src={item.image_url}
            alt=""
            fill
            unoptimized
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
            No image
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
          {retailer}
          {item.brand ? ` · ${item.brand}` : ""}
        </p>
        <Link
          href={`/shopping/${item.id}`}
          className="font-display text-xl leading-snug tracking-tight hover:underline"
        >
          {item.title}
        </Link>
        <p className="text-sm">
          {price ?? "Price unavailable"}
          {item.reviews?.rating != null
            ? ` · ${item.reviews.rating.toFixed(1)}★`
            : ""}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          {offer ? (
            <a
              href={offer.product_url}
              target="_blank"
              rel="noreferrer sponsored"
              className="text-xs text-muted-foreground underline-offset-4 hover:underline"
            >
              {affiliateDisclosureLabel(offer.is_affiliate)}
            </a>
          ) : (
            <span />
          )}
          <WishlistButton productId={item.id} saved={item.saved} />
        </div>
      </div>
    </article>
  );
}
