"use client";
// R12 Báo cáo ghé vườn
import Link from "next/link";
import { useParams } from "next/navigation";
import { CallButton } from "@/components/app/actions";
import { Photos } from "@/components/app/photos";
import { Denied, Missing, Screen } from "@/components/app/screen";
import { Box, Checklist, Notice } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { CHECKS, fullDate, lastName, nameOf, shortDate } from "@/lib/domain/rules";
import { useApp } from "@/lib/store";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const { db, me, coord, today } = useApp();
  const v = db.visits.find((v) => v.id === id);
  if (!v) return <Missing title="Chưa có báo cáo">Có sau khi người trông ghé vườn.</Missing>;
  const p = db.props.find((p) => p.id === v.prop)!;
  const own = p.owner === me;
  if (!own && v.by !== me && !coord) return <Denied why="Chỉ chủ vườn và người ghé xem được." />;
  if (!v.done) return <Missing title="Chưa có báo cáo">Có sau khi người trông ghé vườn.</Missing>;

  return (
    <Screen
      title={`Ghé vườn ${shortDate(v.date, today)}`}
      sub={`${p.n} · ${v.time} · ${nameOf(db, v.by)}`}
      crumbs={own ? [[p.n, `/r/vuon/${p.id}`]] : undefined}
      side={
        <>
          <Checklist title="Đã xem" items={CHECKS.map((label, i) => ({ label, on: v.check[i], disabled: true }))} />
          {own && (
            <Box title="Muốn hỏi thêm?">
              <div><CallButton user={v.by} label /></div>
            </Box>
          )}
        </>
      }
    >
      {db.incidents.filter((i) => i.visit === v.id).map((i) => (
        <Notice key={i.id} kind={i.st === "closed" ? "ok" : "bad"} title={i.t} actions={<Button asChild><Link href={`/r/su-co/${i.id}`}>Mở</Link></Button>}>
          {i.st === "closed" ? "Đã xử lý" : "Cần bạn quyết định"}
        </Notice>
      ))}
      <Box title={`${lastName(nameOf(db, v.by))} ghi`}>
        <p>{v.note}</p>
      </Box>
      <Photos title="Ảnh" photos={v.photos.map((src, i) => ({ src, title: `Ảnh ${i + 1}`, sub: `${fullDate(v.date)} ${v.time}` }))} />
    </Screen>
  );
}
