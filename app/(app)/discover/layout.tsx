import { DiscoverShell } from "@/components/discover/discover-shell";

export default function DiscoverLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DiscoverShell>{children}</DiscoverShell>;
}
