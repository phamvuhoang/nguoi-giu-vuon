import { Skeleton } from "@/components/app/ui";

export default function Loading() {
  return (
    <div className="mx-auto max-w-[760px] p-4">
      <Skeleton />
    </div>
  );
}
