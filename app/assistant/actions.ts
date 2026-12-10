"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth/session";
import {
  chatAttachmentUploadSchema,
  conversationIdSchema,
  createConversationSchema,
  feedbackSchema,
  pinConversationSchema,
  renameConversationSchema,
} from "@/lib/assistant/schemas";
import {
  appendMessage,
  createChatAttachmentUploadTarget,
  createConversation,
  deleteConversation,
  listConversations,
  pinConversation,
  renameConversation,
  upsertFeedback,
} from "@/lib/assistant/service";
import { CONVERSATIONS_PAGE_SIZE } from "@/lib/assistant/constants";

function revalidateAssistant(conversationId?: string) {
  revalidatePath("/home");
  revalidatePath("/assistant");
  if (conversationId) {
    revalidatePath(`/assistant?c=${conversationId}`);
  }
}

export async function loadConversationsPageAction(offset: number) {
  const user = await requireUser();
  const items = await listConversations(user.id, {
    limit: CONVERSATIONS_PAGE_SIZE,
    offset,
  });
  return {
    items: items.map((row) => ({
      id: row.id,
      title: row.title,
      pinned_at: row.pinned_at,
      last_message_at: row.last_message_at,
    })),
    nextOffset: offset + items.length,
    hasMore: items.length === CONVERSATIONS_PAGE_SIZE,
  };
}

export async function createConversationAction(title?: string) {
  const user = await requireUser();
  const parsed = createConversationSchema.safeParse(
    title ? { title } : {},
  );
  if (!parsed.success) throw new Error("Invalid title.");
  const conversation = await createConversation(user.id, parsed.data);
  revalidateAssistant(conversation.id);
  return conversation;
}

export async function renameConversationAction(
  conversationId: string,
  title: string,
) {
  const user = await requireUser();
  const parsed = renameConversationSchema.safeParse({
    conversation_id: conversationId,
    title,
  });
  if (!parsed.success) throw new Error("Invalid rename.");
  const conversation = await renameConversation(user.id, parsed.data);
  revalidateAssistant(conversation.id);
  return conversation;
}

export async function pinConversationAction(
  conversationId: string,
  pinned: boolean,
) {
  const user = await requireUser();
  const parsed = pinConversationSchema.safeParse({
    conversation_id: conversationId,
    pinned,
  });
  if (!parsed.success) throw new Error("Invalid pin request.");
  const conversation = await pinConversation(user.id, parsed.data);
  revalidateAssistant(conversation.id);
  return conversation;
}

export async function deleteConversationAction(conversationId: string) {
  const user = await requireUser();
  const parsed = conversationIdSchema.safeParse({
    conversation_id: conversationId,
  });
  if (!parsed.success) throw new Error("Invalid conversation.");
  await deleteConversation(user.id, parsed.data.conversation_id);
  revalidateAssistant();
}

export async function prepareChatAttachmentAction(input: {
  conversation_id: string;
  filename: string;
  mime_type: "image/jpeg" | "image/png" | "image/webp";
  bytes?: number;
}) {
  const user = await requireUser();
  const parsed = chatAttachmentUploadSchema.safeParse(input);
  if (!parsed.success) throw new Error("Invalid attachment.");
  return createChatAttachmentUploadTarget(user.id, parsed.data);
}

export async function persistUserMessageAction(input: {
  conversation_id: string;
  content: string;
  attachments?: Array<{
    id: string;
    storage_path: string;
    mime_type: string;
    bytes?: number;
    filename?: string;
  }>;
}) {
  const user = await requireUser();
  const message = await appendMessage(user.id, {
    conversation_id: input.conversation_id,
    role: "user",
    content: input.content,
    attachments: input.attachments ?? [],
    tool_calls: [],
    tool_results: [],
  });
  revalidateAssistant(input.conversation_id);
  return message;
}

export async function submitFeedbackAction(input: {
  message_id: string;
  rating: "up" | "down";
  comment?: string;
}) {
  const user = await requireUser();
  const parsed = feedbackSchema.safeParse(input);
  if (!parsed.success) throw new Error("Invalid feedback.");
  const row = await upsertFeedback(user.id, parsed.data);
  revalidateAssistant();
  return row;
}
