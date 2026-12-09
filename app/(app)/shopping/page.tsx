import Link from "next/link";
import { connection } from "next/server";

import { ProductCard } from "@/components/shopping/product-card";
import { ShoppingEmailOptInForm } from "@/components/shopping/email-opt-in-form";
import { ShoppingProviderBanner } from "@/components/shopping/provider-status-banner";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import { imageToShoppingQuery } from "@/lib/shopping/image-query";
import { BUDGET_FILTERS } from "@/lib/shopping/options";
import {
  getShoppingEmailOptIn,
  getShoppingProviderBanner,
  searchAndIngestProducts,
} from "@/lib/shopping/service";
import { cn } from "@/lib/utils";

export const metadata = { title: "Shopping" };
export const instant = false;

type SearchParams = Promise<{
  q?: string;
  budget?: string;
  style?: string;
  image_url?: string;
}>;

function reviewsOf(value: unknown) {
  if (!value) return null;
  if (Array.isArray(value)) return value[0] ?? null;
  return value as { rating: number | null; review_count: number };
}

export default async function ShoppingPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connection();
  const user = await requireUser();
  const params = await searchParams;
  const providers = await getShoppingProviderBanner();
  const emailOptIn = await getShoppingEmailOptIn(user.id);

  const budget = params.budget?.trim() || undefined;
  const style = params.style?.trim() || undefined;
  const imageUrl = params.image_url?.trim() || "";

  let query = params.q?.trim() || "";
  let searchError: string | null = null;

  if (imageUrl) {
    const extracted = await imageToShoppingQuery(imageUrl);
    if (!extracted.ok) {
      searchError = extracted.error;
    } else {
      query = extracted.query;
    }
  }

  let items: Awaited<
    ReturnType<typeof searchAndIngestProducts>
  >["items"] = [];
  let usedQuery = query;

  if (query && !searchError) {
    const result = await searchAndIngestProducts(user.id, {
      query,
      budget,
      style,
    });
    items = result.items;
    usedQuery = result.query;
    if (result.error === "amazon_not_configured") {
      searchError = "Amazon is not configured yet.";
    } else if (result.error) {
      searchError = String(result.error);
    }
  }

  const anyConfigured = providers.some((p) => p.configured);

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">
          Shopping
        </p>
        <h1 className="font-display text-4xl tracking-tight">Find pieces</h1>
        <p className="max-w-2xl text-muted-foreground">
          Real Amazon results with labeled affiliate links. Flipkart and Myntra
          stay unavailable until those APIs are connected.
        </p>
        <Link
          href="/shopping/wishlist"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          Wishlist
        </Link>
      </header>

      <ShoppingProviderBanner providers={providers} />

      <section className="space-y-4 rounded-[1.3rem] border border-border bg-card p-5">
        <form className="space-y-3" action="/shopping" method="get">
          <label className="block space-y-1.5">
            <span className="text-xs tracking-wide text-muted-foreground uppercase">
              Search
            </span>
            <input
              name="q"
              defaultValue={params.q || ""}
              placeholder="Navy oxford shirt, leather sneakers…"
              className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm"
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <label className="space-y-1 text-sm">
              <span className="text-xs text-muted-foreground uppercase">
                Budget
              </span>
              <select
                name="budget"
                defaultValue={budget || "any"}
                className="block h-9 rounded-lg border border-border bg-background px-2"
              >
                {BUDGET_FILTERS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="min-w-40 flex-1 space-y-1 text-sm">
              <span className="text-xs text-muted-foreground uppercase">
                Style hint
              </span>
              <input
                name="style"
                defaultValue={style || ""}
                placeholder="minimal, classic…"
                className="block h-9 w-full rounded-lg border border-border bg-background px-2"
              />
            </label>
            <div className="flex items-end">
              <button type="submit" className={cn(buttonVariants())}>
                Search
              </button>
            </div>
          </div>
        </form>

        <form
          className="space-y-2 border-t border-border pt-4"
          action="/shopping"
          method="get"
        >
          <p className="text-xs tracking-wide text-muted-foreground uppercase">
            Inspiration image URL
          </p>
          <div className="flex flex-wrap gap-2">
            <input
              name="image_url"
              defaultValue={imageUrl}
              placeholder="https://…"
              className="h-9 min-w-60 flex-1 rounded-lg border border-border bg-background px-3 text-sm"
            />
            {budget ? <input type="hidden" name="budget" value={budget} /> : null}
            <button
              type="submit"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Search by image
            </button>
          </div>
          <p className="text-xs text-muted-foreground">
            Vision extracts a query, then Amazon search runs — no invented
            products if sources are down.
          </p>
        </form>

        <div className="border-t border-border pt-4">
          <p className="mb-2 text-sm text-muted-foreground">
            Weekly email picks (opt-in).
          </p>
          <ShoppingEmailOptInForm optedIn={emailOptIn} />
        </div>
      </section>

      {searchError ? (
        <p className="text-sm text-destructive">{searchError}</p>
      ) : null}

      {query && items.length === 0 && !searchError ? (
        <div className="rounded-[1.3rem] border border-border bg-card px-5 py-10 text-center">
          <p className="font-display text-2xl tracking-tight">No matches</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {anyConfigured
              ? `Nothing for “${usedQuery}”. Try another query or budget.`
              : "Configure Amazon credentials to search."}
          </p>
        </div>
      ) : null}

      {items.length > 0 ? (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Results for “{usedQuery}”
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <ProductCard
                key={item.id}
                item={{
                  id: item.id,
                  title: item.title,
                  brand: item.brand,
                  image_url: item.image_url,
                  provider: item.provider,
                  saved: item.saved,
                  offers: item.offers,
                  reviews: reviewsOf(item.reviews),
                }}
              />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
