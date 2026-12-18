"use client";
import { useParams } from "next/navigation";
import type { Prop, Visit } from "@/lib/domain/types";
import { useApp } from "@/lib/store";
import { Denied, Missing } from "./screen";

/** Lượt ghé theo :id, chỉ người được giao mở được. */
export function OwnVisit({ why, children }: { why: string; children: (visit: Visit, prop: Prop) => React.ReactNode }) {
  const { id } = useParams<{ id: string }>();
  const { db, me } = useApp();
  const v = db.visits.find((v) => v.id === id);
  if (!v) return <Missing title="Không có lượt này">Lịch ghé đã được đổi.</Missing>;
  if (v.by !== me) return <Denied why={why} />;
  return children(v, db.props.find((p) => p.id === v.prop)!);
}
