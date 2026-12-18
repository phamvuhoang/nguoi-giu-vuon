"use client";
// R11 Nhờ trông vườn
import { useRouter } from "next/navigation";
import { Choices, Form, Toggle, useForm } from "@/components/app/form";
import { OwnProp } from "@/components/app/prop";
import { Screen } from "@/components/app/screen";
import { Cost } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { mCare, mCareAsk } from "@/lib/domain/actions";
import { VISITS_PER_28_DAYS, VISIT_PRICE, carers, lastName, nameOf, vnd } from "@/lib/domain/rules";
import type { Freq, Prop } from "@/lib/domain/types";
import { act, useApp } from "@/lib/store";

function Ask({ p }: { p: Prop }) {
  const { db, me } = useApp();
  const router = useRouter();
  const f = useForm({ freq: "Mỗi tuần" as Freq, care: p.care ?? "co", ok: false });
  const count = VISITS_PER_28_DAYS[f.v.freq];
  const total = VISIT_PRICE * count;
  const auto = f.v.care === "co";

  const send = () => {
    if (!f.require("ok")) return;
    const { freq, care } = f.v;
    const done = auto
      ? act((d, c) => mCareAsk(d, c, { prop: p.id, freq }), "Đã gửi. Điều phối viên sẽ gọi bạn.")
      : act((d, c) => mCare(d, c, { prop: p.id, freq, care }), `Đã nhờ ${nameOf(db, care)}.`);
    if (done) router.push(`/r/vuon/${p.id}`);
  };

  return (
    <Screen title={`Nhờ trông ${p.n}`} crumbs={[[p.n, `/r/vuon/${p.id}`]]} slim>
      <Form onSubmit={send}>
        <Choices label="Bao lâu ghé một lần" options={Object.keys(VISITS_PER_28_DAYS) as Freq[]} value={f.v.freq} onChange={(v) => f.set("freq", v)} />
        <Choices
          label="Ai trông"
          cards
          value={f.v.care}
          onChange={(v) => f.set("care", v)}
          options={[
            { value: "co", label: "Nhờ điều phối viên chọn", sub: "Gọi từng người rồi báo lại cho bạn" },
            ...carers(db, p.area).filter((u) => u.id !== me).map((u) => ({ value: u.id, label: u.n, sub: `${u.area === p.area ? "Cùng khu vực" : "Khu vực bên cạnh"} · ${u.jobs} việc đã làm` })),
          ]}
        />
        <Toggle label="Người trông chỉ xem, chụp ảnh và báo lại" sub="Không nhờ họ giữ của hay đối mặt với người lạ." checked={f.v.ok} error={f.err.ok} onChange={(v) => f.set("ok", v)} />
      </Form>
      <Cost
        items={[[`${count} lượt × ${vnd(VISIT_PRICE)}`, vnd(total)]]}
        total={["Mỗi tháng, trả sau", vnd(total)]}
        note="Trả thẳng cho người trông"
        actions={<Button onClick={send}>{auto ? "Gửi cho điều phối viên" : `Nhờ ${lastName(nameOf(db, f.v.care))} trông`}</Button>}
      />
    </Screen>
  );
}

export default function Page() {
  return <OwnProp>{(p) => <Ask p={p} />}</OwnProp>;
}
