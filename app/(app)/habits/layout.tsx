import { HabitsSubnav } from "@/components/habits/habits-subnav";

export default function HabitsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <HabitsSubnav />
      {children}
    </div>
  );
}
