"use client";

import {
  ImagePlus,
  LoaderCircle,
  Menu,
  Plus,
  SendHorizontal,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import { createPortal } from "react-dom";

import {
  createConversationAction,
  persistUserMessageAction,
  prepareChatAttachmentAction,
} from "@/app/assistant/actions";
import { ChatImageGrid } from "@/components/assistant/chat-image-grid";
import { ChatMarkdown } from "@/components/assistant/chat-markdown";
import { FeedbackButtons } from "@/components/assistant/feedback-buttons";
import {
  TypewriterText,
  TypingPrompt,
} from "@/components/assistant/typing-prompt";
import {
  ThreadSidebar,
  type ThreadSummary,
} from "@/components/assistant/thread-sidebar";
import { PhotoViewer } from "@/components/photos/photo-viewer";
import { buttonVariants } from "@/components/ui/button";
import { AssistantSkeleton } from "@/components/ui/section-skeletons";
import { DRAFT_CONVERSATION_ID } from "@/lib/assistant/constants";
import {
  isSoftAssistantError,
  softAssistantChatCopy,
} from "@/lib/assistant/soft-reply";
import { APP_NAV_ITEMS } from "@/lib/navigation";
import { cn } from "@/lib/utils";

type StoredMessage = {
  id: string;
  role: string;
  content: string;
  attachments: unknown;
  tool_calls: unknown;
  tool_results?: unknown;
  created_at: string;
};

type FeedbackRow = {
  message_id: string;
  rating: string;
};

type PendingAttachment = {
  id: string;
  storage_path: string;
  mime_type: string;
  filename: string;
  previewUrl: string;
};

type ChatAttachmentView = {
  id: string;
  storage_path: string;
  mime_type: string;
  filename?: string;
  url?: string;
};

function attachmentList(value: unknown): ChatAttachmentView[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (entry) =>
      entry &&
      typeof entry === "object" &&
      typeof (entry as { storage_path?: unknown }).storage_path === "string",
  ) as ChatAttachmentView[];
}

function toolLabels(value: unknown) {
  if (!Array.isArray(value)) return [] as string[];
  const labels = value
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null;
      const type = (entry as { type?: string }).type;
      if (typeof type === "string" && type.startsWith("tool-")) {
        return type.replace(/^tool-/, "").replace(/-/g, " ");
      }
      const name = (entry as { toolName?: string }).toolName;
      return typeof name === "string" ? name.replace(/_/g, " ") : null;
    })
    .filter(Boolean) as string[];
  return [...new Set(labels)];
}

function collectImageUrls(value: unknown, into: string[]) {
  if (!value) return;
  if (typeof value === "string") {
    if (/^https?:\/\//i.test(value) && /\.(png|jpe?g|webp|gif)(\?|$)/i.test(value)) {
      into.push(value);
    }
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectImageUrls(item, into);
    return;
  }
  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    for (const key of ["image_url", "imageUrl", "url", "src", "thumbnail_url"]) {
      const candidate = record[key];
      if (typeof candidate === "string" && /^https?:\/\//i.test(candidate)) {
        if (
          key !== "url" ||
          /\.(png|jpe?g|webp|gif)(\?|$)/i.test(candidate) ||
          /\/images?\//i.test(candidate) ||
          candidate.includes("media-amazon") ||
          candidate.includes("pinimg") ||
          candidate.includes("ytimg")
        ) {
          into.push(candidate);
        }
      }
    }
    for (const nested of Object.values(record)) {
      if (nested && typeof nested === "object") collectImageUrls(nested, into);
    }
  }
}

function toolImageUrls(...sources: unknown[]) {
  const urls: string[] = [];
  for (const source of sources) collectImageUrls(source, urls);
  return [...new Set(urls)].slice(0, 8);
}

type ActionLink = { href: string; label: string };

function labelForHref(href: string, fallback = "Open page") {
  const path = href.split("?")[0];
  const item = APP_NAV_ITEMS.find(
    (entry) => path === entry.href || path.startsWith(`${entry.href}/`),
  );
  return item?.label || fallback;
}

function pushActionLink(into: ActionLink[], href: string, label?: string) {
  if (!href.startsWith("/")) return;
  if (into.some((link) => link.href === href)) return;
  into.push({
    href,
    label: label?.trim() || labelForHref(href),
  });
}

function startOfLocalDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function formatRecentChatTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const today = startOfLocalDay(new Date());
  const day = startOfLocalDay(date);
  const diffDays = Math.round(
    (today.getTime() - day.getTime()) / (24 * 60 * 60 * 1000),
  );
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays > 1 && diffDays < 7) {
    return date.toLocaleDateString("en-US", { weekday: "short" });
  }
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
  });
}

function messageDayKey(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const day = startOfLocalDay(date);
  return `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`;
}

function formatMessageDayLabel(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const today = startOfLocalDay(new Date());
  const day = startOfLocalDay(date);
  const diffDays = Math.round(
    (today.getTime() - day.getTime()) / (24 * 60 * 60 * 1000),
  );
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== today.getFullYear() ? "numeric" : undefined,
  });
}

function formatMessageClock(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  // Fixed formatting avoids SSR/client locale mismatches (e.g. "PM" vs "pm").
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const suffix = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  if (hours === 0) hours = 12;
  return `${hours}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

/** Navigation / Analyze CTAs from tool outputs (never auto-route). */
function actionLinksFromTools(...sources: unknown[]): ActionLink[] {
  const links: ActionLink[] = [];

  function visit(value: unknown) {
    if (!value) return;
    if (Array.isArray(value)) {
      for (const item of value) visit(item);
      return;
    }
    if (typeof value !== "object") return;
    const record = value as Record<string, unknown>;
    const output =
      record.output && typeof record.output === "object"
        ? (record.output as Record<string, unknown>)
        : record;
    const href = typeof output.href === "string" ? output.href : null;
    const ok = output.ok !== false;
    if (href && (ok || output.offerNavigation === true)) {
      if (output.offerNavigation === true || output.navigate === true) {
        pushActionLink(
          links,
          href,
          typeof output.label === "string" ? output.label : undefined,
        );
      } else if (
        typeof output.status === "string" &&
        output.status === "queued"
      ) {
        pushActionLink(links, href, "Open Analyze");
      } else if (
        typeof record.toolName === "string" &&
        (record.toolName === "navigate_to_page" ||
          record.toolName === "analyze_outfit")
      ) {
        pushActionLink(
          links,
          href,
          record.toolName === "analyze_outfit"
            ? "Open Analyze"
            : typeof output.label === "string"
              ? output.label
              : undefined,
        );
      } else if (
        typeof record.type === "string" &&
        (record.type.includes("navigate_to_page") ||
          record.type.includes("analyze_outfit"))
      ) {
        pushActionLink(
          links,
          href,
          record.type.includes("analyze_outfit")
            ? "Open Analyze"
            : typeof output.label === "string"
              ? output.label
              : undefined,
        );
      }
    }
    for (const nested of Object.values(record)) {
      if (nested && typeof nested === "object") visit(nested);
    }
  }

  for (const source of sources) visit(source);
  return links;
}

export function AssistantWorkspace({
  basePath,
  chatReady,
  showSidebar = true,
  conversations,
  conversation,
  messages: initialMessages,
  feedback,
  className,
  hasMoreConversations = false,
  initialDraft = "",
  isDraft = false,
}: {
  basePath: "/home" | "/assistant";
  chatReady: boolean;
  /** When false (Home), hide previous-chat history entirely. */
  showSidebar?: boolean;
  conversations: ThreadSummary[];
  conversation: ThreadSummary;
  messages: StoredMessage[];
  feedback: FeedbackRow[];
  className?: string;
  hasMoreConversations?: boolean;
  initialDraft?: string;
  isDraft?: boolean;
}) {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [input, setInput] = useState(initialDraft);
  const [activeConversation, setActiveConversation] = useState(conversation);
  const [draftMode, setDraftMode] = useState(
    isDraft || conversation.id === DRAFT_CONVERSATION_ID,
  );
  const [pendingFiles, setPendingFiles] = useState<PendingAttachment[]>([]);
  const [previewViewer, setPreviewViewer] = useState<{
    src: string;
    alt: string;
  } | null>(null);
  const [streamingText, setStreamingText] = useState("");
  const [toolStatus, setToolStatus] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [openingChat, setOpeningChat] = useState(false);
  const [localMessages, setLocalMessages] =
    useState<StoredMessage[]>(initialMessages);
  const [portalReady, setPortalReady] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const [, startTransition] = useTransition();

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    setActiveConversation(conversation);
    setDraftMode(isDraft || conversation.id === DRAFT_CONVERSATION_ID);
    setLocalMessages(initialMessages);
    setOpeningChat(false);
    if (initialDraft) setInput(initialDraft);
  }, [initialMessages, conversation, isDraft, initialDraft]);

  function openExistingChat(threadId: string) {
    if (threadId === activeConversation.id && !draftMode) return;
    setOpeningChat(true);
    setDrawerOpen(false);
    startTransition(() => {
      router.push(`${basePath}?c=${threadId}`);
    });
  }

  async function ensureConversationId() {
    if (!draftMode && activeConversation.id !== DRAFT_CONVERSATION_ID) {
      return activeConversation.id;
    }
    const created = await createConversationAction();
    const next = {
      id: created.id,
      title: created.title,
      pinned_at: created.pinned_at,
      last_message_at: created.last_message_at,
    };
    setActiveConversation(next);
    setDraftMode(false);
    router.replace(`${basePath}?c=${created.id}`);
    return created.id;
  }

  useEffect(() => {
    if (localMessages.length === 0 && !streamingText && !toolStatus.length) {
      return;
    }
    const pane = transcriptRef.current;
    if (!pane) return;
    // Scroll only inside the chat pane — never the page (avoids Home jumping down).
    pane.scrollTo({ top: pane.scrollHeight, behavior: "smooth" });
  }, [localMessages, streamingText, toolStatus]);

  useEffect(() => {
    if (!drawerOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setDrawerOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  function startNewChat() {
    setOpeningChat(false);
    setDrawerOpen(false);
    setDraftMode(true);
    setActiveConversation({
      id: DRAFT_CONVERSATION_ID,
      title: "New chat",
      pinned_at: null,
      last_message_at: new Date(0).toISOString(),
    });
    setLocalMessages([]);
    setInput("");
    setPendingFiles([]);
    setError(null);
    setStreamingText("");
    setToolStatus([]);
    setBusy(false);
    router.push(basePath);
  }

  const sidebarProps = {
    conversations,
    activeId: activeConversation.id,
    basePath,
    hasMore: hasMoreConversations,
    onNewDraft: startNewChat,
  } as const;

  const isNewChat =
    draftMode || activeConversation.title === "New chat";

  const feedbackMap = useMemo(() => {
    const map = new Map<string, "up" | "down">();
    for (const row of feedback) {
      if (row.rating === "up" || row.rating === "down") {
        map.set(row.message_id, row.rating);
      }
    }
    return map;
  }, [feedback]);

  const recentChats = useMemo(
    () =>
      [...conversations]
        .sort(
          (a, b) =>
            new Date(b.last_message_at).getTime() -
            new Date(a.last_message_at).getTime(),
        )
        .slice(0, 3),
    [conversations],
  );

  async function uploadFile(file: File) {
    const mime =
      file.type === "image/png" || file.type === "image/webp"
        ? file.type
        : "image/jpeg";
    const conversationId = await ensureConversationId();
    const target = await prepareChatAttachmentAction({
      conversation_id: conversationId,
      filename: file.name || "photo.jpg",
      mime_type: mime,
      bytes: file.size,
    });
    const put = await fetch(target.signedUrl, {
      method: "PUT",
      headers: { "Content-Type": mime },
      body: file,
    });
    if (!put.ok) throw new Error("Upload failed.");
    return {
      id: target.attachmentId,
      storage_path: target.storagePath,
      mime_type: mime,
      filename: target.filename,
      previewUrl: URL.createObjectURL(file),
    } satisfies PendingAttachment;
  }

  async function onSend() {
    if (busy) return;
    const text = input.trim();
    if (!text && !pendingFiles.length) return;
    if (!chatReady) {
      setError(
        "Set GOOGLE_GEMINI_API_KEY or XAI_API_KEY to match VISION_PROVIDER.",
      );
      return;
    }

    const attachments = pendingFiles.map(
      ({ id, storage_path, mime_type, filename, previewUrl }) => ({
        id,
        storage_path,
        mime_type,
        filename,
        url: previewUrl,
      }),
    );
    const optimisticId = `local-${crypto.randomUUID()}`;
    const optimisticMessage: StoredMessage = {
      id: optimisticId,
      role: "user",
      content: text,
      attachments,
      tool_calls: [],
      tool_results: [],
      created_at: new Date().toISOString(),
    };

    // Paint the user bubble first (same tick as busy), then persist.
    setLocalMessages((prev) => [...prev, optimisticMessage]);
    setInput("");
    setPendingFiles([]);
    setError(null);
    setStreamingText("");
    setToolStatus([]);
    setBusy(true);

    const abort = new AbortController();
    let persistSucceeded = false;

    try {
      const conversationId = await ensureConversationId();

      const streamAttachments = attachments.map(
        ({ id, storage_path, mime_type, filename }) => ({
          id,
          storage_path,
          mime_type,
          filename,
        }),
      );

      const persistPromise = persistUserMessageAction({
        conversation_id: conversationId,
        content: text,
        attachments,
      })
        .then((saved) => {
          persistSucceeded = true;
          setLocalMessages((prev) =>
            prev.map((message) => {
              if (message.id !== optimisticId) return message;
              const prior = attachmentList(message.attachments);
              const urlById = new Map(
                prior.map((item) => [item.id, item.url] as const),
              );
              const savedAttachments = attachmentList(
                (saved as StoredMessage).attachments,
              ).map((item) => ({
                ...item,
                url: item.url || urlById.get(item.id),
              }));
              return {
                ...(saved as StoredMessage),
                attachments: savedAttachments,
              };
            }),
          );
          return saved;
        })
        .catch((error) => {
          abort.abort();
          throw error instanceof Error
            ? error
            : new Error("Failed to save your message.");
        });

      const responsePromise = fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: abort.signal,
        body: JSON.stringify({
          conversation_id: conversationId,
          message: text,
          attachments: streamAttachments,
          attachment_ids: streamAttachments.map((a) => a.id),
        }),
      });

      // Start stream without waiting on persist; fail the turn if persist rejects.
      const [persistOutcome, response] = await Promise.all([
        persistPromise.then(
          () => ({ ok: true as const }),
          (error: unknown) => ({ ok: false as const, error }),
        ),
        responsePromise,
      ]);

      if (!persistOutcome.ok) {
        throw persistOutcome.error instanceof Error
          ? persistOutcome.error
          : new Error("Failed to save your message.");
      }

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error || "Assistant request failed.");
      }

      if (!response.body) throw new Error("No stream returned.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assembled = "";
      let streamError: string | null = null;
      const tools = new Set<string>();
      const actionLinks: ActionLink[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const chunks = buffer.split("\n");
        buffer = chunks.pop() ?? "";

        for (const line of chunks) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const payload = trimmed.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;
          try {
            const event = JSON.parse(payload) as {
              type?: string;
              delta?: string;
              text?: string;
              errorText?: string;
              error?: string;
              toolName?: string;
              output?: {
                navigate?: boolean;
                offerNavigation?: boolean;
                href?: string;
                label?: string;
                status?: string;
                ok?: boolean;
              };
            };
            if (
              event.type === "error" ||
              event.type === "message-error" ||
              typeof event.errorText === "string" ||
              (event.type === "data-error" && typeof event.error === "string")
            ) {
              streamError =
                event.errorText ||
                event.error ||
                "Assistant failed while streaming.";
              continue;
            }
            if (
              event.type === "text-delta" &&
              typeof event.delta === "string"
            ) {
              assembled += event.delta;
              setStreamingText(assembled);
            } else if (
              event.type === "text" &&
              typeof event.text === "string"
            ) {
              assembled = event.text;
              setStreamingText(assembled);
            } else if (
              typeof event.type === "string" &&
              event.type.startsWith("tool-")
            ) {
              const name =
                event.toolName ||
                event.type.replace(/^tool-/, "").replace(/-/g, " ");
              tools.add(name.replace(/_/g, " "));
              setToolStatus([...tools]);
              const output = event.output;
              if (
                output?.href &&
                (output.ok !== false || output.offerNavigation)
              ) {
                if (output.offerNavigation || output.navigate) {
                  pushActionLink(actionLinks, output.href, output.label);
                } else if (output.status === "queued") {
                  pushActionLink(actionLinks, output.href, "Open Analyze");
                } else if (
                  event.toolName === "navigate_to_page" ||
                  event.type.includes("navigate_to_page")
                ) {
                  pushActionLink(actionLinks, output.href, output.label);
                } else if (
                  event.toolName === "analyze_outfit" ||
                  event.type.includes("analyze_outfit")
                ) {
                  pushActionLink(
                    actionLinks,
                    output.href,
                    output.label || "Open Analyze",
                  );
                }
              }
            }
          } catch {
            // ignore malformed sse chunks
          }
        }
      }

      const toolNameList = [...tools];
      let replyText = assembled.trim();

      // Soft failures (quota/busy) belong in the chat bubble, not the red banner.
      if (streamError) {
        if (replyText || isSoftAssistantError(streamError)) {
          if (!replyText) {
            replyText = softAssistantChatCopy(streamError, toolNameList);
          }
          if (
            toolNameList.some((name) => /analyze/i.test(name)) &&
            isSoftAssistantError(streamError)
          ) {
            pushActionLink(actionLinks, "/analyze/uploads", "View drafts");
          }
          streamError = null;
        } else {
          throw new Error(streamError);
        }
      }

      if (!replyText && tools.size === 0) {
        throw new Error(
          "No reply came back. Check the API key for your VISION_PROVIDER and try again.",
        );
      }

      if (!replyText && tools.size > 0) {
        replyText =
          "I finished the requested actions. Use the button below if you want to open that section.";
      }

      // Keep the reply on screen while refresh hydrates the saved message.
      setLocalMessages((prev) => [
        ...prev,
        {
          id: `local-assistant-${crypto.randomUUID()}`,
          role: "assistant",
          content: replyText,
          attachments: [],
          tool_calls: toolNameList.map((name) => ({ toolName: name })),
          tool_results: actionLinks.map((link) => ({
            offerNavigation: true,
            href: link.href,
            label: link.label,
            ok: true,
          })),
          created_at: new Date().toISOString(),
        },
      ]);
      setStreamingText("");
      setToolStatus([]);
      setBusy(false);

      startTransition(() => {
        router.refresh();
      });
    } catch (err) {
      if (!persistSucceeded) {
        setLocalMessages((prev) =>
          prev.filter((message) => message.id !== optimisticId),
        );
      }
      const aborted =
        err instanceof DOMException && err.name === "AbortError";
      const rawMessage =
        err instanceof Error ? err.message : "Something went wrong.";

      // Last resort: still prefer a chat sentence for soft AI limits.
      if (!aborted && persistSucceeded && isSoftAssistantError(rawMessage)) {
        setLocalMessages((prev) => [
          ...prev,
          {
            id: `local-assistant-${crypto.randomUUID()}`,
            role: "assistant",
            content: softAssistantChatCopy(rawMessage, []),
            attachments: [],
            tool_calls: [],
            tool_results: [
              {
                offerNavigation: true,
                href: "/analyze/uploads",
                label: "View drafts",
                ok: true,
              },
            ],
            created_at: new Date().toISOString(),
          },
        ]);
        setError(null);
      } else {
        setError(aborted ? "Failed to save your message." : rawMessage);
      }
      setBusy(false);
      setStreamingText("");
      setToolStatus([]);
    }
  }

  if (openingChat) {
    return (
      <div
        className={cn(
          "relative flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden bg-background",
          className,
        )}
      >
        <AssistantSkeleton />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden bg-background",
        className,
      )}
    >
      {showSidebar &&
      drawerOpen &&
      portalReady &&
      typeof document !== "undefined"
        ? createPortal(
            <div className="fixed inset-0 z-[100] md:hidden">
              <button
                type="button"
                className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
                aria-label="Close chats"
                onClick={() => setDrawerOpen(false)}
              />
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Chat history"
                className={cn(
                  "absolute inset-y-0 left-0 z-10 flex w-[min(20rem,88vw)] flex-col overflow-hidden",
                  "border-r border-border bg-background shadow-[0_24px_64px_-16px_rgba(0,0,0,0.4)]",
                  "animate-in fade-in slide-in-from-left-6 duration-200",
                )}
              >
                <ThreadSidebar
                  {...sidebarProps}
                  onOpenThread={openExistingChat}
                  onNavigate={() => setDrawerOpen(false)}
                  onClose={() => setDrawerOpen(false)}
                />
              </div>
            </div>,
            document.body,
          )
        : null}

      {showSidebar && drawerOpen ? (
        <div className="absolute inset-0 z-30 hidden md:block">
          <button
            type="button"
            className="absolute inset-0 bg-transparent"
            aria-label="Close chats"
            onClick={() => setDrawerOpen(false)}
          />
          <div
            className={cn(
              "absolute top-3 bottom-3 left-3 z-10 flex w-[min(22rem,calc(100%-1.5rem))] flex-col overflow-hidden",
              "rounded-2xl border border-border/70 bg-background/95",
              "shadow-[0_16px_48px_-12px_rgba(0,0,0,0.28),0_6px_16px_-6px_rgba(0,0,0,0.14)]",
              "ring-1 ring-black/5 backdrop-blur-xl",
              "animate-in fade-in slide-in-from-left-4 zoom-in-95 duration-300",
            )}
          >
            <ThreadSidebar
              {...sidebarProps}
              onOpenThread={openExistingChat}
              onNavigate={() => setDrawerOpen(false)}
            />
          </div>
        </div>
      ) : null}

      <section className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3 md:px-4">
          {showSidebar ? (
            <>
              <button
                type="button"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "gap-1.5 md:hidden",
                )}
                onClick={() => setDrawerOpen(true)}
                aria-label="Open chats"
                aria-expanded={drawerOpen}
              >
                <Menu className="size-4" />
                Chats
              </button>
              <button
                type="button"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon-sm" }),
                  "hidden md:inline-flex",
                )}
                onClick={() => setDrawerOpen((open) => !open)}
                aria-label={drawerOpen ? "Close chats" : "Open chats"}
                aria-expanded={drawerOpen}
              >
                <Menu />
              </button>
            </>
          ) : null}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {isNewChat ? (
                "New chat"
              ) : (
                <TypewriterText text={activeConversation.title} />
              )}
            </p>
          </div>
          {!isNewChat ? (
            <button
              type="button"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "shrink-0 gap-1",
              )}
              onClick={startNewChat}
              aria-label="Start a new chat"
            >
              <Plus className="size-3.5" />
              New chat
            </button>
          ) : null}
        </header>

        {!chatReady ? (
          <div className="shrink-0 border-b border-border bg-mist/50 px-4 py-2 text-xs text-muted-foreground">
            Chat follows <code className="text-foreground">VISION_PROVIDER</code>
            . Set{" "}
            <code className="text-foreground">GOOGLE_GEMINI_API_KEY</code> or{" "}
            <code className="text-foreground">XAI_API_KEY</code>.
          </div>
        ) : null}

        <div
          ref={transcriptRef}
          className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain"
        >
          {localMessages.length === 0 && !busy ? (
            <div className="flex h-full min-h-0 flex-col items-center justify-center gap-3 px-6 text-center">
              <p className="text-xs tracking-[0.18em] text-accent uppercase">
                Try asking
              </p>
              <TypingPrompt onSelect={(prompt) => setInput(prompt)} />
              <p className="max-w-md text-sm text-muted-foreground">
                Tap a prompt to fill the composer, or type your own. Nothing is
                saved until you send the first message.
              </p>
              {recentChats.length ? (
                <ul className="mt-1 w-full max-w-md text-left">
                  {recentChats.map((thread) => (
                    <li key={thread.id}>
                      <button
                        type="button"
                        className="flex w-full cursor-pointer items-center justify-between gap-3 py-1 text-left transition hover:text-accent"
                        onClick={() => openExistingChat(thread.id)}
                      >
                        <span className="min-w-0 cursor-pointer truncate text-sm font-medium text-foreground">
                          {thread.title}
                        </span>
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {formatRecentChatTime(thread.last_message_at)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : (
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6">
            {localMessages.map((message, index) => {
              const attachments = attachmentList(message.attachments);
              const tools = toolLabels(message.tool_calls);
              const isUser = message.role === "user";
              const attachmentImages = attachments
                .filter((item) => Boolean(item.url))
                .map((item) => ({
                  id: item.id,
                  url: item.url as string,
                  alt: item.filename || "Attached image",
                }));
              const content = message.content || "";
              const resultImages = isUser
                ? []
                : toolImageUrls(message.tool_calls, message.tool_results)
                    .filter((url) => !content.includes(url))
                    .map((url, index) => ({
                      id: `${message.id}-tool-${index}`,
                      url,
                      alt: "Suggested image",
                    }));
              const actionLinks = isUser
                ? []
                : actionLinksFromTools(
                    message.tool_calls,
                    message.tool_results,
                  );
              const previous = localMessages[index - 1];
              const showDaySeparator =
                !previous ||
                messageDayKey(previous.created_at) !==
                  messageDayKey(message.created_at);
              const clock = formatMessageClock(message.created_at);
              return (
                <Fragment key={message.id}>
                  {showDaySeparator ? (
                    <div className="flex justify-center py-1">
                      <span className="text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
                        {formatMessageDayLabel(message.created_at)}
                      </span>
                    </div>
                  ) : null}
                  <article
                    className={cn(
                      "group/msg relative flex w-full",
                      isUser ? "justify-end" : "justify-start",
                    )}
                  >
                    <div
                      className={cn(
                        "relative max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                        isUser
                          ? "bg-primary text-primary-foreground"
                          : "bg-mist text-foreground",
                      )}
                    >
                      {clock ? (
                        <time
                          dateTime={message.created_at}
                          className={cn(
                            "pointer-events-none absolute -top-5 text-[11px] text-muted-foreground tabular-nums opacity-0 transition-opacity",
                            "group-hover/msg:opacity-100 group-focus-within/msg:opacity-100",
                            isUser ? "right-1" : "left-1",
                          )}
                        >
                          {clock}
                        </time>
                      ) : null}
                      {message.content ? (
                        isUser ? (
                          <p className="whitespace-pre-wrap text-primary-foreground">
                            {message.content}
                          </p>
                        ) : (
                          <ChatMarkdown>{message.content}</ChatMarkdown>
                        )
                      ) : null}
                      <ChatImageGrid
                        images={attachmentImages}
                        tone={isUser ? "user" : "neutral"}
                      />
                      {!isUser && resultImages.length ? (
                        <ChatImageGrid images={resultImages} />
                      ) : null}
                      {attachments.length && !attachmentImages.length ? (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {attachments.map((attachment) => (
                            <span
                              key={attachment.id}
                              className={cn(
                                "rounded-md px-2 py-1 text-xs",
                                isUser
                                  ? "bg-primary-foreground/15 text-primary-foreground"
                                  : "bg-background text-muted-foreground",
                              )}
                            >
                              Image attached
                            </span>
                          ))}
                        </div>
                      ) : null}
                      {actionLinks.length ? (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {actionLinks.map((link) => (
                            <Link
                              key={link.href}
                              href={link.href}
                              className={cn(
                                buttonVariants({ size: "sm" }),
                                "no-underline",
                              )}
                            >
                              {link.label}
                            </Link>
                          ))}
                        </div>
                      ) : null}
                      {tools.length ? (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {tools.map((tool) => (
                            <span
                              key={tool}
                              className="rounded-full bg-background/80 px-2 py-0.5 text-[11px] uppercase tracking-wide text-muted-foreground"
                            >
                              {tool}
                            </span>
                          ))}
                        </div>
                      ) : null}
                      {!isUser ? (
                        <FeedbackButtons
                          messageId={message.id}
                          initialRating={feedbackMap.get(message.id) ?? null}
                        />
                      ) : null}
                    </div>
                  </article>
                </Fragment>
              );
            })}

            {busy && !streamingText ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <LoaderCircle className="size-3.5 animate-spin" />
                {toolStatus.length
                  ? `${toolStatus.join(" · ")}…`
                  : "Thinking…"}
              </p>
            ) : null}

            {busy && streamingText ? (
              <article className="flex w-full justify-start">
                <div className="max-w-[85%] rounded-2xl bg-mist px-4 py-3 text-sm text-foreground">
                  {toolStatus.length ? (
                    <p className="mb-2 text-xs text-muted-foreground">
                      {toolStatus.join(" · ")}…
                    </p>
                  ) : null}
                  <ChatMarkdown>{streamingText}</ChatMarkdown>
                </div>
              </article>
            ) : null}
            <div ref={bottomRef} className="h-px w-full shrink-0" />
          </div>
          )}
        </div>

        <footer className="shrink-0 border-t border-border bg-background/95 px-3 py-3 backdrop-blur md:px-4">
          <div className="mx-auto w-full max-w-3xl">
            {pendingFiles.length ? (
              <div className="mb-2 flex flex-wrap gap-2">
                {pendingFiles.map((file) => (
                  <div
                    key={file.id}
                    className="relative h-14 w-14 overflow-hidden rounded-lg bg-mist ring-1 ring-border"
                  >
                    <button
                      type="button"
                      className="absolute inset-0"
                      onClick={() =>
                        setPreviewViewer({
                          src: file.previewUrl,
                          alt: file.filename || "Attachment preview",
                        })
                      }
                      aria-label={`View ${file.filename || "attachment"}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={file.previewUrl}
                        alt=""
                        className="h-full w-full object-contain"
                      />
                    </button>
                    <button
                      type="button"
                      className="absolute right-0.5 top-0.5 z-10 rounded-full bg-ink/80 p-0.5 text-primary-foreground"
                      onClick={() =>
                        setPendingFiles((prev) =>
                          prev.filter((item) => item.id !== file.id),
                        )
                      }
                      aria-label="Remove attachment"
                    >
                      <X className="size-3" />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
            {previewViewer ? (
              <PhotoViewer
                src={previewViewer.src}
                alt={previewViewer.alt}
                open
                onClose={() => setPreviewViewer(null)}
              />
            ) : null}
            {error ? (
              <div
                role="alert"
                className="mb-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {error}
              </div>
            ) : null}
            <div className="flex items-end gap-2 rounded-2xl border border-border bg-card px-2 pb-2 shadow-sm">
              <label
                className={cn(
                  buttonVariants({ variant: "ghost", size: "icon" }),
                  "cursor-pointer",
                )}
              >
                <ImagePlus />
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  disabled={busy}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (!file) return;
                    startTransition(async () => {
                      try {
                        const uploaded = await uploadFile(file);
                        setPendingFiles((prev) =>
                          [...prev, uploaded].slice(-4),
                        );
                      } catch (err) {
                        setError(
                          err instanceof Error
                            ? err.message
                            : "Upload failed.",
                        );
                      }
                    });
                  }}
                />
              </label>
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void onSend();
                  }
                }}
                rows={1}
                placeholder="Message Dailoom…"
                className="pt-4! max-h-32 min-h-10 flex-1 resize-none bg-transparent px-1 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
                disabled={busy}
              />
              <button
                type="button"
                disabled={busy || (!input.trim() && !pendingFiles.length)}
                onClick={() => void onSend()}
                className={cn(buttonVariants({ size: "icon" }))}
                aria-label="Send"
              >
                {busy ? (
                  <LoaderCircle className="animate-spin" />
                ) : (
                  <SendHorizontal />
                )}
              </button>
            </div>
          </div>
        </footer>
      </section>
    </div>
  );
}
