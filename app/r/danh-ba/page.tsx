"use client";
// R28 Danh bạ người làm
import { CirclePlus } from "lucide-react";
import Link from "next/link";
import { CallButton } from "@/components/app/actions";
import { Choices, Form, TextField, useForm } from "@/components/app/form";
import { Screen } from "@/components/app/screen";
import { Chip, Empty, List, Row } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { AREAS, VER, fold, isBusy, shortDate } from "@/lib/domain/rules";
import { useApp } from "@/lib/store";

const KIND = { hai: "Hái cà phê", tv: "Thăm vườn định kỳ" };

export default function Page() {
  const { db, today } = useApp();
  const f = useForm({ q: "", d: today, k: "" as "" | keyof typeof KIND });
  const day = f.v.d || today;
  const people = db.users
    .filter((u) => u.caps.includes("work") && !u.staff && (!f.v.k || u.skill.includes(KIND[f.v.k])) && fold(u.n).includes(fold(f.v.q)))
    .map((u) => ({ u, busy: !u.on || isBusy(db, u.id, day) }))
    .sort((a, b) => Number(a.busy) - Number(b.busy) || b.u.jobs - a.u.jobs);

  return (
    <Screen title="Danh bạ người làm" actions={<Button asChild variant="outline"><Link href="/r/dang-ky-ho"><CirclePlus aria-hidden />Thêm người</Link></Button>}>
      <Form>
        <TextField half label="Tên" value={f.v.q} onChange={(v) => f.set("q", v)} />
        <TextField half label="Rảnh ngày" type="date" value={f.v.d} onChange={(v) => f.set("d", v)} />
        <Choices label="Việc" value={f.v.k} onChange={(v) => f.set("k", v)} options={[{ value: "", label: "Tất cả" }, { value: "hai", label: "Hái cà phê" }, { value: "tv", label: "Trông vườn" }]} />
      </Form>
      {people.length ? (
        <List title={`${people.filter((x) => !x.busy).length} người rảnh ${shortDate(day, today)}`}>
          {people.map(({ u, busy }) => (
            <Row
              key={u.id}
              title={u.n}
              sub={`${AREAS[u.area]} · ${u.skill.slice(0, 2).join(", ") || "Chưa chọn việc"}`}
              avatar={u.n}
              chips={
                <>
                  <Chip tone={busy ? "" : "ok"} dot>{busy ? "Bận ngày này" : "Rảnh"}</Chip>
                  {u.assist && <Chip>Đăng ký hộ, gọi báo tin</Chip>}
                  {u.ver !== "approved" && <Chip tone={VER[u.ver][1]}>{VER[u.ver][0]}</Chip>}
                </>
              }
              actions={<CallButton user={u.id} />}
            />
          ))}
        </List>
      ) : (
        <Empty title="Không có ai khớp">Đổi ngày hoặc bỏ bớt điều kiện.</Empty>
      )}
    </Screen>
  );
}
