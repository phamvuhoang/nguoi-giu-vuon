"use client";
// R21 Ghé vườn
import { Send, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { CallButton } from "@/components/app/actions";
import { AreaField, Form, useForm } from "@/components/app/form";
import { Photos } from "@/components/app/photos";
import { Screen } from "@/components/app/screen";
import { Checklist, KV, Notice } from "@/components/app/ui";
import { OwnVisit } from "@/components/app/visit";
import { Button } from "@/components/ui/button";
import { vPhoto, vSubmit, vTick } from "@/lib/domain/actions";
import { CHECKS, VISIT_PRICE, shortDate, vnd } from "@/lib/domain/rules";
import type { Prop, Visit } from "@/lib/domain/types";
import { act, useApp } from "@/lib/store";

function Look({ v, p }: { v: Visit; p: Prop }) {
  const { today } = useApp();
  const f = useForm({ note: "" });
  const seen = v.check.filter(Boolean).length;

  if (v.done)
    return (
      <Screen title="Đã gửi báo cáo" slim>
        <Notice
          kind="ok"
          title={p.n}
          actions={
            <>
              <Button asChild><Link href={`/r/bao-cao/${v.id}`}>Xem báo cáo</Link></Button>
              <Button asChild variant="ghost"><Link href="/r/viec-lam">Về danh sách việc</Link></Button>
            </>
          }
        >
          Chủ vườn đã được báo. Công lượt này {vnd(VISIT_PRICE)}.
        </Notice>
      </Screen>
    );

  const tickAll = () => act((d, c) => v.check.forEach((on, i) => !on && vTick(d, c, v.id, i)));

  return (
    <Screen title={`Ghé ${p.n}`} sub={`${shortDate(v.date, today)} · ${v.time}`} crumbs={[["Việc", "/r/viec-lam"]]} slim>
      <KV items={[["Đường vào", p.road || "Gọi chủ vườn"], ["Dặn khi vào", p.notes || "Không có"]]} actions={<CallButton user={p.owner} label="Gọi chủ vườn" />} />
      <Checklist
        title={`Đã xem ${seen} trên ${CHECKS.length}`}
        items={CHECKS.map((label, i) => ({ label, on: v.check[i], onToggle: () => act((d, c) => vTick(d, c, v.id, i)) }))}
        actions={seen < CHECKS.length && <Button variant="ghost" onClick={tickAll}>Tích hết</Button>}
      />
      <Photos title="Ảnh" photos={v.photos.map((src, i) => ({ src, title: `Ảnh ${i + 1}` }))} onAdd={(src) => act((d, c) => vPhoto(d, c, v.id, src), "Đã thêm ảnh.")} />
      <Notice kind="info" title="Thấy gì lạ thì đứng xa mà chụp" actions={<Button asChild variant="destructive"><Link href={`/r/bao-su-co/${v.id}`}><TriangleAlert aria-hidden />Báo sự cố</Link></Button>}>
        Có người lạ hoặc cửa bị phá: rời đi trước, rồi báo.
      </Notice>
      <Form onSubmit={() => act((d, c) => vSubmit(d, c, v.id, f.v.note), "Đã gửi cho chủ vườn.")} actions={<Button type="submit"><Send aria-hidden />Gửi báo cáo</Button>}>
        <AreaField label="Nhắn chủ vườn" placeholder="Cây, nước, hàng rào thế nào" value={f.v.note} onChange={(x) => f.set("note", x)} />
      </Form>
    </Screen>
  );
}

export default function Page() {
  return <OwnVisit why="Chỉ người được giao mới thấy đường vào vườn.">{(v, p) => <Look key={v.id} v={v} p={p} />}</OwnVisit>;
}
