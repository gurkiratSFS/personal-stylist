"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth/session";
import { imageToShoppingQuery } from "@/lib/shopping/image-query";
import {
  searchProductsSchema,
  shoppingEmailOptInSchema,
  wishlistProductSchema,
  unwishlistProductSchema,
} from "@/lib/shopping/schemas";
import {
  addToWishlist,
  removeFromWishlist,
  searchAndIngestProducts,
  setShoppingEmailOptIn,
} from "@/lib/shopping/service";

export type ShoppingActionState = {
  error: string | null;
  message: string | null;
  query?: string | null;
};

function revalidateShopping(productId?: string) {
  revalidatePath("/shopping");
  revalidatePath("/shopping/wishlist");
  revalidatePath("/home");
  if (productId) revalidatePath(`/shopping/${productId}`);
}

export async function searchProductsAction(
  _prev: ShoppingActionState,
  formData: FormData,
): Promise<ShoppingActionState> {
  const user = await requireUser();
  const parsed = searchProductsSchema.safeParse({
    query: String(formData.get("query") ?? ""),
    budget: formData.get("budget")
      ? String(formData.get("budget"))
      : undefined,
    style: formData.get("style") ? String(formData.get("style")) : undefined,
  });
  if (!parsed.success) {
    return { error: "Enter a search query.", message: null };
  }

  try {
    const result = await searchAndIngestProducts(user.id, parsed.data);
    revalidateShopping();
    if (result.error === "amazon_not_configured") {
      return {
        error: "Amazon is not configured yet.",
        message: null,
        query: parsed.data.query,
      };
    }
    if (result.error) {
      return {
        error: String(result.error),
        message: null,
        query: result.query,
      };
    }
    return {
      error: null,
      message: `Found ${result.items.length} products.`,
      query: result.query,
    };
  } catch (error) {
    console.error("[shopping/search]", error);
    return { error: "Search failed. Try again.", message: null };
  }
}

export async function searchByImageAction(
  _prev: ShoppingActionState,
  formData: FormData,
): Promise<ShoppingActionState> {
  const user = await requireUser();
  const imageUrl = String(formData.get("image_url") ?? "").trim();
  if (!imageUrl) {
    return { error: "Provide an inspiration image URL.", message: null };
  }

  const extracted = await imageToShoppingQuery(imageUrl);
  if (!extracted.ok) {
    return { error: extracted.error, message: null };
  }

  try {
    const result = await searchAndIngestProducts(user.id, {
      query: extracted.query,
      budget: formData.get("budget")
        ? String(formData.get("budget"))
        : undefined,
    });
    revalidateShopping();
    if (result.error) {
      return {
        error:
          result.error === "amazon_not_configured"
            ? "Amazon is not configured yet."
            : String(result.error),
        message: null,
        query: extracted.query,
      };
    }
    return {
      error: null,
      message: `Searched for “${extracted.query}”.`,
      query: extracted.query,
    };
  } catch (error) {
    console.error("[shopping/image-search]", error);
    return { error: "Image search failed.", message: null };
  }
}

export async function addWishlistAction(
  _prev: ShoppingActionState,
  formData: FormData,
): Promise<ShoppingActionState> {
  const user = await requireUser();
  const parsed = wishlistProductSchema.safeParse({
    product_id: String(formData.get("product_id") ?? ""),
  });
  if (!parsed.success) {
    return { error: "Could not save that product.", message: null };
  }
  try {
    await addToWishlist(user.id, parsed.data);
    revalidateShopping(parsed.data.product_id);
    return { error: null, message: "Saved to wishlist." };
  } catch (error) {
    console.error("[shopping/wishlist-add]", error);
    return { error: "Save failed.", message: null };
  }
}

export async function removeWishlistAction(
  _prev: ShoppingActionState,
  formData: FormData,
): Promise<ShoppingActionState> {
  const user = await requireUser();
  const parsed = unwishlistProductSchema.safeParse({
    product_id: String(formData.get("product_id") ?? ""),
  });
  if (!parsed.success) {
    return { error: "Could not remove that save.", message: null };
  }
  try {
    await removeFromWishlist(user.id, parsed.data.product_id);
    revalidateShopping(parsed.data.product_id);
    return { error: null, message: "Removed from wishlist." };
  } catch (error) {
    console.error("[shopping/wishlist-remove]", error);
    return { error: "Remove failed.", message: null };
  }
}

export async function setShoppingEmailOptInAction(
  _prev: ShoppingActionState,
  formData: FormData,
): Promise<ShoppingActionState> {
  const user = await requireUser();
  const raw = String(formData.get("shopping_recs_email_opt_in") ?? "").toLowerCase();
  const parsed = shoppingEmailOptInSchema.safeParse({
    shopping_recs_email_opt_in:
      raw === "on" || raw === "true" || raw === "1",
  });
  if (!parsed.success) {
    return { error: "Could not update email preference.", message: null };
  }
  try {
    await setShoppingEmailOptIn(
      user.id,
      parsed.data.shopping_recs_email_opt_in,
    );
    revalidateShopping();
    return {
      error: null,
      message: parsed.data.shopping_recs_email_opt_in
        ? "Email picks enabled."
        : "Email picks disabled.",
    };
  } catch (error) {
    console.error("[shopping/email-opt-in]", error);
    return { error: "Update failed.", message: null };
  }
}
