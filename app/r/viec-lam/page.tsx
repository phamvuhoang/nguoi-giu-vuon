"use client";
// R18 Việc hôm nay
import { CalendarDays, Clock, Sprout, TreePine } from "lucide-react";
import Link from "next/link";
import { Greet } from "@/components/app/greet";
import { when } from "@/components/app/job";
import { Screen } from "@/components/app/screen";
import { Chip, Empty, List, Notice, Row } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { AREAS, JOB_STATUS, VISIT_PRICE, filled, onJob, openJobs, vnd } from "@/lib/domain/rules";
import { useApp } from "@/lib/store";

export default function Page() {
  const { db, me, user, today } = useApp();
  const visits = db.visits.filter((v) => v.by === me && !v.done && v.date <= today);
  const mine = db.jobs.filter(
    (j) => onJob(j, me) && !["published", "cancelled"].includes(j.st) && !(j.st === "completed" && (!db.mpay[j.id]?.[me] || db.mpay[j.id][me].ok)),
  );
  const open = openJobs(db, me);
  const waiting = open.filter((j) => j.quotes.some((q) => q.by === me && q.st === "sent"));
  const fresh = open.filter((j) => !waiting.includes(j));
  const todo = visits.length + mine.filter((j) => j.date <= today && ["confirmed", "in_progress"].includes(j.st)).length;

  return (
    <Screen slim>
      <Greet
        title={todo ? `Hôm nay có ${todo} việc` : "Hôm nay chưa có việc"}
        actions={
          <Button asChild variant="sun">
            <Link href="/r/nghe"><CalendarDays aria-hidden />Đánh dấu ngày rảnh</Link>
          </Button>
        }
      >
        {todo ? "Nhớ mang nước, mũ và sạc điện thoại." : fresh.length ? `Có ${fresh.length} việc mới trong vùng.` : "Có việc mới sẽ báo ngay."}
      </Greet>
      {user!.ver !== "approved" && (
        <Notice kind="warn" title="Xác minh để nhận việc" actions={<Button asChild><Link href="/r/xac-minh">Xác minh</Link></Button>}>
          {user!.ver === "pending" ? "Đang chờ duyệt." : "Chụp giấy tờ một lần, mất khoảng 3 phút."}
        </Notice>
      )}
      {(visits.length > 0 || mine.length > 0) && (
        <List title="Việc của bạn">
          {visits.map((v) => (
            <Row key={v.id} title={`Ghé ${db.props.find((p) => p.id === v.prop)!.n}`} sub={`${v.time} · 5 mục cần xem`} icon={TreePine} value={vnd(VISIT_PRICE)} href={`/r/tham/${v.id}`} />
          ))}
          {mine.map((j) => {
            const pay = db.mpay[j.id]?.[me];
            const [label, tone] = pay && !pay.ok ? (["Xác nhận đã nhận tiền", "wa"] as const) : JOB_STATUS[j.st];
            return <Row key={j.id} title={j.t} sub={when(j, today)} icon={Sprout} chips={<Chip tone={tone} dot>{label}</Chip>} href={`/r/cong/${j.id}`} />;
          })}
        </List>
      )}
      {waiting.length > 0 && (
        <List title="Đã xin làm">
          {waiting.map((j) => <Row key={j.id} title={j.t} sub="Đang chờ chủ rẫy chọn" icon={Clock} href={`/r/viec-moi/${j.id}`} />)}
        </List>
      )}
      {fresh.length > 0 ? (
        <List title="Việc mới trong vùng">
          {fresh.map((j) => (
            <Row
              key={j.id}
              title={j.t}
              sub={`${AREAS[j.area]} · ${when(j, today)}`}
              icon={Sprout}
              value={`${vnd(j.amt)} mỗi ngày`}
              chips={
                <>
                  <Chip tone="wa" dot>Còn {j.head - filled(j)} chỗ</Chip>
                  {j.perk.map((p) => <Chip key={p}>{p}</Chip>)}
                </>
              }
              href={`/r/viec-moi/${j.id}`}
            />
          ))}
        </List>
      ) : (
        !waiting.length && !visits.length && !mine.length && <Empty title="Chưa có việc mới">Đánh dấu ngày rảnh để điều phối viên gọi khi cần người.</Empty>
      )}
    </Screen>
  );
}
