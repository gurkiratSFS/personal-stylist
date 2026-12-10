"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { PhotoViewer } from "@/components/photos/photo-viewer";
import { cn } from "@/lib/utils";

export function ChatMarkdown({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  const [viewer, setViewer] = useState<{ src: string; alt: string } | null>(
    null,
  );

  return (
    <div
      className={cn(
        "chat-md text-sm leading-relaxed text-foreground",
        "[&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
        "[&_p]:my-2 [&_p]:whitespace-pre-wrap",
        "[&_strong]:font-semibold",
        "[&_em]:italic",
        "[&_ul]:my-2 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5",
        "[&_ol]:my-2 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:pl-5",
        "[&_li]:leading-relaxed",
        "[&_h1]:mb-2 [&_h1]:mt-3 [&_h1]:text-base [&_h1]:font-semibold",
        "[&_h2]:mb-2 [&_h2]:mt-3 [&_h2]:text-base [&_h2]:font-semibold",
        "[&_h3]:mb-1.5 [&_h3]:mt-3 [&_h3]:text-sm [&_h3]:font-semibold",
        "[&_h4]:mb-1 [&_h4]:mt-2 [&_h4]:text-sm [&_h4]:font-semibold",
        "[&_a]:underline [&_a]:underline-offset-2",
        "[&_code]:rounded [&_code]:bg-background/80 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.85em]",
        "[&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-background/80 [&_pre]:p-3",
        "[&_pre_code]:bg-transparent [&_pre_code]:p-0",
        "[&_hr]:my-3 [&_hr]:border-border",
        "[&_blockquote]:my-2 [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground",
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children: linkChildren }) => (
            <a href={href} target="_blank" rel="noreferrer noopener">
              {linkChildren}
            </a>
          ),
          img: ({ src, alt }) => {
            if (!src || typeof src !== "string") return null;
            const label = alt || "Chat image";
            return (
              <button
                type="button"
                onClick={() => setViewer({ src, alt: label })}
                className="my-2 block max-w-full overflow-hidden rounded-xl border border-border bg-background/60 p-1 text-left"
                aria-label={`View ${label}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={label}
                  className="max-h-72 w-auto max-w-full object-contain"
                  loading="lazy"
                />
              </button>
            );
          },
        }}
      >
        {children}
      </ReactMarkdown>
      {viewer ? (
        <PhotoViewer
          src={viewer.src}
          alt={viewer.alt}
          open
          onClose={() => setViewer(null)}
        />
      ) : null}
    </div>
  );
}
