"use client";
// CHỈ CÓ TRONG BẢN THỬ: đổi tài khoản, sang ngày, đặt lại. Xoá khi nối Supabase.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { fullDate, userOf } from "@/lib/domain/rules";
import { appOf, login, nextDay, resetDemo, toast, useApp, useStore } from "@/lib/store";

export const DEMO_CODE = "246810";

export function DemoAccounts({ onPick }: { onPick?: () => void }) {
  const { db, me } = useApp();
  const router = useRouter();
  const snap = useStore()!;
  const about = (id: string) => {
    const u = userOf(db, id);
    if (u.staff) return "Điều phối viên";
    if (u.assist) return "Được đăng ký hộ";
    if (db.teams.some((t) => t.lead === id)) return "Trưởng nhóm";
    if (u.ver !== "approved") return "Chưa xác minh";
    return u.caps.includes("work") ? "Người làm" : "Chủ vườn, chủ rẫy";
  };
  return (
    <ul className="grid gap-2">
      {db.users.map((u) => (
        <li key={u.id}>
          <Button
            variant={u.id === me ? "secondary" : "outline"}
            className="w-full justify-between"
            onClick={() => {
              login(u.id);
              onPick?.();
              router.push(appOf({ ...snap, me: u.id }).home);
            }}
          >
            <span className="truncate">{u.n}</span>
            <small className="shrink-0 font-normal text-muted-foreground">{about(u.id)} · {u.phone}</small>
          </Button>
        </li>
      ))}
    </ul>
  );
}

export function DemoBar() {
  const { today } = useApp();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-11 shrink-0 items-center gap-3 bg-[#1b2721] px-3 text-sm text-[#e9efe8]">
      <span className="min-w-0 flex-1 truncate">Bản thử · dữ liệu chỉ nằm trên máy này</span>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <button type="button" className="min-h-11 shrink-0 font-semibold text-sun">Công cụ thử</button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader className="pr-10 text-left">
            <DialogTitle>Công cụ thử</DialogTitle>
            <DialogDescription>Ngày đang chạy: {fullDate(today)}. Mở hai tab để đóng hai vai cùng lúc.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => { nextDay(); toast("Đã sang ngày kế."); }}>Qua ngày mai</Button>
            <Button variant="destructive" onClick={() => { resetDemo(); setOpen(false); router.push("/r"); }}>Đặt lại dữ liệu thử</Button>
          </div>
          <p className="font-semibold">Vào bằng tài khoản</p>
          <DemoAccounts onPick={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
