"use client";
import { Phone } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { lastName, userOf } from "@/lib/domain/rules";
import { useApp } from "@/lib/store";

/**
 * Mở thẳng trình gọi của điện thoại. Chỉ đặt nút này ở nơi người xem có quyền biết số:
 * hai bên đã chốt việc, điều phối viên, hoặc gọi điều phối viên.
 */
export function CallButton({ user, label }: { user: string; label?: string | true }) {
  const { db } = useApp();
  const u = userOf(db, user);
  return (
    <Button asChild variant="outline" size={label ? "default" : "sm"}>
      <a href={`tel:${u.phone}`} aria-label={`Gọi ${u.n}`}>
        <Phone aria-hidden />
        {label === true ? `Gọi ${lastName(u.n)}` : (label ?? "Gọi")}
      </a>
    </Button>
  );
}

/** Hộp thoại nhỏ: nút mở, nội dung, và một việc chính. `onConfirm` trả false thì giữ hộp mở. */
export function Confirm({ trigger, title, body, confirm, danger, onConfirm, children }: { trigger: React.ReactNode; title: string; body?: string; confirm: string; danger?: boolean; onConfirm: () => unknown; children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader className="pr-10 text-left">
          <DialogTitle className="text-xl leading-snug">{title}</DialogTitle>
          {body ? <DialogDescription className="text-base text-foreground">{body}</DialogDescription> : <DialogDescription className="sr-only">{title}</DialogDescription>}
        </DialogHeader>
        {children}
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Để sau</Button>
          <Button variant={danger ? "destructive" : "default"} onClick={() => onConfirm() !== false && setOpen(false)}>{confirm}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
