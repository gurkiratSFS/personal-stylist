import { createHmac, createHash } from "node:crypto";

import { withPartnerTag } from "@/lib/shopping/affiliate";
import {
  normalizedProductDraftSchema,
  type NormalizedProductDraft,
} from "@/lib/shopping/schemas";
import type {
  ProviderSearchResult,
  SearchProductsInput,
  ShoppingProviderAdapter,
} from "@/lib/shopping/providers/types";

type AmazonItem = {
  ASIN?: string;
  DetailPageURL?: string;
  ItemInfo?: {
    Title?: { DisplayValue?: string };
    ByLineInfo?: { Brand?: { DisplayValue?: string } };
    Features?: { DisplayValues?: string[] };
    Classifications?: { ProductGroup?: { DisplayValue?: string } };
  };
  Images?: { Primary?: { Large?: { URL?: string } } };
  Offers?: {
    Listings?: Array<{
      Price?: { Amount?: number; Currency?: string; DisplayAmount?: string };
      Availability?: { Message?: string };
    }>;
  };
  CustomerReviews?: {
    StarRating?: { Value?: number };
    Count?: number;
  };
};

function amazonConfig(source: Record<string, string | undefined> = process.env) {
  const accessKey = source.AMAZON_ACCESS_KEY?.trim();
  const secretKey = source.AMAZON_SECRET_KEY?.trim();
  const partnerTag = source.AMAZON_PARTNER_TAG?.trim();
  const marketplace =
    source.AMAZON_MARKETPLACE?.trim() || "www.amazon.in";
  const host =
    source.AMAZON_PAAPI_HOST?.trim() || "webservices.amazon.in";
  const region = source.AMAZON_PAAPI_REGION?.trim() || "eu-west-1";
  if (!accessKey || !secretKey || !partnerTag) return null;
  return { accessKey, secretKey, partnerTag, marketplace, host, region };
}

function sha256(value: string) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function hmac(key: Buffer | string, value: string) {
  return createHmac("sha256", key).update(value, "utf8").digest();
}

function signPaapiRequest(input: {
  host: string;
  region: string;
  accessKey: string;
  secretKey: string;
  body: string;
  amzDate: string;
  dateStamp: string;
}) {
  const canonicalHeaders = `content-encoding:amz-1.0\ncontent-type:application/json; charset=utf-8\nhost:${input.host}\nx-amz-date:${input.amzDate}\nx-amz-target:com.amazon.paapi5.v1.ProductAdvertisingAPIv1.SearchItems\n`;
  const signedHeaders =
    "content-encoding;content-type;host;x-amz-date;x-amz-target";
  const canonicalRequest = [
    "POST",
    "/paapi5/searchitems",
    "",
    canonicalHeaders,
    signedHeaders,
    sha256(input.body),
  ].join("\n");

  const credentialScope = `${input.dateStamp}/${input.region}/ProductAdvertisingAPI/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    input.amzDate,
    credentialScope,
    sha256(canonicalRequest),
  ].join("\n");

  const kDate = hmac(`AWS4${input.secretKey}`, input.dateStamp);
  const kRegion = hmac(kDate, input.region);
  const kService = hmac(kRegion, "ProductAdvertisingAPI");
  const kSigning = hmac(kService, "aws4_request");
  const signature = createHmac("sha256", kSigning)
    .update(stringToSign, "utf8")
    .digest("hex");

  return `AWS4-HMAC-SHA256 Credential=${input.accessKey}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
}

export function mapAmazonItem(
  item: AmazonItem,
  partnerTag: string,
  currencyFallback: string,
): NormalizedProductDraft | null {
  const asin = item.ASIN;
  const title = item.ItemInfo?.Title?.DisplayValue;
  if (!asin || !title) return null;

  const listing = item.Offers?.Listings?.[0];
  const detailUrl =
    item.DetailPageURL || `https://www.amazon.in/dp/${asin}`;
  const tagged = withPartnerTag(detailUrl, partnerTag);
  const features = item.ItemInfo?.Features?.DisplayValues?.join(" ") ?? "";

  const parsed = normalizedProductDraftSchema.safeParse({
    provider: "amazon",
    external_key: asin,
    title: title.slice(0, 300),
    brand: item.ItemInfo?.ByLineInfo?.Brand?.DisplayValue,
    category: item.ItemInfo?.Classifications?.ProductGroup?.DisplayValue,
    image_url: item.Images?.Primary?.Large?.URL,
    description: features.slice(0, 4000),
    offer: {
      retailer: "amazon",
      price: listing?.Price?.Amount,
      currency:
        listing?.Price?.Currency?.toUpperCase() || currencyFallback || "INR",
      availability: listing?.Availability?.Message,
      product_url: tagged.url,
      is_affiliate: tagged.is_affiliate,
    },
    reviews:
      item.CustomerReviews?.StarRating?.Value != null
        ? {
            rating: item.CustomerReviews.StarRating.Value,
            review_count: item.CustomerReviews.Count ?? 0,
          }
        : undefined,
    raw_metadata: { asin },
  });

  return parsed.success ? parsed.data : null;
}

export const amazonAdapter: ShoppingProviderAdapter = {
  id: "amazon",
  isConfigured(source = process.env) {
    return Boolean(amazonConfig(source));
  },
  async searchProducts(input) {
    const config = amazonConfig();
    if (!config) {
      return {
        provider: "amazon",
        ok: false,
        skipped: true,
        drafts: [],
        error: "Amazon PA-API credentials are not configured.",
      };
    }

    const now = new Date();
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
    const dateStamp = amzDate.slice(0, 8);
    const body = JSON.stringify({
      PartnerTag: config.partnerTag,
      PartnerType: "Associates",
      Marketplace: config.marketplace.startsWith("www.")
        ? config.marketplace
        : `www.${config.marketplace}`,
      Keywords: input.query,
      SearchIndex: "All",
      ItemCount: Math.min(Math.max(input.max, 1), 10),
      Resources: [
        "Images.Primary.Large",
        "ItemInfo.Title",
        "ItemInfo.ByLineInfo",
        "ItemInfo.Features",
        "ItemInfo.Classifications",
        "Offers.Listings.Price",
        "Offers.Listings.Availability.Message",
        "CustomerReviews.StarRating",
        "CustomerReviews.Count",
      ],
    });

    const authorization = signPaapiRequest({
      host: config.host,
      region: config.region,
      accessKey: config.accessKey,
      secretKey: config.secretKey,
      body,
      amzDate,
      dateStamp,
    });

    try {
      const response = await fetch(`https://${config.host}/paapi5/searchitems`, {
        method: "POST",
        headers: {
          "content-encoding": "amz-1.0",
          "content-type": "application/json; charset=utf-8",
          host: config.host,
          "x-amz-date": amzDate,
          "x-amz-target":
            "com.amazon.paapi5.v1.ProductAdvertisingAPIv1.SearchItems",
          Authorization: authorization,
        },
        body,
      });

      const payload = (await response.json()) as {
        SearchResult?: { Items?: AmazonItem[] };
        Errors?: Array<{ Message?: string; Code?: string }>;
        message?: string;
      };

      if (!response.ok) {
        return {
          provider: "amazon",
          ok: false,
          drafts: [],
          error:
            payload.Errors?.[0]?.Message ||
            payload.message ||
            `Amazon PA-API failed (${response.status}).`,
        };
      }

      let drafts = (payload.SearchResult?.Items ?? [])
        .map((item) =>
          mapAmazonItem(item, config.partnerTag, input.currency),
        )
        .filter((d): d is NormalizedProductDraft => d != null);

      if (input.budgetMax != null) {
        drafts = drafts.filter(
          (d) => d.offer.price == null || d.offer.price <= input.budgetMax!,
        );
      }

      return {
        provider: "amazon",
        ok: true,
        drafts: drafts.slice(0, input.max),
      };
    } catch (error) {
      return {
        provider: "amazon",
        ok: false,
        drafts: [],
        error:
          error instanceof Error ? error.message : "Amazon request failed",
      };
    }
  },
};
