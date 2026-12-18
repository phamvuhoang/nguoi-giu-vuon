"use client";
// R07 Giúp đỡ
import { Phone, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { CallButton } from "@/components/app/actions";
import { AreaField, Choices, Form, useForm } from "@/components/app/form";
import { Screen } from "@/components/app/screen";
import { Box, Chip, List, Row } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { mHelp } from "@/lib/domain/actions";
import { HELP_KINDS, coordinator } from "@/lib/domain/rules";
import { act, useApp } from "@/lib/store";

const EMERGENCY = [["Công an", "113"], ["Chữa cháy, cứu nạn", "114"], ["Cấp cứu", "115"]];

export default function Page() {
  const { db, me, user } = useApp();
  // màn khác (ví dụ "Chưa đủ" ở R20) gửi sẵn loại chuyện qua sessionStorage
  const [preset] = useState<{ k: string; ref?: string }>(() => JSON.parse(sessionStorage.getItem("ngv-help") ?? '{"k":""}'));
  const f = useForm({ k: preset.k, t: "" });
  const coord = coordinator(db);
  const sent = db.mhelp.filter((h) => h.by === me);

  const send = () => {
    if (!f.require("k", "t")) return;
    if (act((d, c) => mHelp(d, c, { ...f.v, ref: preset.ref }), "Đã gửi. Điều phối viên sẽ gọi lại.")) {
      sessionStorage.removeItem("ngv-help");
      f.reset();
      f.set("k", "");
    }
  };

  return (
    <Screen title="Giúp đỡ" slim>
      {coord && (
        <Box title={`${coord.n}, điều phối viên`} tone="em">
          <p>Trực 06:00 đến 20:00 trong mùa hái. Gọi được cả khi bạn không dùng ứng dụng.</p>
          <div>
            <CallButton user={coord.id} label="Gọi điều phối viên" />
          </div>
        </Box>
      )}
      {user && (
        <Form title="Hoặc nhắn để được gọi lại" onSubmit={send} actions={<Button type="submit">Gửi</Button>}>
          <Choices label="Có chuyện gì?" options={HELP_KINDS} value={f.v.k} error={f.err.k} onChange={(v) => f.set("k", v)} />
          <AreaField label="Kể ngắn gọn" value={f.v.t} error={f.err.t} onChange={(v) => f.set("t", v)} />
        </Form>
      )}
      {sent.length > 0 && (
        <List title="Bạn đã nhắn">
          {sent.map((h) => (
            <Row key={h.id} title={h.k} sub={h.st === "done" ? h.how : h.t} icon={Phone} chips={<Chip tone={h.st === "done" ? "ok" : "wa"} dot>{h.st === "done" ? "Đã xử lý" : "Chờ gọi lại"}</Chip>} />
          ))}
        </List>
      )}
      <List title="Nguy hiểm thì gọi ngay">
        {EMERGENCY.map(([name, tel]) => (
          <Row
            key={tel}
            title={name}
            sub={tel}
            icon={TriangleAlert}
            iconTone="bad"
            actions={
              <Button asChild variant="outline" size="sm">
                <a href={`tel:${tel}`} aria-label={`Gọi ${tel}`}>
                  <Phone aria-hidden />
                  Gọi
                </a>
              </Button>
            }
          />
        ))}
      </List>
    </Screen>
  );
}
