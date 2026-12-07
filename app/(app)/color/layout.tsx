import { ColorSubnav } from "@/components/color/color-subnav";

export default function ColorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-6xl">
      <ColorSubnav />
      {children}
    </div>
  );
}
