"use client";
// R09 Thêm vườn
import { useRouter } from "next/navigation";
import { AreaField, Choices, Form, NumberField, TextField, useForm } from "@/components/app/form";
import { Screen } from "@/components/app/screen";
import { Button } from "@/components/ui/button";
import { addProperty } from "@/lib/domain/actions";
import { AREAS } from "@/lib/domain/rules";
import type { Area } from "@/lib/domain/types";
import { act, useApp } from "@/lib/store";

export default function Page() {
  const { user } = useApp();
  const router = useRouter();
  const f = useForm({ n: "", area: user!.area as Area, m2: 0, trees: "", road: "", notes: "" });

  const save = () => {
    if (!f.require("n", "m2", "road")) return;
    const done = act((db, c) => addProperty(db, c, f.v), "Đã thêm vườn.");
    if (done) router.push(`/r/vuon/${done.value}`);
  };

  return (
    <Screen title="Thêm vườn" crumbs={[["Trang chủ", "/r/nha"]]} slim>
      <Form onSubmit={save} note="Đường vào và lời dặn chỉ người được giao việc mới thấy." actions={<Button type="submit">Lưu vườn</Button>}>
        <TextField label="Tên vườn" placeholder="Ví dụ: Rẫy cà phê Đồi Gió" value={f.v.n} error={f.err.n} onChange={(v) => f.set("n", v)} />
        <Choices label="Ở đâu" value={f.v.area} onChange={(v) => f.set("area", v)} options={(Object.keys(AREAS) as Area[]).map((a) => ({ value: a, label: AREAS[a] }))} />
        <NumberField half label="Rộng khoảng bao nhiêu m²" value={f.v.m2} error={f.err.m2} onChange={(v) => f.set("m2", v)} />
        <TextField half label="Trồng gì" placeholder="Cà phê, bơ" value={f.v.trees} onChange={(v) => f.set("trees", v)} />
        <AreaField label="Đường vào" placeholder="Như đang chỉ đường cho người lạ" value={f.v.road} error={f.err.road} onChange={(v) => f.set("road", v)} />
        <AreaField label="Dặn khi vào vườn" placeholder="Chìa khoá, chó, công tơ điện" value={f.v.notes} onChange={(v) => f.set("notes", v)} />
      </Form>
    </Screen>
  );
}
