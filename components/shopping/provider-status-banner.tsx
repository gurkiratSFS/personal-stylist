import { SHOPPING_RETAILERS } from "@/lib/shopping/options";

export function ShoppingProviderBanner({
  providers,
}: {
  providers: Array<{ id: string; configured: boolean }>;
}) {
  const configured = providers.filter((p) => p.configured);
  const missing = providers.filter((p) => !p.configured);

  if (configured.length === 0) {
    return (
      <div className="rounded-[1.2rem] border border-accent/30 bg-mist px-4 py-4 text-sm">
        <p className="font-medium">Shopping sources are not configured</p>
        <p className="mt-1 text-muted-foreground">
          Add Amazon PA-API credentials (
          <code className="text-xs">AMAZON_ACCESS_KEY</code>,{" "}
          <code className="text-xs">AMAZON_SECRET_KEY</code>,{" "}
          <code className="text-xs">AMAZON_PARTNER_TAG</code>). Shopping never
          invents product cards.
        </p>
      </div>
    );
  }

  if (missing.length === 0) return null;

  return (
    <div className="rounded-[1.1rem] border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
      {missing.map((entry) => {
        const label =
          SHOPPING_RETAILERS.find((p) => p.value === entry.id)?.label ??
          entry.id;
        return (
          <p key={entry.id}>
            {label} is unavailable — that lane stays empty until credentials are
            ready.
          </p>
        );
      })}
    </div>
  );
}
