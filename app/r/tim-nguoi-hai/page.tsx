"use client";
// R14 Tìm người hái
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Choices, Form, NumberField, SelectField, Stepper, TextField, useForm } from "@/components/app/form";
import { Screen } from "@/components/app/screen";
import { Cost, Empty } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { createJob } from "@/lib/domain/actions";
import { PERKS, addDays, vnd } from "@/lib/domain/rules";
import { act, useApp } from "@/lib/store";

export default function Page() {
  const { db, me, today } = useApp();
  const router = useRouter();
  const props = db.props.filter((p) => p.owner === me);
  const f = useForm({ prop: props[0]?.id ?? "", head: 4, days: 2, date: addDays(today, 4), amt: 0, perk: [] as string[], d: "" });

  if (!props.length)
    return (
      <Screen title="Tìm người hái" slim>
        <Empty title="Thêm vườn trước đã" actions={<Button asChild><Link href="/r/vuon/them">Thêm vườn</Link></Button>}>Để người hái biết đường tới.</Empty>
      </Screen>
    );

  const total = f.v.head * f.v.days * f.v.amt;
  const post = () => {
    if (!f.require("date", "amt")) return;
    if (f.v.date < today) return f.fail({ date: "Chọn từ hôm nay trở đi." });
    const done = act((d, c) => createJob(d, c, f.v), "Đã đăng. Người trong vùng vừa được báo.");
    if (done) router.push(`/r/dot-hai/${done.value}`);
  };

  return (
    <Screen title="Tìm người hái" crumbs={[["Trang chủ", "/r/nha"]]} slim>
      <Form onSubmit={post}>
        {props.length > 1 && <SelectField label="Ở vườn nào" value={f.v.prop} onChange={(v) => f.set("prop", v)} options={props.map((p) => [p.id, p.n])} />}
        <Stepper label="Cần mấy người" value={f.v.head} onChange={(v) => f.set("head", v)} max={30} unit="người" />
        <Stepper label="Trong mấy ngày" value={f.v.days} onChange={(v) => f.set("days", v)} max={15} unit="ngày" />
        <TextField half label="Bắt đầu ngày" type="date" min={today} value={f.v.date} error={f.err.date} onChange={(v) => f.set("date", v)} />
        <NumberField half label="Công mỗi người mỗi ngày" placeholder="Số đồng" value={f.v.amt} error={f.err.amt} onChange={(v) => f.set("amt", v)} />
        <Choices label="Có thêm gì" options={PERKS} value={f.v.perk} onChange={(x) => f.set("perk", f.v.perk.includes(x) ? f.v.perk.filter((p) => p !== x) : [...f.v.perk, x])} />
        <TextField label="Dặn thêm" placeholder="Ví dụ: hái chọn quả chín, có sẵn bạt" value={f.v.d} onChange={(v) => f.set("d", v)} />
      </Form>
      <Cost
        items={[[`${f.v.head} người × ${f.v.days} ngày × ${vnd(f.v.amt)}`, vnd(total)]]}
        total={["Dự tính", vnd(total)]}
        note="Trả sau khi hái xong, theo công thật"
        actions={<Button onClick={post}>Đăng tìm người</Button>}
      />
    </Screen>
  );
}
