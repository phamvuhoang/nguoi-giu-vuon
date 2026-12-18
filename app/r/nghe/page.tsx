"use client";
// R23 Việc làm được, ngày rảnh
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { cn } from "cn";
import { Choices, Form, Toggle } from "@/components/app/form";
import { Screen } from "@/components/app/screen";
import { Box } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { avail, meSet } from "@/lib/domain/actions";
import { SKILLS, addDays, fullDate, jobDays, onJob, shortDate } from "@/lib/domain/rules";
import { act, toast, useApp } from "@/lib/store";

export default function Page() {
  const { db, me, user, today } = useApp();
  const [month, setMonth] = useState(today.slice(0, 7));
  const u = user!;
  const busy = db.avail[me] ?? [];

  const work = new Map<string, "Hái" | "Ghé">();
  db.jobs.filter((j) => onJob(j, me) && (j.st === "confirmed" || j.st === "in_progress")).forEach((j) => jobDays(j).forEach((d) => work.set(d, "Hái")));
  db.visits.filter((v) => v.by === me && !v.done).forEach((v) => work.set(v.date, "Ghé"));

  // lưới tháng bắt đầu từ thứ Hai
  const first = `${month}-01`;
  const lead = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7;
  const days: string[] = [];
  for (let d = first; d.startsWith(month); d = addDays(d, 1)) days.push(d);
  const shift = (n: number) => setMonth(new Date(Date.UTC(+month.slice(0, 4), +month.slice(5) - 1 + n, 1)).toISOString().slice(0, 7));

  const tap = (d: string) => {
    if (d < today) return toast("Ngày này đã qua.", true);
    const was = busy.includes(d);
    act((db, c) => avail(db, c, d), was ? "Đã bỏ đánh dấu bận." : `Đã đánh dấu bận ${shortDate(d, today)}.`);
  };
  const skill = (s: string) => act((db, c) => meSet(db, c, { skill: u.skill.includes(s) ? u.skill.filter((x) => x !== s) : [...u.skill, s] }));

  return (
    <Screen title="Việc làm được, ngày rảnh" slim>
      <Form>
        <Toggle label="Đang nhận việc" sub={u.on ? "Chủ rẫy và điều phối viên thấy bạn" : "Tạm ẩn, không ai gọi"} checked={u.on} onChange={(on) => act((db, c) => meSet(db, c, { on }))} />
        <Choices label="Làm được việc gì" options={SKILLS} value={u.skill} onChange={skill} />
      </Form>
      <Box title="Chạm vào ngày bạn bận" sub="Ô gạch chéo là bận, ô có nhãn màu là đã có việc.">
        <div className="flex items-center justify-between">
          <Button variant="outline" size="icon" aria-label="Tháng trước" disabled={month <= today.slice(0, 7)} onClick={() => shift(-1)}>
            <ChevronLeft aria-hidden />
          </Button>
          <b aria-live="polite">Tháng {+month.slice(5)}/{month.slice(0, 4)}</b>
          <Button variant="outline" size="icon" aria-label="Tháng sau" onClick={() => shift(1)}>
            <ChevronRight aria-hidden />
          </Button>
        </div>
        <div className="-mx-3.5 grid grid-cols-7 gap-0.5 text-center @min-[640px]/app:mx-0 @min-[640px]/app:gap-1">
          {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((d) => (
            <span key={d} aria-hidden className="text-sm text-muted-foreground">{d}</span>
          ))}
          {Array.from({ length: lead }, (_, i) => <span key={i} />)}
          {days.map((d) => {
            const off = busy.includes(d);
            const has = work.get(d);
            return (
              <button
                key={d}
                type="button"
                aria-pressed={off}
                aria-label={`${fullDate(d)}${off ? ", bận" : ""}${has ? `, có việc ${has.toLowerCase()}` : ""}`}
                onClick={() => tap(d)}
                className={cn(
                  "flex min-h-12 min-w-0 flex-col items-center justify-center rounded-lg border bg-card text-[15px] font-medium",
                  d < today && "text-muted-foreground opacity-50",
                  d === today && "border-2 border-primary",
                  off && "bg-[repeating-linear-gradient(45deg,#e3e7de_0_5px,#f7f7f0_5px_10px)]",
                )}
              >
                {+d.slice(8)}
                {has && <span className={cn("rounded px-1 text-[11px] leading-4", has === "Hái" ? "bg-secondary text-primary-hover" : "bg-info-soft text-[#1a4a63]")}>{has}</span>}
              </button>
            );
          })}
        </div>
      </Box>
    </Screen>
  );
}
