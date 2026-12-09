import type { ShoppingProviderAdapter } from "@/lib/shopping/providers/types";

export const flipkartAdapter: ShoppingProviderAdapter = {
  id: "flipkart",
  isConfigured() {
    return false;
  },
  async searchProducts() {
    return {
      provider: "flipkart",
      ok: false,
      skipped: true,
      drafts: [],
      error: "Flipkart is not configured yet.",
    };
  },
};
