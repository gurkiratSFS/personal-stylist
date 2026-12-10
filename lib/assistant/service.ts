import { randomUUID } from "crypto";

import {
  canAccessConversation,
  canAccessMessage,
  isOwnedChatAttachmentPath,
} from "@/lib/assistant/access";
import {
  CHAT_MODEL_HISTORY_LIMIT,
  CONVERSATIONS_PAGE_SIZE,
  DRAFT_CONVERSATION_ID,
} from "@/lib/assistant/constants";
import {
  appendMessageSchema,
  chatAttachmentUploadSchema,
  createConversationSchema,
  feedbackSchema,
  pinConversationSchema,
  renameConversationSchema,
  type AppendMessageInput,
  type ChatAttachment,
  type FeedbackInput,
} from "@/lib/assistant/schemas";
import { deriveConversationTitle } from "@/lib/assistant/title";
import type { Json } from "@/lib/database.types";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type { ChatAttachment };
export { CONVERSATIONS_PAGE_SIZE, DRAFT_CONVERSATION_ID };

export const CHAT_ATTACHMENTS_BUCKET = "chat-attachments";
const SIGNED_URL_SECONDS = 5 * 60;
const DISPLAY_SIGNED_URL_SECONDS = 60 * 60;

const CONVERSATION_COLUMNS =
  "id, user_id, title, pinned_at, last_message_at, created_at, updated_at";

const MESSAGE_COLUMNS =
  "id, conversation_id, user_id, role, content, attachments, tool_calls, tool_results, created_at";

function asJsonObject(value: unknown): NonNullable<Json> {
  return value as NonNullable<Json>;
}

export function buildChatAttachmentPath(
  userId: string,
  conversationId: string,
  attachmentId: string,
  filename: string,
) {
  const safe = filename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80);
  return `${userId}/${conversationId}/${attachmentId}-${safe || "image.jpg"}`;
}

export async function listConversations(
  userId: string,
  options?: { limit?: number; offset?: number },
) {
  const supabase = await createServerSupabaseClient();
  const limit = options?.limit ?? CONVERSATIONS_PAGE_SIZE;
  const offset = Math.max(0, options?.offset ?? 0);
  const { data, error } = await supabase
    .from("chat_conversations")
    .select(CONVERSATION_COLUMNS)
    .eq("user_id", userId)
    .order("pinned_at", { ascending: false, nullsFirst: false })
    .order("last_message_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function countConversations(userId: string) {
  const supabase = await createServerSupabaseClient();
  const { count, error } = await supabase
    .from("chat_conversations")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function getConversation(userId: string, conversationId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("chat_conversations")
    .select(CONVERSATION_COLUMNS)
    .eq("id", conversationId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data || !canAccessConversation(userId, data.user_id)) return null;
  return data;
}

export async function createConversation(
  userId: string,
  input?: { title?: string },
) {
  const values = createConversationSchema.parse(input ?? {});
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("chat_conversations")
    .insert({
      user_id: userId,
      title: values.title?.trim() || "New chat",
    })
    .select(CONVERSATION_COLUMNS)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function renameConversation(
  userId: string,
  input: { conversation_id: string; title: string },
) {
  const values = renameConversationSchema.parse(input);
  const existing = await getConversation(userId, values.conversation_id);
  if (!existing) throw new Error("Conversation not found.");

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("chat_conversations")
    .update({ title: values.title })
    .eq("id", values.conversation_id)
    .eq("user_id", userId)
    .select(CONVERSATION_COLUMNS)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function pinConversation(
  userId: string,
  input: { conversation_id: string; pinned: boolean },
) {
  const values = pinConversationSchema.parse(input);
  const existing = await getConversation(userId, values.conversation_id);
  if (!existing) throw new Error("Conversation not found.");

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("chat_conversations")
    .update({ pinned_at: values.pinned ? new Date().toISOString() : null })
    .eq("id", values.conversation_id)
    .eq("user_id", userId)
    .select(CONVERSATION_COLUMNS)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function deleteConversation(
  userId: string,
  conversationId: string,
) {
  const existing = await getConversation(userId, conversationId);
  if (!existing) throw new Error("Conversation not found.");

  const supabase = await createServerSupabaseClient();
  const { error: storageError } = await supabase.storage
    .from(CHAT_ATTACHMENTS_BUCKET)
    .remove([]); // no-op placeholder; paths cleaned best-effort below

  void storageError;

  const { data: objects } = await supabase.storage
    .from(CHAT_ATTACHMENTS_BUCKET)
    .list(`${userId}/${conversationId}`, { limit: 100 });

  if (objects?.length) {
    await supabase.storage
      .from(CHAT_ATTACHMENTS_BUCKET)
      .remove(
        objects.map((obj) => `${userId}/${conversationId}/${obj.name}`),
      );
  }

  const { error } = await supabase
    .from("chat_conversations")
    .delete()
    .eq("id", conversationId)
    .eq("user_id", userId);

  if (error) throw new Error(error.message);
}

export async function listMessages(userId: string, conversationId: string) {
  const conversation = await getConversation(userId, conversationId);
  if (!conversation) throw new Error("Conversation not found.");

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("chat_messages")
    .select(MESSAGE_COLUMNS)
    .eq("conversation_id", conversationId)
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);
  return data ?? [];
}

/** Newest `limit` messages, returned oldest→newest for model context. */
export async function listRecentMessages(
  userId: string,
  conversationId: string,
  limit = CHAT_MODEL_HISTORY_LIMIT,
) {
  const conversation = await getConversation(userId, conversationId);
  if (!conversation) throw new Error("Conversation not found.");

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("chat_messages")
    .select(MESSAGE_COLUMNS)
    .eq("conversation_id", conversationId)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data ?? []).slice().reverse();
}

export async function appendMessage(userId: string, input: AppendMessageInput) {
  const values = appendMessageSchema.parse(input);
  const conversation = await getConversation(userId, values.conversation_id);
  if (!conversation) throw new Error("Conversation not found.");

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("chat_messages")
    .insert({
      conversation_id: values.conversation_id,
      user_id: userId,
      role: values.role,
      content: values.content,
      attachments: asJsonObject(values.attachments),
      tool_calls: asJsonObject(values.tool_calls),
      tool_results: asJsonObject(values.tool_results),
    })
    .select(MESSAGE_COLUMNS)
    .single();

  if (error) throw new Error(error.message);

  const titleUpdate =
    conversation.title === "New chat" &&
    values.role === "user" &&
    values.content.trim()
      ? deriveConversationTitle(values.content)
      : null;

  await supabase
    .from("chat_conversations")
    .update({
      last_message_at: new Date().toISOString(),
      ...(titleUpdate ? { title: titleUpdate } : {}),
    })
    .eq("id", values.conversation_id)
    .eq("user_id", userId);

  return data;
}

export async function getMessage(userId: string, messageId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("chat_messages")
    .select(MESSAGE_COLUMNS)
    .eq("id", messageId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data || !canAccessMessage(userId, data.user_id)) return null;
  return data;
}

export async function upsertFeedback(userId: string, input: FeedbackInput) {
  const values = feedbackSchema.parse(input);
  const message = await getMessage(userId, values.message_id);
  if (!message) throw new Error("Message not found.");
  if (message.role !== "assistant") {
    throw new Error("Feedback is only allowed on assistant messages.");
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("user_feedback")
    .upsert(
      {
        user_id: userId,
        message_id: values.message_id,
        rating: values.rating,
        comment: values.comment?.trim() || null,
      },
      { onConflict: "user_id,message_id" },
    )
    .select("id, user_id, message_id, rating, comment, created_at")
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export async function listFeedbackForConversation(
  userId: string,
  conversationId: string,
) {
  const messages = await listMessages(userId, conversationId);
  const ids = messages.map((m) => m.id);
  if (!ids.length) return [] as Array<{
    id: string;
    message_id: string;
    rating: string;
  }>;

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("user_feedback")
    .select("id, message_id, rating")
    .eq("user_id", userId)
    .in("message_id", ids);

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function createChatAttachmentUploadTarget(
  userId: string,
  input: {
    conversation_id: string;
    filename: string;
    mime_type: "image/jpeg" | "image/png" | "image/webp";
    bytes?: number;
  },
) {
  const values = chatAttachmentUploadSchema.parse(input);
  const conversation = await getConversation(userId, values.conversation_id);
  if (!conversation) throw new Error("Conversation not found.");

  const attachmentId = randomUUID();
  const storagePath = buildChatAttachmentPath(
    userId,
    values.conversation_id,
    attachmentId,
    values.filename,
  );
  if (!isOwnedChatAttachmentPath(userId, storagePath)) {
    throw new Error("Invalid storage path.");
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.storage
    .from(CHAT_ATTACHMENTS_BUCKET)
    .createSignedUploadUrl(storagePath);

  if (error) throw new Error(error.message);

  return {
    attachmentId,
    storagePath,
    mimeType: values.mime_type,
    filename: values.filename,
    bytes: values.bytes ?? null,
    signedUrl: data.signedUrl,
    token: data.token,
    path: data.path,
  };
}

export async function signChatAttachment(
  userId: string,
  storagePath: string,
  ttlSeconds = SIGNED_URL_SECONDS,
) {
  if (!isOwnedChatAttachmentPath(userId, storagePath)) {
    throw new Error("Invalid attachment path.");
  }
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.storage
    .from(CHAT_ATTACHMENTS_BUCKET)
    .createSignedUrl(storagePath, ttlSeconds);
  if (error) throw new Error(error.message);
  return data.signedUrl;
}

export async function resolveAttachmentUrls(
  userId: string,
  attachments: ChatAttachment[],
  ttlSeconds = DISPLAY_SIGNED_URL_SECONDS,
) {
  return Promise.all(
    attachments.map(async (attachment) => ({
      ...attachment,
      url: await signChatAttachment(userId, attachment.storage_path, ttlSeconds),
    })),
  );
}

export async function loadWorkspace(userId: string, conversationId?: string) {
  const [conversations, total] = await Promise.all([
    listConversations(userId, { limit: CONVERSATIONS_PAGE_SIZE, offset: 0 }),
    countConversations(userId),
  ]);

  // Opening /assistant with no ?c= always starts a local draft — no DB row yet.
  if (!conversationId || conversationId === DRAFT_CONVERSATION_ID) {
    return {
      conversations,
      conversation: null as Awaited<ReturnType<typeof getConversation>>,
      messages: [] as Awaited<ReturnType<typeof listMessages>>,
      feedback: [] as Awaited<ReturnType<typeof listFeedbackForConversation>>,
      hasMoreConversations: total > conversations.length,
    };
  }

  let active =
    conversations.find((c) => c.id === conversationId) ??
    (await getConversation(userId, conversationId));

  if (!active) {
    return {
      conversations,
      conversation: null as Awaited<ReturnType<typeof getConversation>>,
      messages: [] as Awaited<ReturnType<typeof listMessages>>,
      feedback: [] as Awaited<ReturnType<typeof listFeedbackForConversation>>,
      hasMoreConversations: total > conversations.length,
    };
  }

  const [messages, feedback] = await Promise.all([
    listMessages(userId, active.id),
    listFeedbackForConversation(userId, active.id),
  ]);

  const messagesWithUrls = await Promise.all(
    messages.map(async (message) => {
      const attachments = Array.isArray(message.attachments)
        ? (message.attachments as ChatAttachment[])
        : [];
      if (!attachments.length) return message;
      try {
        const withUrls = await resolveAttachmentUrls(userId, attachments);
        return { ...message, attachments: withUrls };
      } catch {
        return message;
      }
    }),
  );

  return {
    conversations:
      conversations.some((c) => c.id === active!.id)
        ? conversations
        : [active, ...conversations],
    conversation: active,
    messages: messagesWithUrls,
    feedback,
    hasMoreConversations: total > conversations.length,
  };
}
