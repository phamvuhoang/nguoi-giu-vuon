"use client";
// R27 Duyệt hồ sơ
import { useEffect } from "react";
import { CallButton } from "@/components/app/actions";
import { Photos } from "@/components/app/photos";
import { Screen } from "@/components/app/screen";
import { Actions, Chip, Empty, List, Row } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { verify, viewDocs } from "@/lib/domain/actions";
import { nameOf, shortDate } from "@/lib/domain/rules";
import { act, useApp } from "@/lib/store";

const SHOTS = ["Mặt trước", "Mặt sau", "Chân dung"];

export default function Page() {
  const { db, today } = useApp();
  const pending = db.verifs.filter((v) => v.st === "pending");
  const seen = db.verifs.filter((v) => v.st !== "pending");
  const ids = pending.map((v) => v.id).join();

  // mỗi lần xem ảnh giấy tờ đều vào nhật ký
  useEffect(() => {
    if (ids) act((d, c) => viewDocs(d, c, ids.split(",")));
  }, [ids]);

  return (
    <Screen title="Duyệt hồ sơ" sub="So ảnh chân dung với giấy tờ. Mờ thì nhờ chụp lại." crumbs={[["Bàn điều phối", "/r/dieu-phoi"]]} slim>
      {!pending.length && <Empty title="Không còn hồ sơ nào chờ" />}
      {pending.map((v) => (
        <div key={v.id} className="flex flex-col gap-3">
          <Photos title={`${nameOf(db, v.u)} · gửi ${shortDate(v.at, today)}`} photos={v.docs.map((src, i) => ({ src, title: SHOTS[i] ?? `Ảnh ${i + 1}` }))} />
          <Actions>
            <Button onClick={() => act((d, c) => verify(d, c, v.id, true), `Đã duyệt ${nameOf(db, v.u)}. Ảnh giấy tờ đã xoá.`)}>Khớp, duyệt</Button>
            <Button variant="outline" onClick={() => act((d, c) => verify(d, c, v.id, false, "Ảnh giấy tờ bị mờ, nhờ chụp lại ngoài sáng"), "Đã nhắn chụp lại.")}>Ảnh mờ, chụp lại</Button>
            <CallButton user={v.u} label />
          </Actions>
        </div>
      ))}
      {seen.length > 0 && (
        <List title="Đã xem">
          {seen.map((v) => (
            <Row key={v.id} title={nameOf(db, v.u)} sub={v.why ?? "Khớp giấy tờ"} avatar={nameOf(db, v.u)} chips={<Chip tone={v.st === "approved" ? "ok" : "wa"} dot>{v.st === "approved" ? "Đã duyệt" : "Chờ chụp lại"}</Chip>} />
          ))}
        </List>
      )}
    </Screen>
  );
}
