export function affiliateDisclosureLabel(isAffiliate: boolean) {
  return isAffiliate ? "Affiliate link" : "Retailer link";
}

export function requireAffiliateDisclosure(input: {
  product_url: string;
  is_affiliate: boolean;
}) {
  if (!input.product_url?.trim()) {
    return { ok: false as const, error: "Offer requires a product URL." };
  }
  if (input.is_affiliate) {
    return {
      ok: true as const,
      label: affiliateDisclosureLabel(true),
      disclosure: "We may earn a commission if you buy through this link.",
    };
  }
  return {
    ok: true as const,
    label: affiliateDisclosureLabel(false),
    disclosure: null,
  };
}

export function withPartnerTag(url: string, partnerTag: string | null) {
  if (!partnerTag?.trim()) return { url, is_affiliate: false };
  try {
    const parsed = new URL(url);
    parsed.searchParams.set("tag", partnerTag.trim());
    return { url: parsed.toString(), is_affiliate: true };
  } catch {
    return { url, is_affiliate: false };
  }
}
