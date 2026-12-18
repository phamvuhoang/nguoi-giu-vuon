"use client";
// R26 Đăng ký hộ bà con
import { useRouter } from "next/navigation";
import { Choices, Form, NumberField, SelectField, Stepper, TextField, Toggle, useForm } from "@/components/app/form";
import { Screen } from "@/components/app/screen";
import { Button } from "@/components/ui/button";
import { assistReg, type Assist } from "@/lib/domain/actions";
import { AREAS, VISITS_PER_28_DAYS, addDays } from "@/lib/domain/rules";
import type { Area, Freq } from "@/lib/domain/types";
import { act, useApp } from "@/lib/store";

export default function Page() {
  const { today } = useApp();
  const router = useRouter();
  const f = useForm<Assist>({ n: "", phone: "", area: "td", need: "pick", head: 3, days: 2, date: addDays(today, 4), amt: 0, road: "", freq: "Mỗi tuần", ok: false });
  const { need } = f.v;

  const save = () => {
    const keys: (keyof Assist)[] = ["n", "phone", "ok"];
    if (need !== "work") keys.push("road");
    if (need === "pick") keys.push("date", "amt");
    if (!f.require(...keys)) return;
    const phone = f.v.phone.replace(/\D/g, "");
    if (phone.length !== 10) return f.fail({ phone: "Số điện thoại cần đủ 10 số." });
    const done = act((db, c) => assistReg(db, c, { ...f.v, phone }));
    if (!done) return;
    const { ref } = done.value;
    router.push(ref ? `/r/ghep/${ref}` : "/r/danh-ba");
  };

  return (
    <Screen title="Đăng ký hộ bà con" sub="Vừa nghe điện thoại vừa ghi. Đọc lại cho bà con nghe trước khi lưu." crumbs={[["Bàn điều phối", "/r/dieu-phoi"]]} slim>
      <Form onSubmit={save} actions={<Button type="submit">{need === "work" ? "Lưu" : "Lưu và tìm người"}</Button>}>
        <TextField label="Họ và tên" value={f.v.n} error={f.err.n} onChange={(v) => f.set("n", v)} />
        <TextField half label="Số điện thoại" type="tel" inputMode="numeric" hint="Điện thoại thường cũng được." value={f.v.phone} error={f.err.phone} onChange={(v) => f.set("phone", v)} />
        <SelectField half label="Khu vực" value={f.v.area} onChange={(v) => f.set("area", v as Area)} options={Object.entries(AREAS)} />
        <Choices
          label="Bà con cần"
          value={need}
          onChange={(v) => f.set("need", v)}
          options={[{ value: "pick", label: "Tìm người hái" }, { value: "care", label: "Nhờ trông vườn" }, { value: "work", label: "Nhận việc" }]}
        />
        {need !== "work" && <TextField label="Đường vào vườn" placeholder="Như đang chỉ đường" value={f.v.road} error={f.err.road} onChange={(v) => f.set("road", v)} />}
        {need === "pick" && (
          <>
            <Stepper label="Cần mấy người" value={f.v.head} onChange={(v) => f.set("head", v)} max={30} unit="người" />
            <Stepper label="Mấy ngày" value={f.v.days} onChange={(v) => f.set("days", v)} max={15} unit="ngày" />
            <TextField half label="Bắt đầu ngày" type="date" min={today} value={f.v.date} error={f.err.date} onChange={(v) => f.set("date", v)} />
            <NumberField half label="Công mỗi người mỗi ngày" placeholder="Số đồng" value={f.v.amt} error={f.err.amt} onChange={(v) => f.set("amt", v)} />
          </>
        )}
        {need === "care" && <Choices label="Bao lâu ghé một lần" options={Object.keys(VISITS_PER_28_DAYS) as Freq[]} value={f.v.freq} onChange={(v) => f.set("freq", v)} />}
        <Toggle label="Bà con đã nghe và đồng ý" sub="Dùng tên, số điện thoại, khu vực để ghép việc. Muốn xoá thì gọi lại." checked={f.v.ok} error={f.err.ok} onChange={(v) => f.set("ok", v)} />
      </Form>
    </Screen>
  );
}
