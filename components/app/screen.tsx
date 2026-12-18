"use client";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "cn";
import { useApp } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Empty } from "./ui";

type Props = {
  title?: string; sub?: React.ReactNode; chips?: React.ReactNode; actions?: React.ReactNode;
  crumbs?: [string, string][]; slim?: boolean; side?: React.ReactNode; children?: React.ReactNode;
};
export function Screen({ title, sub, chips, actions, crumbs, slim, side, children }: Props) {
  const router = useRouter();
  return (
    <div className={cn("mx-auto flex w-full flex-col gap-4 px-4 pt-3 pb-9 @min-[640px]/app:gap-5 @min-[640px]/app:px-6 @min-[640px]/app:pt-[18px] @min-[1020px]/app:px-8 @min-[1020px]/app:pt-6 @min-[1020px]/app:pb-18", slim ? "max-w-[760px]" : "max-w-[1160px]")}>
      {title && (
        <header className="flex flex-col gap-2">
          {crumbs && (
            <nav aria-label="Đường dẫn" className="flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
              <button type="button" onClick={() => router.back()} className="inline-flex min-h-11 items-center gap-1 font-medium text-primary hover:underline">
                <ChevronLeft aria-hidden className="size-4" />
                Quay lại
              </button>
              {crumbs.map(([l, href]) => (
                <span key={href} className="contents">
                  <span aria-hidden>/</span>
                  <Link href={href} className="inline-flex min-h-11 min-w-11 max-w-[62vw] items-center truncate font-medium text-primary hover:underline">{l}</Link>
                </span>
              ))}
            </nav>
          )}
          <div className="flex flex-wrap items-start gap-x-5 gap-y-3">
            <div className="min-w-0 flex-[1_1_340px]">
              <h1 className="text-2xl leading-tight font-bold tracking-tight text-balance @min-[640px]/app:text-[28px]">{title}</h1>
              {sub && <p className="mt-1 max-w-[68ch] text-muted-foreground">{sub}</p>}
              {chips && <div className="mt-2.5 flex flex-wrap gap-1.5">{chips}</div>}
            </div>
            {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
          </div>
        </header>
      )}
      <div className={cn("grid items-start gap-4 @min-[640px]/app:gap-5", side && "@min-[1020px]/app:grid-cols-[minmax(0,1fr)_348px]")}>
        <div className="flex min-w-0 flex-col gap-4 @min-[640px]/app:gap-5">{children}</div>
        {side && <div className="flex min-w-0 flex-col gap-4 @min-[640px]/app:gap-5">{side}</div>}
      </div>
    </div>
  );
}

export function Denied({ why }: { why?: string }) {
  const { user, home } = useApp();
  return (
    <Screen title={user ? "Bạn chưa có quyền xem mục này" : "Đăng nhập để tiếp tục"} slim>
      <Empty
        title={user ? "Không có quyền truy cập" : "Mục này cần tài khoản"}
        actions={
          <Button asChild>
            <Link href={user ? home : "/r/dang-nhap"}>{user ? "Về trang chủ của tôi" : "Đăng nhập"}</Link>
          </Button>
        }
      >
        {why ?? (user ? "Thông tin nhạy cảm chỉ hiện với người được giao việc này." : "Đăng nhập bằng số điện thoại để xem.")}
      </Empty>
    </Screen>
  );
}

export function Missing({ title, children }: { title: string; children?: React.ReactNode }) {
  const { home } = useApp();
  return (
    <Screen slim>
      <Empty title={title} actions={<Button asChild><Link href={home}>Về trang chủ</Link></Button>}>{children}</Empty>
    </Screen>
  );
}
