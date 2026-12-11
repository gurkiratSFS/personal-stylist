"use client";

import { Menu } from "@base-ui/react/menu";
import { MoreHorizontal, Pencil, Pin, Plus, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import {
  deleteConversationAction,
  loadConversationsPageAction,
  pinConversationAction,
  renameConversationAction,
} from "@/app/assistant/actions";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ThreadSummary = {
  id: string;
  title: string;
  pinned_at: string | null;
  last_message_at: string;
};

export function ThreadSidebar({
  conversations: initialConversations,
  activeId,
  basePath,
  hasMore: initialHasMore = false,
  onNavigate,
  onNewDraft,
  onOpenThread,
  onClose,
}: {
  conversations: ThreadSummary[];
  activeId: string;
  basePath: "/home" | "/assistant";
  hasMore?: boolean;
  onNavigate?: () => void;
  onNewDraft?: () => void;
  /** Prefer this for instant loading UI when switching threads. */
  onOpenThread?: (id: string) => void;
  /** Mobile drawer close control in the sidebar header. */
  onClose?: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [conversations, setConversations] = useState(initialConversations);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [offset, setOffset] = useState(initialConversations.length);
  const renameInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    setConversations(initialConversations);
    setHasMore(initialHasMore);
    setOffset(initialConversations.length);
  }, [initialConversations, initialHasMore]);

  useEffect(() => {
    if (editingId) renameInputRef.current?.focus();
  }, [editingId]);

  function openThread(id: string) {
    onNavigate?.();
    if (onOpenThread) {
      onOpenThread(id);
      return;
    }
    router.push(`${basePath}?c=${id}`);
  }

  function onNew() {
    onNavigate?.();
    onNewDraft?.();
    router.push(basePath);
  }

  function startRename(thread: ThreadSummary) {
    setEditingId(thread.id);
    setDraft(thread.title);
  }

  function submitRename(threadId: string) {
    const next = draft.trim();
    if (!next) {
      setEditingId(null);
      return;
    }
    startTransition(async () => {
      await renameConversationAction(threadId, next);
      setEditingId(null);
      setConversations((current) =>
        current.map((thread) =>
          thread.id === threadId ? { ...thread, title: next } : thread,
        ),
      );
      router.refresh();
    });
  }

  function loadMore() {
    if (!hasMore || loadingMoreRef.current) return;
    loadingMoreRef.current = true;
    startTransition(async () => {
      try {
        const page = await loadConversationsPageAction(offset);
        setConversations((current) => {
          const seen = new Set(current.map((item) => item.id));
          return [
            ...current,
            ...page.items.filter((item) => !seen.has(item.id)),
          ];
        });
        setOffset(page.nextOffset);
        setHasMore(page.hasMore);
      } finally {
        loadingMoreRef.current = false;
      }
    });
  }

  return (
    <aside className="flex h-full min-h-0 w-full min-w-0 flex-col overflow-hidden bg-transparent">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border/50 px-3 py-3">
        <p className="font-heading text-sm tracking-wide text-ink">Chats</p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={pending}
            onClick={onNew}
            className={cn(buttonVariants({ size: "sm" }), "gap-1")}
          >
            <Plus className="size-3.5" />
            New
          </button>
          {onClose ? (
            <button
              type="button"
              className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }))}
              onClick={onClose}
              aria-label="Close chats"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>
      </div>
      <ul
        ref={listRef}
        className="min-h-0 min-w-0 flex-1 space-y-1 overflow-x-hidden overflow-y-auto p-2"
        onScroll={(event) => {
          const target = event.currentTarget;
          if (
            target.scrollTop + target.clientHeight >=
            target.scrollHeight - 48
          ) {
            loadMore();
          }
        }}
      >
        {conversations.length === 0 ? (
          <li className="px-2 py-6 text-center text-sm text-muted-foreground">
            No saved chats yet. Send a message to start one.
          </li>
        ) : null}
        {conversations.map((thread) => {
          const active = thread.id === activeId;
          return (
            <li key={thread.id}>
              <div
                className={cn(
                  "group flex min-w-0 items-start gap-1 overflow-hidden rounded-lg px-2 py-1.5 transition",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground hover:bg-background/80",
                )}
              >
                {editingId === thread.id ? (
                  <form
                    className="min-w-0 flex-1 overflow-hidden"
                    onSubmit={(event) => {
                      event.preventDefault();
                      submitRename(thread.id);
                    }}
                  >
                    <input
                      ref={renameInputRef}
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      onBlur={() => submitRename(thread.id)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          event.preventDefault();
                          setEditingId(null);
                        }
                      }}
                      className="box-border h-8 w-full min-w-0 max-w-full rounded-md border border-border bg-background px-2 text-sm text-foreground"
                      aria-label="Rename chat"
                    />
                  </form>
                ) : (
                  <>
                    <button
                      type="button"
                      className="min-w-0 flex-1 cursor-pointer py-1 text-left"
                      onClick={() => openThread(thread.id)}
                    >
                      <span className="flex items-start gap-1.5">
                        {thread.pinned_at ? (
                          <Pin
                            className={cn(
                              "mt-0.5 size-3.5 shrink-0",
                              active
                                ? "text-primary-foreground/80"
                                : "text-muted-foreground",
                            )}
                            aria-hidden
                          />
                        ) : null}
                        <span className="line-clamp-2 text-sm font-medium">
                          {thread.title}
                        </span>
                      </span>
                    </button>

                    <Menu.Root>
                      <Menu.Trigger
                        className={cn(
                          "mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-md opacity-70 transition hover:opacity-100",
                          active
                            ? "hover:bg-primary-foreground/15"
                            : "hover:bg-background",
                          "opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 data-[popup-open]:opacity-100",
                        )}
                        aria-label={`Chat options for ${thread.title}`}
                        onClick={(event) => event.stopPropagation()}
                      >
                        <MoreHorizontal className="size-4" />
                      </Menu.Trigger>
                      <Menu.Portal>
                        <Menu.Positioner
                          className="z-50 outline-none"
                          sideOffset={4}
                          align="end"
                        >
                          <Menu.Popup
                            className={cn(
                              "min-w-40 origin-[var(--transform-origin)] rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg outline-none",
                              "data-[open]:animate-in data-[open]:fade-in-0 data-[open]:zoom-in-95",
                              "data-[closed]:animate-out data-[closed]:fade-out-0 data-[closed]:zoom-out-95",
                            )}
                          >
                            <Menu.Item
                              className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none data-[highlighted]:bg-mist"
                              onClick={() =>
                                startTransition(async () => {
                                  await pinConversationAction(
                                    thread.id,
                                    !thread.pinned_at,
                                  );
                                  router.refresh();
                                })
                              }
                            >
                              <Pin className="size-3.5" />
                              {thread.pinned_at ? "Unpin" : "Pin"}
                            </Menu.Item>
                            <Menu.Item
                              className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none data-[highlighted]:bg-mist"
                              onClick={() => startRename(thread)}
                            >
                              <Pencil className="size-3.5" />
                              Rename
                            </Menu.Item>
                            <Menu.Item
                              className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm text-destructive outline-none data-[highlighted]:bg-destructive/10"
                              onClick={() =>
                                startTransition(async () => {
                                  await deleteConversationAction(thread.id);
                                  if (thread.id === activeId) {
                                    router.push(basePath);
                                  }
                                  router.refresh();
                                })
                              }
                            >
                              <Trash2 className="size-3.5" />
                              Delete
                            </Menu.Item>
                          </Menu.Popup>
                        </Menu.Positioner>
                      </Menu.Portal>
                    </Menu.Root>
                  </>
                )}
              </div>
            </li>
          );
        })}
        {hasMore ? (
          <li className="px-2 py-2 text-center text-xs text-muted-foreground">
            {pending ? "Loading…" : "Scroll for older chats"}
          </li>
        ) : null}
      </ul>
    </aside>
  );
}
