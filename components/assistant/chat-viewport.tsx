import { cn } from "@/lib/utils";

const HOME_CHAT_HEIGHT = "70svh";

/**
 * Chat pane sizing:
 * - `home` — fixed height in document flow (dashboard continues below).
 *   Outer box uses inline height so it can’t be dropped by utility merging;
 *   inner absolute fill makes the workspace always occupy that box.
 * - `full` — absolutely fills AppShell `<main>` (assistant route).
 */
export function ChatViewport({
  children,
  className,
  flushBottom = false,
  size = "full",
}: {
  children: React.ReactNode;
  className?: string;
  /** Kept for callers; full size already edge-fills main. */
  flushBottom?: boolean;
  size?: "full" | "home";
}) {
  if (size === "home") {
    return (
      <div
        className={cn(
          "relative -mx-4 -mt-6 mb-10 w-auto shrink-0 sm:-mx-6 lg:-mx-8",
          className,
        )}
        style={{
          height: HOME_CHAT_HEIGHT,
          minHeight: HOME_CHAT_HEIGHT,
          maxHeight: HOME_CHAT_HEIGHT,
        }}
      >
        <div className="absolute inset-0 flex min-h-0 flex-col overflow-hidden bg-background">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "absolute inset-0 flex min-h-0 flex-col overflow-hidden bg-background",
        flushBottom && "z-0",
        className,
      )}
    >
      {children}
    </div>
  );
}
