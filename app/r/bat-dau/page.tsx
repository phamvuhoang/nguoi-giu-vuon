"use client";
// R03 Bắt đầu
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Choices, Form, TextField, Toggle, useForm } from "@/components/app/form";
import { Screen } from "@/components/app/screen";
import { Button } from "@/components/ui/button";
import { register } from "@/lib/domain/actions";
import { AREAS } from "@/lib/domain/rules";
import type { Area } from "@/lib/domain/types";
import { act, login, useStore } from "@/lib/store";

export default function Page() {
  const router = useRouter();
  const snap = useStore()!;
  const [phone] = useState(() => sessionStorage.getItem("ngv-phone"));
  const f = useForm({ n: "", area: "td" as Area, need: "" as "" | "care" | "pick" | "work", ok: false });
  useEffect(() => {
    if (!phone && !snap.me) router.replace("/r/dang-nhap");
  }, [phone, snap.me, router]);

  const submit = () => {
    if (!f.require("n", "need", "ok") || !phone || !f.v.need) return;
    const need = f.v.need;
    const done = act((db, c) => register(db, c, { n: f.v.n, phone, area: f.v.area, need }));
    if (!done) return;
    sessionStorage.removeItem("ngv-phone");
    login(done.value);
    router.push(need === "work" ? "/r/viec-lam" : "/r/nha");
  };

  return (
    <Screen title="Vài câu để bắt đầu" slim>
      <Form onSubmit={submit} actions={<Button type="submit">Xong, vào xem</Button>}>
        <TextField label="Bạn tên gì?" placeholder="Họ và tên" autoComplete="name" value={f.v.n} error={f.err.n} onChange={(v) => f.set("n", v)} />
        <Choices label="Vườn hoặc nhà ở đâu?" value={f.v.area} onChange={(v) => f.set("area", v)} options={(Object.keys(AREAS) as Area[]).map((a) => ({ value: a, label: AREAS[a] }))} />
        <Choices
          label="Bạn cần gì trước?"
          cards
          value={f.v.need}
          error={f.err.need}
          onChange={(v) => f.set("need", v)}
          options={[
            { value: "care", label: "Người trông vườn", sub: "Tôi ở xa hoặc hay đi vắng" },
            { value: "pick", label: "Người hái cà phê", sub: "Cần nhiều người trong vài ngày" },
            { value: "work", label: "Việc làm gần nhà", sub: "Hái cà phê, ghé xem vườn" },
          ]}
        />
        <Toggle label="Tôi đồng ý cho dùng tên, số điện thoại và khu vực để ghép việc" sub="Đường vào vườn chỉ người được giao mới thấy. Xin xoá dữ liệu lúc nào cũng được." checked={f.v.ok} error={f.err.ok} onChange={(v) => f.set("ok", v)} />
      </Form>
    </Screen>
  );
}
