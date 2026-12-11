import { cn } from "@/lib/utils";

function Pulse({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-mist", className)} />;
}

export function HomeSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-10 py-2">
      <div className="space-y-3">
        <Pulse className="h-3 w-16" />
        <Pulse className="h-12 w-72 max-w-full" />
        <Pulse className="h-5 w-full max-w-xl" />
      </div>
      <Pulse className="h-40 rounded-[1.4rem]" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Pulse key={i} className="h-28 rounded-[1.2rem]" />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Pulse key={i} className="aspect-[4/5] rounded-[1.2rem]" />
        ))}
      </div>
    </div>
  );
}

export function GroomingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Pulse className="h-3 w-28" />
        <Pulse className="h-10 w-80 max-w-full" />
        <Pulse className="h-5 w-full max-w-xl" />
      </div>
      <div className="flex flex-wrap gap-3">
        <Pulse className="h-11 w-44" />
        <Pulse className="h-11 w-36" />
      </div>
      <div className="grid gap-4 sm:grid-cols-[0.7fr_1.3fr]">
        <Pulse className="aspect-[3/4] rounded-[1.3rem]" />
        <div className="space-y-4">
          <Pulse className="h-24 rounded-[1.2rem]" />
          <Pulse className="h-24 rounded-[1.2rem]" />
          <Pulse className="h-24 rounded-[1.2rem]" />
        </div>
      </div>
    </div>
  );
}

export function ColorSkeleton() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <Pulse className="aspect-[3/4] w-full max-w-[14rem] shrink-0 rounded-[1.3rem]" />
        <div className="flex-1 space-y-3">
          <Pulse className="h-3 w-24" />
          <Pulse className="h-10 w-64 max-w-full" />
          <Pulse className="h-5 w-full max-w-lg" />
          <Pulse className="h-5 w-48" />
        </div>
      </div>
      <div className="flex flex-wrap gap-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <Pulse key={i} className="size-12 rounded-full" />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Pulse key={i} className="h-28 rounded-[1.2rem]" />
        ))}
      </div>
    </div>
  );
}

export function WardrobeSkeleton() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <Pulse className="h-9 w-48" />
          <Pulse className="h-5 w-72 max-w-full" />
        </div>
        <Pulse className="h-11 w-36" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Pulse key={i} className="aspect-[3/4] rounded-[1.1rem]" />
        ))}
      </div>
    </div>
  );
}

export function AnalyzeSkeleton() {
  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <Pulse className="h-3 w-28" />
        <Pulse className="h-12 w-full max-w-xl" />
        <Pulse className="h-5 w-full max-w-lg" />
        <Pulse className="h-11 w-48" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Pulse key={i} className="h-28 rounded-[1.2rem]" />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Pulse className="aspect-[3/4] rounded-[1.3rem]" />
            <Pulse className="h-5 w-3/4 max-w-full" />
            <Pulse className="h-4 w-1/2 max-w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DiscoverSkeleton() {
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Pulse className="h-3 w-20" />
        <Pulse className="h-10 w-40" />
        <Pulse className="h-5 w-full max-w-xl" />
      </div>
      <Pulse className="h-11 w-full max-w-md rounded-xl" />
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Pulse key={i} className="h-9 w-24 rounded-lg" />
        ))}
      </div>
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        <Pulse className="mb-4 aspect-video break-inside-avoid rounded-[1.2rem]" />
        <Pulse className="mb-4 aspect-[3/4] break-inside-avoid rounded-[1.2rem]" />
        <Pulse className="mb-4 aspect-video break-inside-avoid rounded-[1.2rem]" />
        <Pulse className="mb-4 aspect-[4/5] break-inside-avoid rounded-[1.2rem]" />
        <Pulse className="mb-4 aspect-[3/4] break-inside-avoid rounded-[1.2rem]" />
        <Pulse className="mb-4 aspect-video break-inside-avoid rounded-[1.2rem]" />
      </div>
    </div>
  );
}

export function AssistantSkeleton() {
  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden bg-background">
      <div className="flex h-12 shrink-0 items-center gap-3 border-b border-border px-3 md:px-4">
        <Pulse className="size-8 rounded-md" />
        <Pulse className="h-4 w-40 max-w-[40%]" />
      </div>
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-end gap-4 px-4 py-6">
        <Pulse className="ml-auto h-16 w-[72%] max-w-md rounded-2xl" />
        <Pulse className="h-20 w-[78%] max-w-lg rounded-2xl" />
        <Pulse className="ml-auto h-12 w-[55%] max-w-sm rounded-2xl" />
      </div>
      <div className="shrink-0 border-t border-border px-3 py-3 md:px-4">
        <div className="mx-auto w-full max-w-3xl">
          <Pulse className="h-12 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="space-y-3">
        <Pulse className="h-10 w-40" />
        <Pulse className="h-5 w-64 max-w-full" />
      </div>
      <div className="flex gap-2 overflow-hidden border-b border-border pb-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Pulse key={i} className="h-9 w-24 shrink-0" />
        ))}
      </div>
      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Pulse key={i} className="h-12 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export function HabitsSkeleton() {
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Pulse className="h-10 w-48" />
        <Pulse className="h-5 w-72 max-w-full" />
      </div>
      <Pulse className="h-36 rounded-[1.4rem]" />
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Pulse key={i} className="h-16 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export function ShoppingSkeleton() {
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Pulse className="h-10 w-40" />
        <Pulse className="h-5 w-full max-w-xl" />
      </div>
      <Pulse className="h-11 w-full max-w-md rounded-xl" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Pulse className="aspect-[3/4] rounded-[1.2rem]" />
            <Pulse className="h-5 w-3/4 max-w-full" />
            <Pulse className="h-4 w-1/3 max-w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ReportSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)]">
        <div className="aspect-[3/4] max-h-[32rem] rounded-[1.5rem] bg-mist" />
        <div className="space-y-4">
          <div className="h-8 w-40 rounded bg-mist" />
          <div className="h-12 w-64 rounded bg-mist" />
          <div className="h-24 rounded-[1.2rem] bg-mist" />
          <div className="h-24 rounded-[1.2rem] bg-mist" />
        </div>
      </div>
      <div className="h-40 rounded-[1.5rem] bg-mist" />
    </div>
  );
}
