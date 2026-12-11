import type { UIMessage } from "ai";

import { streamAssistantReply } from "@/lib/assistant/chat/stream";
import { CHAT_MODEL_HISTORY_LIMIT } from "@/lib/assistant/constants";
import { chatStreamRequestSchema } from "@/lib/assistant/schemas";
import {
  appendMessage,
  getConversation,
  listRecentMessages,
  signChatAttachment,
  type ChatAttachment,
} from "@/lib/assistant/service";
import { toUserFacingAiError } from "@/lib/ai/user-facing-errors";
import {
  isSoftAssistantError,
  softAssistantChatCopy,
  toolNamesFromParts,
} from "@/lib/assistant/soft-reply";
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

function attachmentIdSet(attachments: Array<{ id: string }>) {
  return new Set(attachments.map((item) => item.id));
}

function sameAttachmentIds(
  left: Array<{ id: string }>,
  right: Array<{ id: string }>,
) {
  if (left.length !== right.length) return false;
  const rightIds = attachmentIdSet(right);
  return left.every((item) => rightIds.has(item.id));
}

async function signFileParts(
  userId: string,
  attachments: Array<{
    storage_path: string;
    mime_type: string;
  }>,
): Promise<UIMessage["parts"]> {
  const signed = await Promise.all(
    attachments.map(async (attachment) => {
      try {
        const url = await signChatAttachment(userId, attachment.storage_path);
        return {
          type: "file" as const,
          mediaType: attachment.mime_type || "image/jpeg",
          url,
        };
      } catch {
        return null;
      }
    }),
  );
  return signed.filter((part): part is NonNullable<typeof part> => Boolean(part));
}

/** Machine-readable paths so tools like analyze_outfit can use chat uploads. */
function attachmentToolHint(
  attachments: Array<{
    id?: string;
    storage_path: string;
    mime_type: string;
    filename?: string;
  }>,
): string | null {
  if (!attachments.length) return null;
  const lines = attachments.map((attachment, index) => {
    const filename = attachment.filename || "image.jpg";
    const id = attachment.id || `attachment-${index + 1}`;
    return `- id=${id}; attachment_storage_path=${attachment.storage_path}; mime_type=${attachment.mime_type}; filename=${filename}`;
  });
  return [
    "[Chat attachments for tools]",
    ...lines,
    "When the user wants Analyze / outfit scoring, call analyze_outfit with attachment_storage_path (and mime_type/filename when available).",
  ].join("\n");
}

function extractText(message: UIMessage) {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => ("text" in part ? String(part.text) : ""))
    .join("\n")
    .trim();
}

function friendlyAiError(error: unknown) {
  if (error instanceof Error) {
    console.error("[assistant/chat]", error.message);
  } else {
    console.error("[assistant/chat]", error);
  }
  return toUserFacingAiError(error);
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

  const history = await listRecentMessages(
    user.id,
    conversation.id,
    CHAT_MODEL_HISTORY_LIMIT,
  );

  const historyRows = history.filter(
    (row) => row.role === "user" || row.role === "assistant",
  );

  // Sign every attachment in the recent window in parallel.
  const signedByRow = await Promise.all(
    historyRows.map(async (row) => {
      const attachments = asAttachments(row.attachments);
      const fileParts = await signFileParts(user.id, attachments);
      return { row, attachments, fileParts };
    }),
  );

  const uiMessages: UIMessage[] = [];
  for (const { row, attachments, fileParts } of signedByRow) {
    const parts: UIMessage["parts"] = [];
    if (row.content?.trim()) {
      parts.push({ type: "text", text: row.content });
    }
    const hint = attachmentToolHint(attachments);
    if (hint) {
      parts.push({ type: "text", text: hint });
    }
    parts.push(...fileParts);
    if (!parts.length) continue;
    uiMessages.push({
      id: row.id,
      role: row.role as "user" | "assistant",
      parts,
    });
  }

  const latestText = parsed.data.message.trim();
  const latestAttachments = parsed.data.attachments;
  const lastHistory = signedByRow[signedByRow.length - 1];
  const alreadyPersisted =
    lastHistory &&
    lastHistory.row.role === "user" &&
    (lastHistory.row.content ?? "").trim() === latestText &&
    sameAttachmentIds(lastHistory.attachments, latestAttachments);

  if (!alreadyPersisted && (latestText || latestAttachments.length)) {
    const fileParts = await signFileParts(user.id, latestAttachments);
    const parts: UIMessage["parts"] = [];
    if (latestText) {
      parts.push({ type: "text", text: latestText });
    }
    const hint = attachmentToolHint(latestAttachments);
    if (hint) {
      parts.push({ type: "text", text: hint });
    }
    parts.push(...fileParts);
    if (parts.length) {
      uiMessages.push({
        id: `request-${crypto.randomUUID()}`,
        role: "user",
        parts,
      });
    }
  }

  // Keep model context within the window even after appending the live turn.
  while (uiMessages.length > CHAT_MODEL_HISTORY_LIMIT) {
    uiMessages.shift();
  }

  if (!uiMessages.length) {
    return Response.json({ error: "No messages to reply to." }, { status: 400 });
  }

  try {
    const result = await streamAssistantReply({
      userId: user.id,
      uiMessages,
    });

    let streamFailure: string | null = null;

    return result.toUIMessageStreamResponse({
      originalMessages: uiMessages,
      onError: (error) => {
        streamFailure = friendlyAiError(error);
        return streamFailure;
      },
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

        const toolNames = toolNamesFromParts(
          responseMessage.parts as Array<{ type?: string; toolName?: string }>,
        );

        let softToolErrorText: string | null = null;
        for (const part of toolResults) {
          const output =
            part && typeof part === "object" && "output" in part
              ? (part.output as Record<string, unknown>)
              : (part as Record<string, unknown>);
          if (
            output &&
            output.ok === false &&
            typeof output.error === "string" &&
            isSoftAssistantError(output.error)
          ) {
            softToolErrorText = output.error;
            break;
          }
        }

        const softFallback =
          softToolErrorText || streamFailure
            ? softAssistantChatCopy(
                softToolErrorText || streamFailure || "",
                toolNames,
              )
            : null;

        let content =
          text ||
          (isAborted
            ? "Reply was interrupted."
            : softFallback ||
              (toolResults.length
                ? "Finished the requested actions."
                : ""));

        if (!content) {
          content = softAssistantChatCopy(
            "I couldn’t generate a reply just now.",
            toolNames,
          );
        }

        const draftsLink =
          Boolean(softFallback) &&
          (toolNames.some((name) => /analyze/i.test(name)) ||
            Boolean(softToolErrorText));

        await appendMessage(user.id, {
          conversation_id: conversation.id,
          role: "assistant",
          content,
          attachments: [],
          tool_calls: toolCalls,
          tool_results: draftsLink
            ? [
                ...toolResults,
                {
                  offerNavigation: true,
                  href: "/analyze/uploads",
                  label: "View drafts",
                  ok: true,
                },
              ]
            : toolResults,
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
