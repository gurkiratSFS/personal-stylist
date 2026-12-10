import { z } from "zod";

export const chatAttachmentSchema = z.object({
  id: z.string().uuid(),
  storage_path: z.string().min(1).max(500),
  mime_type: z.string().min(1).max(100),
  bytes: z.number().int().nonnegative().optional(),
  filename: z.string().min(1).max(120).optional(),
});

export const createConversationSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
});

export const renameConversationSchema = z.object({
  conversation_id: z.uuid(),
  title: z.string().trim().min(1).max(120),
});

export const conversationIdSchema = z.object({
  conversation_id: z.uuid(),
});

export const pinConversationSchema = z.object({
  conversation_id: z.uuid(),
  pinned: z.boolean(),
});

export const appendMessageSchema = z.object({
  conversation_id: z.uuid(),
  role: z.enum(["user", "assistant", "system", "tool"]),
  content: z.string().max(20000).default(""),
  attachments: z.array(chatAttachmentSchema).default([]),
  tool_calls: z.array(z.record(z.string(), z.unknown())).default([]),
  tool_results: z.array(z.record(z.string(), z.unknown())).default([]),
});

export const feedbackSchema = z.object({
  message_id: z.uuid(),
  rating: z.enum(["up", "down"]),
  comment: z.string().trim().max(500).optional(),
});

export const chatAttachmentUploadSchema = z.object({
  conversation_id: z.uuid(),
  filename: z.string().min(1).max(120),
  mime_type: z.enum(["image/jpeg", "image/png", "image/webp"]),
  bytes: z.number().int().positive().max(50 * 1024 * 1024).optional(),
});

export const chatStreamAttachmentSchema = z.object({
  id: z.string().uuid(),
  storage_path: z.string().min(1).max(500),
  mime_type: z.string().min(1).max(100),
  filename: z.string().min(1).max(120).optional(),
});

export const chatStreamRequestSchema = z
  .object({
    conversation_id: z.uuid(),
    message: z.string().trim().max(8000).default(""),
    attachments: z.array(chatStreamAttachmentSchema).max(4).default([]),
    /** @deprecated Prefer `attachments`; kept for older clients. */
    attachment_ids: z.array(z.uuid()).max(4).default([]),
  })
  .refine(
    (value) => value.message.trim().length > 0 || value.attachments.length > 0,
    { message: "Message or attachments required." },
  );

export type ChatAttachment = z.infer<typeof chatAttachmentSchema>;
export type AppendMessageInput = z.infer<typeof appendMessageSchema>;
export type FeedbackInput = z.infer<typeof feedbackSchema>;
