import { GroomingSubnav } from "@/components/grooming/grooming-subnav";

export default function GroomingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-6xl">
      <GroomingSubnav />
      {children}
    </div>
  );
}
