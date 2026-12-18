"use client";
// Phần dùng chung của các màn hình đợt hái.
import { useParams } from "next/navigation";
import { jobDays, shortDate, vnd } from "@/lib/domain/rules";
import type { Job } from "@/lib/domain/types";
import { useApp } from "@/lib/store";
import { Denied, Missing } from "./screen";

export const when = (j: Job, today: string) => {
  const d = jobDays(j);
  return shortDate(j.date, today) + (j.days > 1 ? ` đến ${shortDate(d.at(-1)!, today)}` : "") + ` · ${j.time}`;
};
export const payOf = (j: Job) => `${vnd(j.amt)} mỗi người mỗi ngày`;

/** Đợt hái theo :id, chỉ chủ rẫy mở được. */
export function OwnJob({ children }: { children: (job: Job) => React.ReactNode }) {
  const { id } = useParams<{ id: string }>();
  const { db, me } = useApp();
  const job = db.jobs.find((j) => j.id === id);
  if (!job) return <Missing title="Không có đợt hái này" />;
  if (job.owner !== me) return <Denied why="Chỉ chủ rẫy xem được trang này." />;
  return children(job);
}
