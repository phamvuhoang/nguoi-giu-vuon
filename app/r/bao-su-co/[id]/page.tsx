"use client";
// R22 Báo sự cố
import { Phone, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AreaField, Choices, Form, useForm } from "@/components/app/form";
import { Photos } from "@/components/app/photos";
import { Screen } from "@/components/app/screen";
import { OwnVisit } from "@/components/app/visit";
import { Button } from "@/components/ui/button";
import { incident } from "@/lib/domain/actions";
import { INCIDENT_KINDS } from "@/lib/domain/rules";
import type { Prop, Sev, Visit } from "@/lib/domain/types";
import { act } from "@/lib/store";

function Report({ v, p }: { v: Visit; p: Prop }) {
  const router = useRouter();
  const [photos, setPhotos] = useState<string[]>([]);
  const f = useForm({ t: "", sev: "vua" as Sev, d: "" });

  const send = () => {
    if (!f.require("t")) return;
    if (act((db, c) => incident(db, c, { visit: v.id, ...f.v, photos }), "Đã báo chủ vườn.")) router.push(`/r/tham/${v.id}`);
  };

  return (
    <Screen title="Báo sự cố" sub={p.n} crumbs={[["Ghé vườn", `/r/tham/${v.id}`]]} slim>
      <Form onSubmit={send}>
        <Choices label="Thấy gì" options={INCIDENT_KINDS} value={f.v.t} error={f.err.t} onChange={(x) => f.set("t", x)} />
        <Choices<Sev> label="Gấp tới đâu" value={f.v.sev} onChange={(x) => f.set("sev", x)} options={[{ value: "thap", label: "Không gấp" }, { value: "vua", label: "Nên xử lý sớm" }, { value: "cao", label: "Rất gấp" }]} />
        <AreaField label="Kể thêm" value={f.v.d} onChange={(x) => f.set("d", x)} />
      </Form>
      <Photos
        title="Ảnh chụp từ xa"
        photos={photos.map((src, i) => ({ src, title: `Ảnh ${i + 1}` }))}
        onAdd={(src) => setPhotos((x) => [...x, src])}
        onRemove={(i) => setPhotos((x) => x.filter((_, k) => k !== i))}
      />
      <div className="flex flex-wrap gap-2.5">
        <Button variant="destructive" onClick={send}>
          <TriangleAlert aria-hidden />
          Báo chủ vườn
        </Button>
        <Button asChild variant="ghost">
          <a href="tel:113">
            <Phone aria-hidden />
            Gọi công an (113)
          </a>
        </Button>
      </div>
    </Screen>
  );
}

export default function Page() {
  return <OwnVisit why="Chỉ người được giao mới báo được.">{(v, p) => <Report key={v.id} v={v} p={p} />}</OwnVisit>;
}
