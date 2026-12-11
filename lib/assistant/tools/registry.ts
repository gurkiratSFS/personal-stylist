import { tool } from "ai";
import { z } from "zod";

import { toUserFacingAiError } from "@/lib/ai/user-facing-errors";
import {
  analyzeChatAttachmentAsOutfit,
  compareProductsForUser,
  createGroomingRoutineForUser,
  generateOutfitIdeasForUser,
  searchTrendVideosForUser,
  searchTrendsForUser,
} from "@/lib/assistant/tools/domain-helpers";
import { toUserFacingAnalysisError } from "@/lib/outfits/errors";
import {
  getColorProfileForUser,
  listGarmentSuggestions,
  listOccasionSuggestions,
} from "@/lib/color/service";
import {
  completeJournalChallenge,
  createReminder,
  getProgressSnapshot,
  getTodayDashboard,
  listReminders,
} from "@/lib/habits/service";
import { getHomeInsights } from "@/lib/home/insights";
import { APP_NAV_ITEMS } from "@/lib/navigation";
import {
  enqueueCompare,
  listRecentAnalyses,
  listSavedLooks,
  saveLook,
  startAnalysisForExistingOutfit,
} from "@/lib/outfits/service";
import {
  addToWishlist,
  getProductDetail,
  listWishlist,
  searchAndIngestProducts,
} from "@/lib/shopping/service";
import {
  getAppearanceProfileForUser,
  getStyleProfileForUser,
  updateStylePreferencesForUser,
} from "@/lib/style-profile/service";
import { stylePreferencesSchema } from "@/lib/style-profile/schemas";
import {
  enqueueGroomingSuggest,
  getLatestGroomingSession,
  listFacePhotosForGrooming,
} from "@/lib/grooming/service";
import {
  assignCalendarDate,
  deleteWardrobeItem,
  enqueueGenerateCombinations,
  getWardrobeItem,
  listWardrobeItems,
} from "@/lib/wardrobe/service";

export const ASSISTANT_TOOL_NAMES = [
  "analyze_outfit",
  "get_outfit_history",
  "compare_outfits",
  "save_outfit",
  "generate_outfit_ideas",
  "get_style_profile",
  "update_style_preferences",
  "get_color_recommendations",
  "get_grooming_profile",
  "recommend_hairstyles",
  "recommend_beard_styles",
  "create_grooming_routine",
  "get_grooming_routine",
  "search_trends",
  "search_trend_videos",
  "search_products",
  "compare_products",
  "save_product",
  "get_saved_products",
  "get_wardrobe",
  "add_wardrobe_item",
  "remove_wardrobe_item",
  "generate_wardrobe_outfits",
  "schedule_outfit",
  "create_reminder",
  "get_reminders",
  "complete_challenge",
  "get_user_progress",
  "navigate_to_page",
  "get_dashboard_summary",
] as const;

export type AssistantToolName = (typeof ASSISTANT_TOOL_NAMES)[number];

function toolError(error: unknown) {
  return {
    ok: false as const,
    soft: true as const,
    error: toUserFacingAiError(error),
  };
}

export function createAssistantTools(userId: string) {
  return {
    analyze_outfit: tool({
      description:
        "Queue the same Analyze-tab outfit analysis. For chat uploads, pass attachment_storage_path (and mime_type/filename) from the [Chat attachments for tools] block. For an existing Analyze upload, pass outfit_id.",
      inputSchema: z.object({
        outfit_id: z.string().uuid().optional(),
        attachment_storage_path: z.string().min(3).max(500).optional(),
        mime_type: z.enum(["image/jpeg", "image/png", "image/webp"]).optional(),
        filename: z.string().max(120).optional(),
        feedback_depth: z
          .enum(["casual", "detailed", "improvement"])
          .default("detailed"),
      }),
      execute: async (input) => {
        try {
          if (input.outfit_id) {
            const result = await startAnalysisForExistingOutfit(
              userId,
              input.outfit_id,
              input.feedback_depth,
            );
            return {
              ok: true,
              ...result,
              href: `/analyze?outfit=${input.outfit_id}`,
              status: "queued" as const,
              label: "Open Analyze",
            };
          }
          if (!input.attachment_storage_path) {
            return {
              ok: false,
              error: "Provide outfit_id or attachment_storage_path.",
            };
          }
          const result = await analyzeChatAttachmentAsOutfit(userId, {
            storage_path: input.attachment_storage_path,
            mime_type: input.mime_type,
            filename: input.filename,
            feedback_depth: input.feedback_depth,
          });
          return {
            ok: true,
            ...result,
            label: "Open Analyze",
          };
        } catch (error) {
          const rawMessage =
            error instanceof Error
              ? error.message
              : typeof error === "string"
                ? error
                : null;
          return {
            ok: false as const,
            soft: true as const,
            error: toUserFacingAnalysisError(rawMessage ?? "analysis_failed"),
            href: "/analyze/uploads",
            label: "View drafts",
            offerNavigation: true,
            hint: "The upload may still be in Analyze drafts / Needs attention. Tell the user calmly in chat (not as an error banner) and invite them to retry from there.",
          };
        }
      },
    }),

    get_outfit_history: tool({
      description: "List recent outfit analyses and saved looks.",
      inputSchema: z.object({
        limit: z.number().int().min(1).max(20).default(8),
      }),
      execute: async (input) => {
        try {
          const [analyses, saved] = await Promise.all([
            listRecentAnalyses(userId, input.limit),
            listSavedLooks(userId),
          ]);
          return {
            ok: true,
            analyses: analyses.map((a) => ({
              id: a.id,
              outfit_id: a.outfit_id,
              overall_score: a.overall_score,
              occasion: a.outfits?.occasion ?? null,
              summary: a.summary,
              href: `/analyze/${a.id}`,
            })),
            saved_looks: saved.slice(0, input.limit).map((look) => ({
              outfit_id: look.outfit_id,
              notes: look.notes,
            })),
          };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    compare_outfits: tool({
      description: "Compare two saved outfits.",
      inputSchema: z.object({
        outfit_a_id: z.string().uuid(),
        outfit_b_id: z.string().uuid(),
      }),
      execute: async (input) => {
        try {
          const result = await enqueueCompare(userId, input);
          return { ok: true, ...result, href: "/analyze" };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    save_outfit: tool({
      description: "Save an outfit look.",
      inputSchema: z.object({
        outfit_id: z.string().uuid(),
        notes: z.string().max(1000).optional(),
      }),
      execute: async (input) => {
        try {
          const result = await saveLook(userId, {
            outfit_id: input.outfit_id,
            notes: input.notes,
          });
          return { ok: true, saved: result, href: "/analyze" };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    generate_outfit_ideas: tool({
      description: "Generate style-aware outfit ideas from the user profile.",
      inputSchema: z.object({
        occasion: z.string().max(80).optional(),
        count: z.number().int().min(1).max(6).default(4),
      }),
      execute: async (input) => {
        try {
          const result = await generateOutfitIdeasForUser(userId, input);
          return { ok: true, ...result };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    get_style_profile: tool({
      description: "Retrieve the user's style profile preferences.",
      inputSchema: z.object({}),
      execute: async () => {
        try {
          const profile = await getStyleProfileForUser(userId);
          return { ok: true, profile, href: "/profile" };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    update_style_preferences: tool({
      description:
        "Update style preferences. Requires confirm=true after the user explicitly agrees.",
      inputSchema: stylePreferencesSchema.extend({
        confirm: z.boolean().default(false),
      }),
      execute: async (input) => {
        try {
          if (!input.confirm) {
            return {
              ok: false,
              error: "Ask the user to confirm before updating preferences.",
              needs_confirm: true,
            };
          }
          const { confirm: _confirm, ...prefs } = input;
          const profile = await updateStylePreferencesForUser(
            userId,
            userId,
            prefs,
          );
          return { ok: true, profile, href: "/profile" };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    get_color_recommendations: tool({
      description: "Get color palette and garment suggestions for the user.",
      inputSchema: z.object({
        occasion: z.string().max(80).optional(),
        seed_color: z.string().max(40).optional(),
      }),
      execute: async (input) => {
        try {
          const color = await getColorProfileForUser(userId);
          const undertoneRaw = color?.effective.undertone ?? "neutral";
          const undertone = (
            ["warm", "cool", "neutral"].includes(undertoneRaw)
              ? undertoneRaw
              : "neutral"
          ) as "warm" | "cool" | "neutral";
          const occasions = listOccasionSuggestions(undertone);
          const seedColors = [
            "navy",
            "white",
            "black",
            "beige",
            "olive",
            "burgundy",
            "camel",
            "grey",
            "denim",
            "forest",
            "coral",
            "lavender",
          ] as const;
          const seed = seedColors.find((value) => value === input.seed_color);
          const occasionsAllowed = [
            "casual",
            "office",
            "evening",
            "weekend",
            "travel",
          ] as const;
          const occasion = occasionsAllowed.find(
            (value) => value === input.occasion,
          );
          const garments = seed
            ? listGarmentSuggestions(undertone, {
                seed_color: seed,
                occasion,
              })
            : null;
          return {
            ok: true,
            undertone,
            palette: color?.effective.palette ?? color?.palette ?? null,
            occasions,
            garments,
            href: "/color",
          };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    get_grooming_profile: tool({
      description: "Retrieve grooming / appearance preferences.",
      inputSchema: z.object({}),
      execute: async () => {
        try {
          const appearance = await getAppearanceProfileForUser(userId);
          return { ok: true, appearance, href: "/grooming" };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    recommend_hairstyles: tool({
      description:
        "Start a grooming suggest job and return hair-focused suggestions when ready. Uses latest face photo if photo_id omitted.",
      inputSchema: z.object({
        photo_id: z.string().uuid().optional(),
      }),
      execute: async (input) => {
        try {
          const photos = await listFacePhotosForGrooming(userId);
          const photoId = input.photo_id ?? photos[0]?.id;
          if (!photoId) {
            return {
              ok: false,
              error: "Upload a face photo in Grooming first.",
              href: "/grooming",
            };
          }
          const queued = await enqueueGroomingSuggest(userId, {
            photo_id: photoId,
            consent_ai_processing: true,
          });
          const latest = await getLatestGroomingSession(userId);
          const hair =
            latest?.suggestions?.filter(
              (s) => s.kind === "hair" || s.kind === "combined",
            ) ?? [];
          return {
            ok: true,
            queued,
            suggestions: hair.slice(0, 5),
            href: "/grooming",
          };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    recommend_beard_styles: tool({
      description:
        "Start a grooming suggest job and return beard-focused suggestions when available.",
      inputSchema: z.object({
        photo_id: z.string().uuid().optional(),
      }),
      execute: async (input) => {
        try {
          const photos = await listFacePhotosForGrooming(userId);
          const photoId = input.photo_id ?? photos[0]?.id;
          if (!photoId) {
            return {
              ok: false,
              error: "Upload a face photo in Grooming first.",
              href: "/grooming",
            };
          }
          const queued = await enqueueGroomingSuggest(userId, {
            photo_id: photoId,
            consent_ai_processing: true,
          });
          const latest = await getLatestGroomingSession(userId);
          const beard =
            latest?.suggestions?.filter(
              (s) => s.kind === "beard" || s.kind === "combined",
            ) ?? [];
          return {
            ok: true,
            queued,
            suggestions: beard.slice(0, 5),
            href: "/grooming",
          };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    create_grooming_routine: tool({
      description: "Create a grooming routine with steps for the user.",
      inputSchema: z.object({
        title: z.string().trim().min(1).max(120),
        category: z.enum(["skincare", "haircare", "grooming"]),
        disclaimer: z.string().max(400).optional(),
        items: z
          .array(
            z.object({
              instruction: z.string().trim().min(1).max(400),
              frequency: z.string().max(80).optional(),
              step_order: z.number().int().min(1).max(20).optional(),
            }),
          )
          .min(1)
          .max(12),
      }),
      execute: async (input) => {
        try {
          const result = await createGroomingRoutineForUser(userId, input);
          return { ok: true, ...result };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    get_grooming_routine: tool({
      description: "Get routines from the latest grooming session.",
      inputSchema: z.object({}),
      execute: async () => {
        try {
          const session = await getLatestGroomingSession(userId);
          return {
            ok: true,
            routines: session?.routines ?? [],
            href: "/grooming",
          };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    search_trends: tool({
      description: "Search Discover trends by query and optional category.",
      inputSchema: z.object({
        query: z.string().max(120).optional(),
        category: z.string().max(80).optional(),
        limit: z.number().int().min(1).max(16).default(8),
      }),
      execute: async (input) => {
        try {
          const result = await searchTrendsForUser(userId, input);
          return { ok: true, ...result, href: "/discover" };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    search_trend_videos: tool({
      description: "Search trend videos from Discover.",
      inputSchema: z.object({
        query: z.string().max(120).optional(),
        limit: z.number().int().min(1).max(16).default(8),
      }),
      execute: async (input) => {
        try {
          const result = await searchTrendVideosForUser(userId, input);
          return { ok: true, ...result, href: "/discover" };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    search_products: tool({
      description:
        "Search shopping products. Returns honest empty results when Amazon is not configured.",
      inputSchema: z.object({
        query: z.string().trim().min(1).max(200),
        budget: z.string().max(40).optional(),
        style: z.string().max(80).optional(),
      }),
      execute: async (input) => {
        try {
          const result = await searchAndIngestProducts(userId, input);
          return {
            ok: true,
            ...result,
            items: result.items.map((item) => {
              const offer = item.offers?.[0] ?? null;
              return {
                id: item.id,
                title: item.title,
                brand: item.brand,
                image_url: item.image_url,
                offer: offer
                  ? {
                      price: offer.price,
                      currency: offer.currency,
                      retailer: offer.retailer,
                      product_url: offer.product_url,
                      is_affiliate: offer.is_affiliate,
                    }
                  : null,
                href: `/shopping/${item.id}`,
              };
            }),
            href: "/shopping",
          };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    compare_products: tool({
      description: "Compare up to four products by id.",
      inputSchema: z.object({
        product_ids: z.array(z.string().uuid()).min(2).max(4),
      }),
      execute: async (input) => {
        try {
          const result = await compareProductsForUser(
            userId,
            input.product_ids,
          );
          return { ok: true, ...result };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    save_product: tool({
      description: "Save a product to the wishlist.",
      inputSchema: z.object({
        product_id: z.string().uuid(),
        notes: z.string().max(400).optional(),
      }),
      execute: async (input) => {
        try {
          const detail = await getProductDetail(userId, input.product_id);
          if (!detail) return { ok: false, error: "Product not found." };
          await addToWishlist(userId, {
            product_id: input.product_id,
            notes: input.notes,
          });
          return {
            ok: true,
            product_id: input.product_id,
            href: "/shopping/wishlist",
          };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    get_saved_products: tool({
      description: "List wishlist products.",
      inputSchema: z.object({}),
      execute: async () => {
        try {
          const wishlist = await listWishlist(userId);
          return {
            ok: true,
            items: wishlist.items.map((item) => ({
              product_id: item.product_id,
              title: item.product?.title,
              href: `/shopping/${item.product_id}`,
            })),
            href: "/shopping/wishlist",
          };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    get_wardrobe: tool({
      description: "List wardrobe items, optionally by category.",
      inputSchema: z.object({
        category: z.string().max(80).optional(),
      }),
      execute: async (input) => {
        try {
          const items = await listWardrobeItems(userId, input.category);
          return {
            ok: true,
            items: items.map((item) => ({
              id: item.id,
              name: item.name,
              category: item.category,
              color: item.color,
              href: `/wardrobe/${item.id}`,
            })),
            href: "/wardrobe",
          };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    add_wardrobe_item: tool({
      description:
        "Guide the user to add a wardrobe item. Chat cannot finish multipart upload alone — returns the wardrobe upload route.",
      inputSchema: z.object({
        hint: z.string().max(200).optional(),
      }),
      execute: async (input) => {
        return {
          ok: true,
          message:
            input.hint ||
            "Open Wardrobe to upload a clothing photo. I can help categorize after it lands.",
          href: "/wardrobe?new=1",
        };
      },
    }),

    remove_wardrobe_item: tool({
      description:
        "Delete a wardrobe item. Requires confirm=true after explicit user approval.",
      inputSchema: z.object({
        item_id: z.string().uuid(),
        confirm: z.boolean().default(false),
      }),
      execute: async (input) => {
        try {
          if (!input.confirm) {
            let itemSummary: {
              id: string;
              name: string | null;
              category: string | null;
            } | null = null;
            try {
              const item = await getWardrobeItem(userId, input.item_id);
              if (item) {
                itemSummary = {
                  id: item.id,
                  name: item.name,
                  category: item.category,
                };
              }
            } catch {
              itemSummary = null;
            }
            return {
              ok: false,
              needs_confirm: true,
              item: itemSummary,
              error: "Ask the user to confirm deletion first.",
            };
          }
          await deleteWardrobeItem(userId, input.item_id);
          return { ok: true, deleted: input.item_id, href: "/wardrobe" };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    generate_wardrobe_outfits: tool({
      description: "Generate outfit combinations from the wardrobe.",
      inputSchema: z.object({
        occasion: z.string().max(80).optional().nullable(),
        count: z.number().int().min(1).max(6).optional(),
      }),
      execute: async (input) => {
        try {
          const result = await enqueueGenerateCombinations(userId, {
            occasion: input.occasion ?? null,
            count: input.count ?? 4,
          });
          return { ok: true, ...result, href: "/wardrobe" };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    schedule_outfit: tool({
      description: "Schedule a wardrobe combination on the calendar.",
      inputSchema: z.object({
        combination_id: z.string().uuid(),
        scheduled_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        notes: z.string().max(500).optional(),
      }),
      execute: async (input) => {
        try {
          const result = await assignCalendarDate(userId, {
            combination_id: input.combination_id,
            scheduled_date: input.scheduled_date,
            notes: input.notes,
          });
          return { ok: true, entry: result, href: "/wardrobe" };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    create_reminder: tool({
      description: "Create a grooming or style reminder.",
      inputSchema: z.object({
        title: z.string().trim().min(1).max(120),
        reminder_type: z
          .enum(["grooming", "style", "wellness", "custom"])
          .default("custom"),
        local_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        local_time: z.string().regex(/^\d{2}:\d{2}$/),
        recurrence: z.enum(["none", "daily", "weekly"]).default("none"),
        channel: z.enum(["in_app", "email", "both"]).default("both"),
      }),
      execute: async (input) => {
        try {
          const reminder = await createReminder(userId, input);
          return { ok: true, reminder, href: "/habits" };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    get_reminders: tool({
      description: "List reminders.",
      inputSchema: z.object({}),
      execute: async () => {
        try {
          const reminders = await listReminders(userId);
          return { ok: true, reminders, href: "/habits" };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    complete_challenge: tool({
      description:
        "Complete a journal challenge with a short practice note.",
      inputSchema: z.object({
        user_challenge_id: z.string().uuid(),
        journal_note: z.string().trim().min(3).max(400),
      }),
      execute: async (input) => {
        try {
          const result = await completeJournalChallenge(userId, input);
          return { ok: true, ...result, href: "/habits" };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    get_user_progress: tool({
      description:
        "Retrieve habit progress, streak, achievements, and growth journey links.",
      inputSchema: z.object({}),
      execute: async () => {
        try {
          const progress = await getProgressSnapshot(userId);
          const { createServiceSupabaseClient } = await import(
            "@/lib/supabase/admin"
          );
          const supabase = createServiceSupabaseClient();
          const { data: latestWrap } = await supabase
            .from("monthly_recaps")
            .select("period_key")
            .eq("user_id", userId)
            .order("period_key", { ascending: false })
            .limit(1)
            .maybeSingle();
          return {
            ok: true,
            progress,
            href: "/habits",
            growthHref: "/habits/growth",
            latestWrapPeriod: latestWrap?.period_key ?? null,
            latestWrapHref: latestWrap
              ? `/habits/growth/wraps/${latestWrap.period_key}`
              : null,
          };
        } catch (error) {
          return toolError(error);
        }
      },
    }),

    navigate_to_page: tool({
      description:
        "Offer an in-app page link. The client shows a button after your reply — it does not navigate automatically.",
      inputSchema: z.object({
        href: z.string().min(1).max(200),
        label: z.string().min(1).max(40).optional(),
      }),
      execute: async (input) => {
        const allowed = new Set(
          APP_NAV_ITEMS.filter((item) => item.available).map((item) => item.href),
        );
        // Allow known deep links under primary modules
        const path = input.href.split("?")[0];
        const baseAllowed =
          allowed.has(path) ||
          [...allowed].some(
            (href) => path === href || path.startsWith(`${href}/`),
          ) ||
          path === "/assistant" ||
          path.startsWith("/shopping/") ||
          path.startsWith("/discover/") ||
          path.startsWith("/analyze/") ||
          path.startsWith("/wardrobe/");

        if (!baseAllowed) {
          return {
            ok: false,
            error: "That page is not available for navigation.",
            allowed: [...allowed],
          };
        }
        const navItem = APP_NAV_ITEMS.find(
          (item) => path === item.href || path.startsWith(`${item.href}/`),
        );
        return {
          ok: true,
          href: input.href,
          label: input.label?.trim() || navItem?.label || "Open page",
          offerNavigation: true,
        };
      },
    }),

    get_dashboard_summary: tool({
      description: "Summarize home insights and today's habits dashboard.",
      inputSchema: z.object({}),
      execute: async () => {
        try {
          const [insights, today] = await Promise.all([
            getHomeInsights(userId),
            getTodayDashboard(userId),
          ]);
          return {
            ok: true,
            counts: insights.counts,
            today,
            href: "/home",
          };
        } catch (error) {
          return toolError(error);
        }
      },
    }),
  };
}

export function assertKnownTool(name: string): asserts name is AssistantToolName {
  if (!(ASSISTANT_TOOL_NAMES as readonly string[]).includes(name)) {
    throw new Error(`Unknown tool: ${name}`);
  }
}

export async function invokeAssistantToolForTests(
  userId: string,
  name: string,
  args: unknown,
) {
  assertKnownTool(name);
  const tools = createAssistantTools(userId);
  const selected = tools[name];
  if (!selected.execute) {
    throw new Error(`Tool ${name} has no execute handler.`);
  }
  return selected.execute(args as never, {
    toolCallId: "test",
    messages: [],
    experimental_context: undefined,
  } as never);
}
