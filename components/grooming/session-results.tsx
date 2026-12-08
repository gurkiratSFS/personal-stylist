import Image from "next/image";
import Link from "next/link";

import { PreviewGenerateButton } from "@/components/grooming/preview-generate-button";
import { buttonVariants } from "@/components/ui/button";
import {
  GROOMING_SUGGESTION_KINDS,
  PREVIEW_SIMULATION_LABEL,
  labelFor,
} from "@/lib/grooming/options";
import { cn } from "@/lib/utils";

type SessionDetail = NonNullable<
  Awaited<
    ReturnType<typeof import("@/lib/grooming/service").getGroomingSessionDetail>
  >
>;

export function GroomingSessionResults({ detail }: { detail: SessionDetail }) {
  const barber = detail.session.barber_card as {
    ask_for?: string[];
    clipper_notes?: string;
    maintenance?: string;
  };

  return (
    <div className="space-y-10">
      <div className="space-y-3">
        <p className="text-xs tracking-[0.18em] text-accent uppercase">
          Past plan
        </p>
        <h1 className="font-display text-4xl tracking-tight">
          Your grooming plan
        </h1>
        <p className="max-w-2xl text-muted-foreground">{detail.session.summary}</p>
        {detail.session.status === "partial" ? (
          <p className="text-sm text-muted-foreground">
            Suggestions are ready. Hero preview may be missing — generate
            simulations below when image generation is available.
          </p>
        ) : null}
      </div>

      <section className="rounded-[1.4rem] border border-border bg-card p-6">
        <h2 className="font-display text-2xl">Barber-ready card</h2>
        <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">
          {(barber.ask_for ?? []).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        {barber.clipper_notes ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Clipper notes: {barber.clipper_notes}
          </p>
        ) : null}
        {barber.maintenance ? (
          <p className="mt-2 text-sm text-muted-foreground">
            Maintenance: {barber.maintenance}
          </p>
        ) : null}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl">Suggestions</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {detail.suggestions.map((suggestion) => {
            const preview = detail.previews.find(
              (p) => p.suggestion_id === suggestion.id,
            );
            return (
              <article
                key={suggestion.id}
                className="overflow-hidden rounded-[1.2rem] border border-border bg-card"
              >
                <div className="grid gap-0 sm:grid-cols-[7.5rem_1fr]">
                  <div className="relative aspect-square bg-mist sm:aspect-auto sm:min-h-[7.5rem]">
                    {preview?.signedUrl ? (
                      <Image
                        src={preview.signedUrl}
                        alt={`${suggestion.title} simulation`}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : detail.session.sourceSignedUrl ? (
                      <Image
                        src={detail.session.sourceSignedUrl}
                        alt="Source photo"
                        fill
                        unoptimized
                        className="object-cover opacity-80"
                      />
                    ) : null}
                  </div>
                  <div className="space-y-2 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-lg leading-tight">
                        {suggestion.title}
                      </h3>
                      <span className="text-[10px] tracking-wide text-muted-foreground uppercase">
                        {labelFor(GROOMING_SUGGESTION_KINDS, suggestion.kind)}
                        {suggestion.is_hero_candidate ? " · Hero" : ""}
                      </span>
                    </div>
                    <p className="line-clamp-3 text-sm text-muted-foreground">
                      {suggestion.rationale}
                    </p>
                    {preview ? (
                      <p className="text-xs text-muted-foreground">
                        {PREVIEW_SIMULATION_LABEL}
                      </p>
                    ) : (
                      <PreviewGenerateButton suggestionId={suggestion.id} />
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/grooming/routines"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Open routines
        </Link>
        <Link
          href="/grooming?new=1"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          New analysis
        </Link>
      </div>
    </div>
  );
}
