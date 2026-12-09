import type { ShoppingProviderAdapter } from "@/lib/shopping/providers/types";

export const myntraAdapter: ShoppingProviderAdapter = {
  id: "myntra",
  isConfigured() {
    return false;
  },
  async searchProducts() {
    return {
      provider: "myntra",
      ok: false,
      skipped: true,
      drafts: [],
      error: "Myntra is not configured yet.",
    };
  },
};
