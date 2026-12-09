import type { UIMessage } from "ai";

import { streamAssistantReply } from "@/lib/assistant/chat/stream";
import { chatStreamRequestSchema } from "@/lib/assistant/schemas";
import {
  appendMessage,
  getConversation,
  listMessages,
  signChatAttachment,
  type ChatAttachment,
} from "@/lib/assistant/service";
import { getOptionalUser } from "@/lib/auth/session";
import { isChatConfigured } from "@/lib/env";

function asAttachments(value: unknown): ChatAttachment[] {
  if (!Array.isArray(value)) return [];
  return value.filter((entry) => {
    return (
      entry &&
      typeof entry === "object" &&
      typeof (entry as { id?: unknown }).id === "string" &&
      typeof (entry as { storage_path?: unknown }).storage_path === "string" &&
      typeof (entry as { mime_type?: unknown }).mime_type === "string"
    );
  }) as ChatAttachment[];
}

function extractText(message: UIMessage) {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => ("text" in part ? String(part.text) : ""))
    .join("\n")
    .trim();
}

function friendlyAiError(error: unknown) {
  const message =
    error instanceof Error ? error.message : "Assistant request failed.";
  if (/incorrect api key|invalid.*api key|unauthorized|API_KEY_INVALID/i.test(message)) {
    return "The AI provider rejected the API key. Check GOOGLE_GEMINI_API_KEY or XAI_API_KEY for your VISION_PROVIDER.";
  }
  if (/not configured/i.test(message)) {
    return "Chat is not configured. Set the API key for your VISION_PROVIDER (Gemini or Grok).";
  }
  return message;
}

export async function POST(request: Request) {
  const user = await getOptionalUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isChatConfigured()) {
    return Response.json(
      {
        error:
          "Chat is not configured. Set GOOGLE_GEMINI_API_KEY or XAI_API_KEY to match VISION_PROVIDER.",
      },
      { status: 503 },
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = chatStreamRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const conversation = await getConversation(
    user.id,
    parsed.data.conversation_id,
  );
  if (!conversation) {
    return Response.json({ error: "Conversation not found." }, { status: 404 });
  }

  const history = await listMessages(user.id, conversation.id);
  const uiMessages: UIMessage[] = [];

  for (const row of history) {
    if (row.role !== "user" && row.role !== "assistant") continue;
    const attachments = asAttachments(row.attachments);
    const parts: UIMessage["parts"] = [];
    if (row.content?.trim()) {
      parts.push({ type: "text", text: row.content });
    }
    for (const attachment of attachments) {
      try {
        const url = await signChatAttachment(user.id, attachment.storage_path);
        parts.push({
          type: "file",
          mediaType: attachment.mime_type || "image/jpeg",
          url,
        });
      } catch {
        // skip broken attachments
      }
    }
    if (!parts.length) continue;
    uiMessages.push({
      id: row.id,
      role: row.role,
      parts,
    });
  }

  if (!uiMessages.length) {
    return Response.json({ error: "No messages to reply to." }, { status: 400 });
  }

  try {
    const result = await streamAssistantReply({
      userId: user.id,
      uiMessages,
    });

    return result.toUIMessageStreamResponse({
      originalMessages: uiMessages,
      onError: (error) => friendlyAiError(error),
      onFinish: async ({ responseMessage, isAborted }) => {
        const text = extractText(responseMessage);
        const toolCalls: Array<Record<string, unknown>> = [];
        const toolResults: Array<Record<string, unknown>> = [];
        for (const part of responseMessage.parts) {
          if (part.type.startsWith("tool-") || part.type === "dynamic-tool") {
            toolCalls.push(part as unknown as Record<string, unknown>);
            if (
              "state" in part &&
              (part.state === "output-available" || part.state === "output-error")
            ) {
              toolResults.push(part as unknown as Record<string, unknown>);
            }
          }
        }

        const content =
          text ||
          (isAborted
            ? "Reply was interrupted."
            : toolResults.length
              ? "Finished the requested actions."
              : "");

        if (!content) {
          // Stream may have already sent an error event; avoid "(no text)" ghosts.
          await appendMessage(user.id, {
            conversation_id: conversation.id,
            role: "assistant",
            content:
              "I couldn't generate a reply. Check the error above or your VISION_PROVIDER API key, then try again.",
            attachments: [],
            tool_calls: toolCalls,
            tool_results: toolResults,
          });
          return;
        }

        await appendMessage(user.id, {
          conversation_id: conversation.id,
          role: "assistant",
          content,
          attachments: [],
          tool_calls: toolCalls,
          tool_results: toolResults,
        });
      },
    });
  } catch (error) {
    console.error("[assistant/chat]", error);
    return Response.json(
      { error: friendlyAiError(error) },
      { status: 502 },
    );
  }
}
