"use client";
// Việc kế tiếp chủ rẫy cần làm cho một đợt hái (dùng ở R08 và R15).
import { ClipboardCheck, Wallet } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { dayDone, daysDone, filled, jobDays, jobTotal, jobWorkers, shortDate, vnd } from "@/lib/domain/rules";
import type { Job } from "@/lib/domain/types";
import { useApp } from "@/lib/store";

export function useNextStep(j: Job) {
  const { db, today } = useApp();
  const left = j.head - filled(j);
  const asking = j.quotes.filter((q) => q.st === "sent").length;
  const base = `/r/dot-hai/${j.id}`;
  const go = (label: React.ReactNode, path = "", variant: "default" | "outline" = "default") => (
    <Button asChild variant={variant}>
      <Link href={base + path}>{label}</Link>
    </Button>
  );
  type Step = { title: string; body: string; action: React.ReactNode; tone?: "em" | "am" };
  const step = ((): Step => {
    switch (j.st) {
      case "published":
      case "matching":
        return asking
          ? { title: `Có ${asking} lời xin làm đang chờ bạn`, body: left > 0 ? `Còn thiếu ${left} người.` : "", action: go("Xem và chọn"), tone: "am" }
          : { title: `Còn thiếu ${left} người`, body: j.need ? "Điều phối viên đang tìm giúp." : "Người trong vùng vừa được báo.", action: go("Xem đợt hái", "", "outline") };
      case "confirmed":
        return { title: `Đủ người, bắt đầu ${shortDate(j.date, today)}`, body: "Đến ngày thì mở sổ chấm công.", action: go("Mở sổ chấm công", "/cham-cong"), tone: "em" };
      case "in_progress": {
        const at = Math.max(0, jobDays(j).indexOf(today));
        return { title: dayDone(j, at) ? "Hôm nay đã chấm công" : "Chấm công hôm nay", body: `Đã ghi ${daysDone(j)} trên ${j.days} ngày.`, action: go(<><ClipboardCheck aria-hidden />Chấm công</>, "/cham-cong"), tone: "em" };
      }
      case "accepted":
        return { title: `Trả công ${vnd(j.total)}`, body: `Đã trả ${Object.keys(db.mpay[j.id] ?? {}).length} trên ${jobWorkers(j).length} người.`, action: go(<><Wallet aria-hidden />Trả công</>, "/tra-cong"), tone: "am" };
      case "cancelled":
        return { title: "Đã huỷ đợt này", body: "", action: null };
      default:
        return { title: "Đã xong", body: `Đã trả ${vnd(jobTotal(j))}.`, action: go("Xem lại", "/tra-cong", "outline") };
    }
  })();
  return step;
}
