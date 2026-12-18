"use client";
// R10 Vườn
import { CircleCheck, FileText } from "lucide-react";
import Link from "next/link";
import { CallButton } from "@/components/app/actions";
import { OwnProp } from "@/components/app/prop";
import { Screen } from "@/components/app/screen";
import { Actions, Box, Empty, KV, List, Notice, Row, Timeline } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { AREAS, VISIT_PRICE, nameOf, num, shortDate, vnd } from "@/lib/domain/rules";
import type { Prop } from "@/lib/domain/types";
import { useApp } from "@/lib/store";

function Property({ p }: { p: Prop }) {
  const { db, today } = useApp();
  const visits = db.visits.filter((v) => v.prop === p.id);
  const done = visits.filter((v) => v.done).sort((a, b) => b.date.localeCompare(a.date));
  const next = visits.filter((v) => !v.done).sort((a, b) => a.date.localeCompare(b.date));
  const incidents = db.incidents.filter((i) => i.prop === p.id);
  const closed = incidents.filter((i) => i.st === "closed");
  const asked = db.mreq.some((r) => r.prop === p.id && r.st === "open");
  const sub = db.subs.find((s) => s.prop === p.id && s.st === "active");

  return (
    <Screen
      title={p.n}
      sub={`${AREAS[p.area]} · ${num(p.m2)} m²`}
      crumbs={[["Trang chủ", "/r/nha"]]}
      side={
        <>
          {next.length > 0 && <Timeline title="Lịch ghé" items={next.slice(0, 4).map((v) => ({ t: `${shortDate(v.date, today)} · ${v.time}`, s: nameOf(db, v.by), tone: v.date <= today ? "wa" : "" }))} />}
          <KV title="Người được giao sẽ thấy" items={[["Đường vào", p.road || "Chưa ghi"], ["Dặn khi vào", p.notes || "Chưa ghi"], ["Trồng", p.trees || "Chưa ghi"]]} />
          {closed.length > 0 && (
            <List title="Chuyện đã qua">
              {closed.map((i) => <Row key={i.id} title={i.t} sub={`Đã xử lý · ${shortDate(i.at.slice(0, 10), today)}`} icon={CircleCheck} href={`/r/su-co/${i.id}`} />)}
            </List>
          )}
        </>
      }
    >
      {incidents.filter((i) => i.st === "open").map((i) => (
        <Notice key={i.id} kind="bad" title={i.t} actions={<Button asChild><Link href={`/r/su-co/${i.id}`}>Xem</Link></Button>}>
          {shortDate(i.at.slice(0, 10), today)}
        </Notice>
      ))}
      {p.care ? (
        <Box title={`${nameOf(db, p.care)} đang trông`} tone="em">
          <p>
            {sub && `${sub.freq}, ${vnd(VISIT_PRICE)} mỗi lượt. `}
            {next[0] && `Lượt tới: ${shortDate(next[0].date, today)}.`}
          </p>
          <Actions>
            <CallButton user={p.care} />
            <Button asChild variant="ghost"><Link href={`/r/vuon/${p.id}/trong`}>Đổi người hoặc nhịp ghé</Link></Button>
          </Actions>
        </Box>
      ) : asked ? (
        <Notice title="Đang tìm người trông">Điều phối viên sẽ gọi bạn khi có người phù hợp.</Notice>
      ) : (
        <Box title="Chưa có người trông" tone="am">
          <p>Người trong vùng ghé xem theo lịch và gửi ảnh cho bạn.</p>
          <div><Button asChild><Link href={`/r/vuon/${p.id}/trong`}>Nhờ trông vườn</Link></Button></div>
        </Box>
      )}
      {done.length > 0 ? (
        <List title="Báo cáo">
          {done.map((v) => <Row key={v.id} title={`Ghé ${shortDate(v.date, today)}`} sub={v.note} icon={FileText} href={`/r/bao-cao/${v.id}`} />)}
        </List>
      ) : (
        p.care && <Empty title="Chưa có báo cáo">Báo cáo đầu tiên có sau lượt ghé tới.</Empty>
      )}
    </Screen>
  );
}

export default function Page() {
  return <OwnProp>{(p) => <Property p={p} />}</OwnProp>;
}
