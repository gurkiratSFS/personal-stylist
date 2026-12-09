import { isSmtpConfigured, sendShoppingRecsEmail } from "@/lib/email/smtp";
import { generateRecommendationsForUser } from "@/lib/shopping/recommendations";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import { getAppUrl } from "@/lib/env";
import { formatMoney } from "@/lib/shopping/currency";

export type ShoppingRecsCronResult = {
  usersProcessed: number;
  recsWritten: number;
  emailsSent: number;
  emailsSkipped: number;
  errors: string[];
};

async function resolveUserEmail(userId: string): Promise<string | null> {
  const supabase = createServiceSupabaseClient();
  const { data, error } = await supabase.auth.admin.getUserById(userId);
  if (error || !data.user?.email) return null;
  return data.user.email;
}

export async function runShoppingRecommendationsCron(options?: {
  userLimit?: number;
}): Promise<ShoppingRecsCronResult> {
  const supabase = createServiceSupabaseClient();
  const smtpReady = isSmtpConfigured();
  const limit = options?.userLimit ?? 40;

  const { data: profiles, error } = await supabase
    .from("profiles")
    .select("id, shopping_recs_email_opt_in, display_name")
    .limit(limit);
  if (error) throw new Error(error.message);

  let usersProcessed = 0;
  let recsWritten = 0;
  let emailsSent = 0;
  let emailsSkipped = 0;
  const errors: string[] = [];

  for (const profile of profiles ?? []) {
    usersProcessed += 1;
    const generated = await generateRecommendationsForUser(profile.id, {
      max: 5,
    });
    if (!generated.ok) {
      errors.push(`${profile.id}:${generated.error}`);
      continue;
    }
    recsWritten += generated.upserted;

    if (!profile.shopping_recs_email_opt_in) {
      emailsSkipped += 1;
      continue;
    }
    if (!smtpReady) {
      emailsSkipped += 1;
      continue;
    }

    const { data: recs } = await supabase
      .from("product_recommendations")
      .select(
        "reason, products(title, product_offers(price, currency, product_url, is_affiliate))",
      )
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(5);

    const lines = (recs ?? [])
      .map((row) => {
        const product = row.products;
        if (!product) return null;
        const offer = product.product_offers?.[0];
        const price = formatMoney(offer?.price, offer?.currency);
        return {
          title: product.title,
          priceLabel: price,
          url: offer?.product_url ?? `${getAppUrl()}/shopping`,
          reason: row.reason,
        };
      })
      .filter(Boolean) as Array<{
      title: string;
      priceLabel: string | null;
      url: string;
      reason: string;
    }>;

    if (lines.length === 0) {
      emailsSkipped += 1;
      continue;
    }

    const email = await resolveUserEmail(profile.id);
    if (!email) {
      emailsSkipped += 1;
      continue;
    }

    const result = await sendShoppingRecsEmail({
      to: email,
      displayName: profile.display_name,
      items: lines,
    });
    if (result.sent) emailsSent += 1;
    else emailsSkipped += 1;
  }

  return {
    usersProcessed,
    recsWritten,
    emailsSent,
    emailsSkipped,
    errors: errors.slice(0, 10),
  };
}
