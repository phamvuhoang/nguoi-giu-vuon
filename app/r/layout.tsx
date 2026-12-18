import { Suspense } from "react";
import { Shell } from "@/components/app/shell";
import { Skeleton } from "@/components/app/ui";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[760px] p-4"><Skeleton /></div>}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
