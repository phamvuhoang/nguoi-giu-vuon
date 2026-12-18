"use client";
// R24 Bàn điều phối
import { CirclePlus, Phone, ShieldCheck, Sprout, TreePine, TriangleAlert, User, Wallet, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CallButton, Confirm } from "@/components/app/actions";
import { TextField, useForm } from "@/components/app/form";
import { when } from "@/components/app/job";
import { Screen } from "@/components/app/screen";
import { Chip, Empty, List, Row } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { mCalled, mHelpEnd } from "@/lib/domain/actions";
import { queue, type Task } from "@/lib/domain/queue";
import { filled, maskPhone, nameOf, userOf } from "@/lib/domain/rules";
import { act, useApp } from "@/lib/store";

const ICON: Record<Task["kind"], LucideIcon> = { incident: TriangleAlert, help: Phone, notify: Phone, money: Wallet, job: Sprout, care: TreePine, verify: ShieldCheck };

/** Ghi một dòng kết quả rồi đóng yêu cầu giúp. */
function Answer({ id }: { id: string }) {
  const { db } = useApp();
  const f = useForm({ how: "" });
  const h = db.mhelp.find((h) => h.id === id)!;
  const u = userOf(db, h.by);
  return (
    <Confirm
      trigger={<Button size="sm">Gọi lại</Button>}
      title={h.k}
      body={`${u.n} · ${maskPhone(u.phone)}. ${h.t}`}
      confirm="Đã xong"
      onConfirm={() => f.require("how") && !!act((d, c) => mHelpEnd(d, c, id, f.v.how), "Đã ghi và báo lại.")}
    >
      <CallButton user={h.by} label />
      <TextField label="Đã giải quyết thế nào" placeholder="Ví dụ: đã gọi hai bên, chủ rẫy ghi thêm một công" value={f.v.how} error={f.err.how} onChange={(v) => f.set("how", v)} />
    </Confirm>
  );
}

export default function Page() {
  const { db, today } = useApp();
  const [all, setAll] = useState(false);
  const tasks = queue(db, today);
  const jobs = db.jobs.filter((j) => ["published", "matching", "confirmed", "in_progress"].includes(j.st)).sort((a, b) => a.date.localeCompare(b.date));
  const visits = db.visits.filter((v) => !v.done && v.date <= today);
  // ponytail: cắt 30 việc đầu, đủ cho một điều phối viên; phân trang khi nhiều hơn
  const shown = all ? tasks : tasks.slice(0, 30);

  return (
    <Screen
      title={tasks.length ? `${tasks.length} việc cần làm hôm nay` : "Hôm nay đã xong hết"}
      sub="Tân Hà và Phúc Thọ. Việc gấp xếp trên cùng."
      actions={
        <>
          <Button asChild><Link href="/r/dang-ky-ho"><CirclePlus aria-hidden />Đăng ký hộ bà con</Link></Button>
          <Button asChild variant="outline"><Link href="/r/danh-ba"><User aria-hidden />Danh bạ</Link></Button>
        </>
      }
      side={
        <>
          {jobs.length > 0 && (
            <List title="Các đợt hái">
              {jobs.map((j) => (
                <Row key={j.id} title={j.t} sub={when(j, today)} icon={Sprout} chips={<Chip tone={filled(j) < j.head ? "wa" : "ok"} dot>{filled(j)}/{j.head} người</Chip>} href={`/r/ghep/${j.id}`} />
              ))}
            </List>
          )}
          {visits.length > 0 && (
            <List title="Lượt ghé hôm nay">
              {visits.map((v) => <Row key={v.id} title={db.props.find((p) => p.id === v.prop)!.n} sub={`${nameOf(db, v.by)} · ${v.time}`} icon={TreePine} />)}
            </List>
          )}
        </>
      }
    >
      {tasks.length ? (
        <List>
          {shown.map((q, i) => (
            <Row
              key={`${q.title}-${q.called ?? q.help ?? q.href ?? i}`}
              title={q.title}
              sub={q.sub}
              icon={ICON[q.kind]}
              iconTone={q.tone}
              actions={
                <>
                  {q.call && <CallButton user={q.call} />}
                  {q.help && <Answer id={q.help} />}
                  {q.called && (
                    <Button size="sm" onClick={() => act((d, c) => mCalled(d, c, q.called!), "Đã ghi là đã gọi báo.")}>Đã gọi báo</Button>
                  )}
                  {q.href && (
                    <Button asChild size="sm" variant={q.pri < 4 ? "default" : "secondary"}>
                      <Link href={q.href}>{q.action}</Link>
                    </Button>
                  )}
                </>
              }
            />
          ))}
        </List>
      ) : (
        <Empty title="Không còn gì đang chờ">Việc mới sẽ hiện ở đây và báo bằng chuông.</Empty>
      )}
      {!all && tasks.length > shown.length && <Button variant="outline" onClick={() => setAll(true)}>Xem thêm {tasks.length - shown.length} việc</Button>}
    </Screen>
  );
}
