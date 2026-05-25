import { Sidebar, BottomTabBar } from "@/components/Navigation";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar role="customer" />
      <div className="flex-1 pb-16 md:pb-0">
        {children}
      </div>
      <BottomTabBar role="customer" />
    </div>
  );
}
