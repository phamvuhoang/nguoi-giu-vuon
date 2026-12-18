"use client";
// R16 Sổ chấm công
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "cn";
import { OwnJob } from "@/components/app/job";
import { Screen } from "@/components/app/screen";
import { Actions, Box, Checklist, Empty, Notice } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { att, closeDay, mClose, mOpen, roll } from "@/lib/domain/actions";
import { dayDone, dayPay, daysDone, daysWorked, jobDays, jobWorkers, nameOf, shortDate, vnd } from "@/lib/domain/rules";
import type { Job } from "@/lib/domain/types";
import { act, useApp } from "@/lib/store";

function Book({ j }: { j: Job }) {
  const { db, today } = useApp();
  const router = useRouter();
  const ids = jobWorkers(j);
  const days = jobDays(j);
  const [i, setI] = useState(() => {
    const now = days.indexOf(today);
    return now >= 0 ? now : Math.max(0, days.findIndex((_, k) => !dayDone(j, k)));
  });
  const locked = j.st !== "confirmed" && j.st !== "in_progress";
  const future = days[i] > today;
  const here = ids.filter((u) => j.att[u]?.[i] === 1).length;
  const written = daysDone(j);
  const done = dayDone(j, i);
  const crumbs: [string, string][] = [["Đợt hái", `/r/dot-hai/${j.id}`]];

  if (!ids.length)
    return (
      <Screen title="Sổ chấm công" crumbs={crumbs} slim>
        <Empty title="Chưa có ai để chấm công" actions={<Button asChild><Link href={`/r/dot-hai/${j.id}`}>Về đợt hái</Link></Button>}>Chọn người trước.</Empty>
      </Screen>
    );

  const close = () => {
    if (!act((d, c) => mClose(d, c, j.id), "Đã chốt. Mọi người thấy số công của mình.")) return;
    router.push(`/r/dot-hai/${j.id}/tra-cong`);
  };

  return (
    <Screen title="Sổ chấm công" sub={`${j.t}. Bấm cả nhóm, rồi chạm tên người vắng để bỏ dấu.`} crumbs={crumbs} slim>
      <div role="tablist" aria-label="Ngày" className="flex gap-1 overflow-x-auto border-b">
        {days.map((d, k) => (
          <button key={d} type="button" role="tab" aria-selected={k === i} onClick={() => setI(k)} className={cn("-mb-px min-h-[46px] border-b-[3px] border-transparent px-3.5 font-medium whitespace-nowrap text-muted-foreground", k === i && "border-primary font-semibold text-primary")}>
            {d === today ? `Nay ${d.slice(8)}/${d.slice(5, 7)}` : shortDate(d, today)}
            {dayDone(j, k) && <sup className="ml-1 text-xs">✓</sup>}
          </button>
        ))}
      </div>
      {db.mhelp.filter((h) => h.ref === j.id && h.st === "open").map((h) => (
        <Notice key={h.id} kind="warn" title={`${nameOf(db, h.by)}: ${h.k.toLowerCase()}`}>{h.t}</Notice>
      ))}
      {locked && <Notice kind="mute" title={j.st === "published" || j.st === "matching" ? "Đủ người mới mở sổ" : j.st === "cancelled" ? "Đợt đã huỷ" : "Sổ đã chốt"} />}
      {!locked && future && <Notice kind="mute" title="Ngày này chưa tới">Đến ngày mới ghi công được.</Notice>}
      <Checklist
        title={`${here} trên ${ids.length} người có mặt`}
        items={ids.map((u) => ({
          label: nameOf(db, u),
          sub: `${daysWorked(j, u)} công tới nay`,
          on: j.att[u]?.[i] === 1,
          disabled: locked || future,
          onToggle: () => act((d, c) => att(d, c, j.id, u, i)),
        }))}
        actions={
          !locked && !future && (
            done ? (
              i < j.days - 1 && <Button onClick={() => setI(i + 1)}>Sang ngày kế</Button>
            ) : (
              <>
                <Button onClick={() => (here ? act((d, c) => closeDay(d, c, j.id, i), `Đã ghi ${shortDate(days[i], today)}.`) : act((d, c) => roll(d, c, j.id, i)))}>
                  {here ? "Ghi xong ngày này" : "Cả nhóm có mặt"}
                </Button>
                {!here && <Button variant="outline" onClick={() => act((d, c) => closeDay(d, c, j.id, i), "Đã ghi nghỉ, không tính công.")}>Nghỉ ngày này</Button>}
              </>
            )
          )
        }
      />
      {!locked && (
        <Box title={`Đã ghi ${written} trên ${j.days} ngày`} tone={written < j.days ? undefined : "em"}>
          <p>{written < j.days ? "Ghi đủ các ngày rồi chốt công." : `Tổng ${ids.reduce((t, u) => t + daysWorked(j, u), 0)} công, ${vnd(ids.reduce((t, u) => t + dayPay(j, u), 0))}.`}</p>
          <div>
            <Button variant={written < j.days ? "outline" : "default"} disabled={written < j.days} onClick={close}>Chốt công</Button>
          </div>
        </Box>
      )}
      {j.st === "accepted" && !Object.keys(db.mpay[j.id] ?? {}).length && (
        <Box plain>
          <Actions>
            <Button asChild><Link href={`/r/dot-hai/${j.id}/tra-cong`}>Trả công</Link></Button>
            <Button variant="outline" onClick={() => act((d, c) => mOpen(d, c, j.id))}>Mở lại để sửa</Button>
          </Actions>
        </Box>
      )}
    </Screen>
  );
}

export default function Page() {
  return <OwnJob>{(j) => <Book j={j} />}</OwnJob>;
}
