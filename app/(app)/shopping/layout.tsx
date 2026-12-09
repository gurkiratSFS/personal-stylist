import { ShoppingSubnav } from "@/components/shopping/shopping-subnav";

export default function ShoppingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <ShoppingSubnav />
      {children}
    </div>
  );
}
