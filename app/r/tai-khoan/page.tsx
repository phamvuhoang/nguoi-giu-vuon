"use client";
// R05 Tài khoản
import { CalendarDays, Lock, Phone, RefreshCw, ShieldCheck, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Screen } from "@/components/app/screen";
import { Chip, List, Row } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { mHelp } from "@/lib/domain/actions";
import { AREAS, VER, maskPhone } from "@/lib/domain/rules";
import { act, logout, setMode, useApp } from "@/lib/store";

export default function Page() {
  const { user, mode, coord } = useApp();
  const router = useRouter();
  const [erase, setErase] = useState(false);
  const u = user!;
  const earn = mode === "earn";

  const askErase = () => {
    act((db, c) => mHelp(db, c, { k: "Xin xoá dữ liệu", t: "Gọi lại để xác nhận" }), "Đã gửi. Điều phối viên sẽ gọi lại.");
    setErase(false);
  };

  return (
    <Screen
      title={u.n}
      sub={`${AREAS[u.area]} · ${maskPhone(u.phone)}`}
      chips={coord ? <Chip tone="ok">Điều phối viên</Chip> : <Chip tone={VER[u.ver][1]} dot>{VER[u.ver][0]}</Chip>}
      slim
    >
      {!coord && (
        <List>
          <Row title="Xác minh danh tính" sub={u.ver === "approved" ? "Đã xong" : "Cần có để nhận việc"} icon={ShieldCheck} href="/r/xac-minh" />
          {earn && <Row title="Việc làm được và ngày rảnh" icon={CalendarDays} href="/r/nghe" />}
          <Row
            title={earn ? "Chuyển sang tìm người làm" : "Chuyển sang nhận việc"}
            sub="Một tài khoản dùng cho cả hai"
            icon={RefreshCw}
            onClick={() => {
              setMode(earn ? "hire" : "earn");
              router.push(earn ? "/r/nha" : "/r/viec-lam");
            }}
          />
        </List>
      )}
      <List>
        <Row title="Cần giúp đỡ" sub="Gọi điều phối viên, số khẩn cấp" icon={Phone} href="/r/giup-do" />
        {!coord && <Row title="Xin xoá dữ liệu của tôi" sub="Điều phối viên gọi lại để xác nhận" icon={X} onClick={() => setErase(true)} />}
        <Row
          title="Đăng xuất"
          icon={Lock}
          onClick={() => {
            logout();
            router.push("/r");
          }}
        />
      </List>
      <Dialog open={erase} onOpenChange={setErase}>
        <DialogContent>
          <DialogHeader className="pr-10 text-left">
            <DialogTitle className="text-xl">Xin xoá dữ liệu?</DialogTitle>
            <DialogDescription className="text-base text-foreground">Hồ sơ, ảnh và lịch sử sẽ bị xoá sau khi điều phối viên gọi xác nhận. Việc đang làm cần xong trước.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setErase(false)}>Để sau</Button>
            <Button variant="destructive" onClick={askErase}>Gửi yêu cầu</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Screen>
  );
}
