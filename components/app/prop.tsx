"use client";
import { useParams } from "next/navigation";
import type { Prop } from "@/lib/domain/types";
import { useApp } from "@/lib/store";
import { Denied, Missing } from "./screen";

/** Vườn theo :id, chỉ chủ vườn mở được. */
export function OwnProp({ children }: { children: (prop: Prop) => React.ReactNode }) {
  const { id } = useParams<{ id: string }>();
  const { db, me } = useApp();
  const prop = db.props.find((p) => p.id === id);
  if (!prop) return <Missing title="Không có vườn này" />;
  if (prop.owner !== me) return <Denied why="Chỉ chủ vườn xem được trang này." />;
  return children(prop);
}
