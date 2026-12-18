"use client";
// R08 Trang chủ của chủ vườn
import { CirclePlus, Phone, TreePine, Users } from "lucide-react";
import Link from "next/link";
import { Greet } from "@/components/app/greet";
import { useNextStep } from "@/components/app/next-step";
import { Screen } from "@/components/app/screen";
import { Box, Chip, List, Notice, Row } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { VISIT_PRICE, coordinator, fullDate, lastName, nameOf, shortDate, vnd } from "@/lib/domain/rules";
import type { Job } from "@/lib/domain/types";
import { useApp } from "@/lib/store";

function JobCard({ job }: { job: Job }) {
  const n = useNextStep(job);
  return (
    <Box title={n.title} tone={n.tone}>
      <p>{job.t}{n.body && `. ${n.body}`}</p>
      <div>{n.action}</div>
    </Box>
  );
}

export default function Page() {
  const { db, me, user, today } = useApp();
  const props = db.props.filter((p) => p.owner === me);
  const incidents = db.incidents.filter((i) => i.st === "open" && props.some((p) => p.id === i.prop));
  const jobs = db.jobs.filter((j) => j.owner === me && !["completed", "cancelled"].includes(j.st));
  const coord = coordinator(db);
  const careTarget = props.find((p) => !p.care) ?? props[0];

  return (
    <Screen slim>
      <Greet
        title={`Chào ${lastName(user!.n)}`}
        actions={
          props.length ? (
            <>
              <Button asChild variant="sun">
                <Link href="/r/tim-nguoi-hai"><Users aria-hidden />Tìm người hái</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href={`/r/vuon/${careTarget.id}/trong`}><TreePine aria-hidden />Nhờ trông vườn</Link>
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="sun">
                <Link href="/r/vuon/them"><CirclePlus aria-hidden />Thêm vườn</Link>
              </Button>
              {coord && (
                <Button asChild variant="outline">
                  <a href={`tel:${coord.phone}`}><Phone aria-hidden />Gọi điều phối viên</a>
                </Button>
              )}
            </>
          )
        }
      >
        {!props.length ? "Thêm vườn trước, rồi nhờ người trông hoặc tìm người hái."
          : incidents.length ? `Có ${incidents.length} chuyện ở vườn cần bạn xem.`
          : jobs.length ? `Đang có ${jobs.length} đợt hái.`
          : "Hôm nay vườn yên ổn."}
      </Greet>

      {incidents.map((i) => (
        <Notice key={i.id} kind="bad" title={i.t} actions={<Button asChild><Link href={`/r/su-co/${i.id}`}>Xem</Link></Button>}>
          {props.find((p) => p.id === i.prop)!.n} · {shortDate(i.at.slice(0, 10), today)}
        </Notice>
      ))}
      {jobs.map((j) => <JobCard key={j.id} job={j} />)}

      {props.length ? (
        <List title="Vườn của bạn" link={{ label: "Thêm vườn", href: "/r/vuon/them" }}>
          {props.map((p) => {
            const visits = db.visits.filter((v) => v.prop === p.id);
            const last = visits.filter((v) => v.done).sort((a, b) => b.date.localeCompare(a.date))[0];
            const next = visits.filter((v) => !v.done).sort((a, b) => a.date.localeCompare(b.date))[0];
            const asked = db.mreq.some((r) => r.prop === p.id && r.st === "open");
            return (
              <Row
                key={p.id}
                title={p.n}
                sub={p.care ? `${nameOf(db, p.care)} trông · ${next ? "ghé " + shortDate(next.date, today) : "chưa có lịch"}` : asked ? "Đang tìm người trông" : "Chưa có người trông"}
                icon={TreePine}
                chips={last && <Chip tone="ok" dot>Báo cáo {fullDate(last.date)}</Chip>}
                href={`/r/vuon/${p.id}`}
              />
            );
          })}
        </List>
      ) : (
        <List title="Làm được gì ở đây">
          <Row title="Trông vườn khi đi xa" sub={`${vnd(VISIT_PRICE)} mỗi lượt ghé, có ảnh`} icon={TreePine} />
          <Row title="Tìm người hái cà phê" sub="Chấm công từng ngày, trả thẳng cho người làm" icon={Users} />
        </List>
      )}
    </Screen>
  );
}
