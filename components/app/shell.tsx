"use client";
import { Bell, BriefcaseBusiness, CalendarDays, CircleAlert, CircleCheck, CirclePlus, House, Phone, ShieldCheck, User, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { queue } from "@/lib/domain/queue";
import { AppContext, appOf, setMode, useStore, type App, type Mode } from "@/lib/store";
import { Logo } from "./art";
import { DemoBar } from "./demo-tools";
import { Denied } from "./screen";
import { Avatar, Skeleton } from "./ui";

type Item = { label: string; short?: string; icon: LucideIcon; href: string; also?: string[]; n?: number };

function navOf(app: App): Item[] {
  if (!app.user) return [];
  const unread = app.db.notifs.filter((n) => n.to === app.me && n.un).length;
  const account: Item = { label: "Tài khoản", icon: User, href: "/r/tai-khoan", also: ["xac-minh"] };
  const help: Item = { label: "Giúp đỡ", icon: Phone, href: "/r/giup-do" };
  if (app.coord)
    return [
      { label: "Hôm nay", icon: House, href: "/r/dieu-phoi", also: ["ghep", "su-co", "bao-cao"], n: queue(app.db, app.today).length },
      { label: "Danh bạ", icon: Users, href: "/r/danh-ba" },
      { label: "Đăng ký hộ", icon: CirclePlus, href: "/r/dang-ky-ho" },
      { label: "Duyệt hồ sơ", short: "Duyệt", icon: ShieldCheck, href: "/r/duyet" },
      account,
    ];
  if (app.mode === "earn")
    return [
      { label: "Việc", icon: BriefcaseBusiness, href: "/r/viec-lam", also: ["viec-moi", "cong", "tham", "bao-su-co", "bao-cao", "su-co"] },
      { label: "Ngày rảnh", icon: CalendarDays, href: "/r/nghe" },
      help,
      account,
    ];
  return [
    { label: "Trang chủ", icon: House, href: "/r/nha", also: ["vuon", "dot-hai", "tim-nguoi-hai", "bao-cao", "su-co"] },
    { label: "Thông báo", icon: Bell, href: "/r/thong-bao", n: unread },
    help,
    account,
  ];
}

// quyền theo vai ở mức đường dẫn; quyền theo từng vườn, đợt hái kiểm trong màn hình
const PUBLIC = ["", "dang-nhap", "bat-dau", "giup-do"];
const COORD = ["dieu-phoi", "ghep", "dang-ky-ho", "duyet", "danh-ba"];
const SHARED = ["thong-bao", "tai-khoan", "bao-cao", "su-co", "giup-do", "", "dang-nhap", "bat-dau"];

export function Shell({ children }: { children: React.ReactNode }) {
  const snap = useStore();
  const path = usePathname();
  const router = useRouter();
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    main.current?.scrollTo(0, 0);
  }, [path]);

  if (!snap)
    return (
      <div className="mx-auto max-w-[760px] p-4">
        <Skeleton />
      </div>
    );

  const app = appOf(snap);
  const segment = path.split("/")[2] ?? "";
  const allowed = app.user ? SHARED.includes(segment) || COORD.includes(segment) === app.coord : PUBLIC.includes(segment);
  const nav = navOf(app);
  const unread = app.db.notifs.filter((n) => n.to === app.me && n.un).length;
  const isOn = (x: Item) => path === x.href || path.startsWith(x.href + "/") || !!x.also?.includes(segment);
  const current = nav.find(isOn);
  const switcher = app.user && !app.coord;

  const pick = (m: Mode) => {
    setMode(m);
    router.push(m === "earn" ? "/r/viec-lam" : "/r/nha");
  };

  return (
    <AppContext.Provider value={app}>
      <div className="@container/app flex h-dvh flex-col overflow-hidden">
        <DemoBar />
        <header className="flex min-h-[58px] shrink-0 items-center gap-1.5 border-b bg-card px-3 py-1.5 @min-[640px]/app:min-h-16 @min-[640px]/app:gap-3 @min-[640px]/app:px-6">
          <Link href={app.home} aria-label="Người Giữ Vườn, về trang chủ" className="flex min-h-11 min-w-11 items-center gap-2.5">
            <Logo />
            <span className={cn("text-[15.5px] leading-tight font-bold text-primary @min-[640px]/app:text-[17px]", switcher && "hidden @min-[640px]/app:inline")}>
              Người
              <br />
              Giữ Vườn
            </span>
          </Link>
          <span className="flex-1" />
          {switcher && (
            <div role="group" aria-label="Chế độ sử dụng" className="flex rounded-xl border bg-background p-0.5">
              {([["hire", "Thuê"], ["earn", "Kiếm việc"]] as const).map(([m, l]) => (
                <button key={m} type="button" aria-pressed={app.mode === m} onClick={() => pick(m)} className={cn("min-h-11 rounded-[9px] px-2.5 text-[14.5px] font-medium whitespace-nowrap text-muted-foreground @min-[640px]/app:px-3.5 @min-[640px]/app:text-[15px]", app.mode === m && "bg-primary text-white")}>
                  {l}
                </button>
              ))}
            </div>
          )}
          {app.user ? (
            <>
              <Link href="/r/thong-bao" aria-label={unread ? `Thông báo, ${unread} tin mới` : "Thông báo"} className="relative flex size-11 items-center justify-center rounded-xl hover:bg-background">
                <Bell aria-hidden className="size-6" />
                {unread > 0 && <span className="absolute top-0.5 right-0.5 min-w-[19px] rounded-[10px] bg-destructive px-1 text-center text-xs leading-[19px] font-semibold text-white">{unread}</span>}
              </Link>
              <Link href="/r/tai-khoan" aria-label="Tài khoản" className="flex size-11 items-center justify-center">
                <Avatar name={app.user.n} />
              </Link>
            </>
          ) : (
            <Button asChild size="sm">
              <Link href="/r/dang-nhap">Đăng nhập</Link>
            </Button>
          )}
        </header>
        <div className="flex min-h-0 flex-1">
          {nav.length > 0 && (
            <nav aria-label="Điều hướng chính" className="hidden w-[244px] shrink-0 overflow-auto border-r bg-card px-3 py-4 @min-[1020px]/app:block">
              <h2 className="px-3 pb-1.5 text-[13px] font-semibold text-muted-foreground">{app.coord ? "Điều phối viên" : app.mode === "earn" ? "Người làm" : "Chủ vườn"}</h2>
              {nav.map((x) => (
                <Link key={x.href} href={x.href} aria-current={x === current ? "page" : undefined} className={cn("flex min-h-11 items-center gap-3 rounded-[11px] px-3 py-2 text-[15px] font-medium text-[#3c4d43] hover:bg-background", x === current && "bg-secondary font-semibold text-primary-hover")}>
                  <x.icon aria-hidden className="size-5" />
                  {x.label}
                  {!!x.n && <b className="ml-auto rounded-lg bg-sun px-[7px] text-[13px] font-semibold text-foreground">{x.n}</b>}
                </Link>
              ))}
            </nav>
          )}
          <main ref={main} className="min-w-0 flex-1 overflow-auto">
            {allowed ? children : <Denied />}
          </main>
        </div>
        <div className="relative">
          {snap.toast && (
            <div key={snap.toast.k} role="status" className="absolute bottom-3 left-1/2 z-60 flex w-max max-w-[min(92%,560px)] -translate-x-1/2 items-center gap-2.5 rounded-[14px] bg-[#1b2721] px-[18px] py-3 text-[15.5px] text-white">
              {snap.toast.bad ? <CircleAlert aria-hidden className="size-5 shrink-0 text-[#f2b8a9]" /> : <CircleCheck aria-hidden className="size-5 shrink-0 text-[#9ccb95]" />}
              {snap.toast.t}
            </div>
          )}
        </div>
        {nav.length > 0 && (
          <nav aria-label="Điều hướng nhanh" className="flex shrink-0 border-t bg-card px-1 pt-1 pb-[max(4px,env(safe-area-inset-bottom))] @min-[1020px]/app:hidden">
            {nav.map((x) => (
              <Link key={x.href} href={x.href} aria-current={x === current ? "page" : undefined} className={cn("relative flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-[3px] rounded-xl text-[12.5px] font-medium text-muted-foreground", x === current && "font-semibold text-primary")}>
                <span className={cn("flex h-7 w-[52px] items-center justify-center rounded-xl", x === current && "bg-secondary")}>
                  <x.icon aria-hidden className="size-6" />
                </span>
                <span className="whitespace-nowrap">{x.short ?? x.label}</span>
                {!!x.n && <span className="absolute top-1 left-[calc(50%+8px)] min-w-[18px] rounded-[9px] bg-destructive px-1 text-center text-[11.5px] leading-[18px] text-white">{x.n}</span>}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </AppContext.Provider>
  );
}
