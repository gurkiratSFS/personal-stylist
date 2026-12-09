import Link from "next/link";
import { connection } from "next/server";

import { ProductCard } from "@/components/shopping/product-card";
import { requireUser } from "@/lib/auth/session";
import { listWishlist } from "@/lib/shopping/service";

export const metadata = { title: "Wishlist" };
export const instant = false;

function reviewsOf(value: unknown) {
  if (!value) return null;
  if (Array.isArray(value)) return value[0] ?? null;
  return value as { rating: number | null; review_count: number };
}

export default async function ShoppingWishlistPage() {
  await connection();
  const user = await requireUser();
  const { items } = await listWishlist(user.id);
  const saved = items.filter((row) => row.product);

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">
          Shopping
        </p>
        <h1 className="font-display text-4xl tracking-tight">Wishlist</h1>
        <p className="max-w-2xl text-muted-foreground">
          Private saves — only you can see these.
        </p>
      </header>

      {saved.length === 0 ? (
        <div className="rounded-[1.3rem] border border-border bg-card px-5 py-10 text-center">
          <p className="font-display text-2xl tracking-tight">Nothing saved</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Search shopping and save pieces you want to revisit.
          </p>
          <Link href="/shopping" className="mt-4 inline-block text-sm underline">
            Back to search
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((row) => {
            const product = row.product!;
            return (
              <ProductCard
                key={row.id}
                item={{
                  id: product.id,
                  title: product.title,
                  brand: product.brand,
                  image_url: product.image_url,
                  provider: product.provider,
                  saved: true,
                  offers: product.offers,
                  reviews: reviewsOf(product.reviews),
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
