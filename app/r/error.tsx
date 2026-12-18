"use client";
import { Notice } from "@/components/app/ui";
import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-[760px] p-4">
      <Notice kind="bad" title="Không tải được dữ liệu" actions={<Button onClick={reset}>Thử lại</Button>}>
        Máy chủ chưa phản hồi. Những gì bạn nhập vẫn còn trên máy.
      </Notice>
    </div>
  );
}
