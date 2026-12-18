"use client";
// R13 Sự cố ở vườn
import { Users } from "lucide-react";
import { useParams } from "next/navigation";
import { CallButton } from "@/components/app/actions";
import { Form, TextField, useForm } from "@/components/app/form";
import { Photos } from "@/components/app/photos";
import { Denied, Missing, Screen } from "@/components/app/screen";
import { Actions, Box, Chip, Notice, Timeline } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { incAct, mFix } from "@/lib/domain/actions";
import { SEVERITY, nameOf, shortDate } from "@/lib/domain/rules";
import { act, useApp } from "@/lib/store";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const { db, me, coord, today } = useApp();
  const f = useForm({ how: "" });
  const i = db.incidents.find((i) => i.id === id);
  if (!i) return <Missing title="Không có sự cố này" />;
  const p = db.props.find((p) => p.id === i.prop)!;
  const own = p.owner === me;
  if (!own && !coord && i.by !== me) return <Denied why="Chỉ chủ vườn, người báo và điều phối viên xem được." />;
  const open = i.st === "open";

  const fix = () => {
    if (f.require("how")) act((d, c) => mFix(d, c, i.id, f.v.how), "Đã báo chủ vườn.");
  };

  return (
    <Screen
      title={i.t}
      sub={`${p.n} · ${nameOf(db, i.by)} báo ${shortDate(i.at.slice(0, 10), today)}`}
      chips={
        <>
          <Chip tone={SEVERITY[i.sev][1]} dot>{SEVERITY[i.sev][0]}</Chip>
          <Chip tone={open ? (i.asked ? "in" : "wa") : "ok"} dot>{open ? (i.asked ? "Điều phối viên đang lo" : "Chưa xử lý") : "Đã xử lý"}</Chip>
        </>
      }
      side={<Timeline title="Diễn biến" items={i.log.map((l) => ({ t: l.t, s: l.s, tone: l.c }))} />}
    >
      {own && open && !i.asked && (
        <Box title="Bạn muốn làm gì?" tone="em">
          <p>Nếu thấy có người lạ, gọi công an xã. Đừng nhờ người trông vườn ra xem một mình.</p>
          <Actions>
            <Button onClick={() => act((d, c) => incAct(d, c, i.id, "coord"), "Đã chuyển. Điều phối viên sẽ gọi bạn.")}>
              <Users aria-hidden />
              Nhờ điều phối viên lo
            </Button>
            <CallButton user={i.by} label />
            <Button variant="ghost" onClick={() => act((d, c) => incAct(d, c, i.id, "close"), "Đã đóng.")}>Đã ổn, đóng lại</Button>
          </Actions>
        </Box>
      )}
      {own && open && i.asked && <Notice title="Điều phối viên đang tìm thợ">Bạn sẽ được gọi trước khi phải trả tiền.</Notice>}
      {coord && open && (
        <Form
          title="Gọi hai bên, tìm thợ, rồi ghi lại"
          tone="em"
          onSubmit={fix}
          actions={
            <>
              <Button type="submit">Đã xử lý xong</Button>
              <CallButton user={p.owner} label="Gọi chủ vườn" />
              <CallButton user={i.by} label="Gọi người báo" />
            </>
          }
        >
          <TextField label="Đã xử lý thế nào" placeholder="Ví dụ: thợ hàn lại chân cổng, 300.000 đ" value={f.v.how} error={f.err.how} onChange={(v) => f.set("how", v)} />
        </Form>
      )}
      {i.photos.length > 0 && <Photos title="Ảnh" photos={i.photos.map((src) => ({ src, title: "Lúc báo", sub: i.at.slice(11) }))} />}
      <Box title="Mô tả">
        <p>{i.d}</p>
      </Box>
    </Screen>
  );
}
