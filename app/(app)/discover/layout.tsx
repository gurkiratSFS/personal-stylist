import { DiscoverSubnav } from "@/components/discover/discover-subnav";

export default function DiscoverLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <DiscoverSubnav />
      {children}
    </div>
  );
}
