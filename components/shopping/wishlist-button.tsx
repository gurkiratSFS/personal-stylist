"use client";

import { useActionState } from "react";
import { Heart } from "lucide-react";

import {
  addWishlistAction,
  removeWishlistAction,
  type ShoppingActionState,
} from "@/app/shopping/actions";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const initial: ShoppingActionState = { error: null, message: null };

export function WishlistButton({
  productId,
  saved,
}: {
  productId: string;
  saved: boolean;
}) {
  const action = saved ? removeWishlistAction : addWishlistAction;
  const [state, formAction, pending] = useActionState(action, initial);

  return (
    <form action={formAction}>
      <input type="hidden" name="product_id" value={productId} />
      <button
        type="submit"
        disabled={pending}
        className={cn(
          buttonVariants({ variant: saved ? "secondary" : "outline", size: "sm" }),
          "gap-1.5",
        )}
        aria-pressed={saved}
      >
        <Heart className={cn("size-3.5", saved && "fill-current")} aria-hidden />
        {pending ? "…" : saved ? "Saved" : "Save"}
      </button>
      {state.error ? (
        <p className="mt-1 text-xs text-destructive">{state.error}</p>
      ) : null}
    </form>
  );
}
