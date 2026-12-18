"use client";
// R06 Xác minh danh tính
import { useState } from "react";
import { Photos } from "@/components/app/photos";
import { Screen } from "@/components/app/screen";
import { Box, Notice } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { verSend } from "@/lib/domain/actions";
import { act, toast, useApp } from "@/lib/store";

const SHOTS = ["Mặt trước giấy tờ", "Mặt sau giấy tờ", "Ảnh chân dung"];

export default function Page() {
  const { db, me, user } = useApp();
  // ảnh giấy tờ chỉ giữ trong bộ nhớ cho tới khi bấm gửi
  const [docs, setDocs] = useState<string[]>([]);
  const u = user!;
  const why = db.verifs.find((v) => v.u === me)?.why;
  const open = u.ver === "none" || u.ver === "rejected";

  const send = () => {
    if (docs.length < 3) return toast("Cần đủ ba ảnh.", true);
    if (act((d, c) => verSend(d, c, docs), "Đã gửi.")) setDocs([]);
  };

  return (
    <Screen title="Xác minh danh tính" crumbs={[["Tài khoản", "/r/tai-khoan"]]} slim>
      {u.ver === "approved" && <Notice kind="ok" title="Đã xác minh">Chủ vườn thấy nhãn này cạnh tên bạn.</Notice>}
      {u.ver === "pending" && <Notice title="Đang chờ duyệt">Điều phối viên xem trong ngày và gọi nếu cần chụp lại.</Notice>}
      {u.ver === "rejected" && <Notice kind="warn" title="Cần chụp lại">{why ?? "Ảnh chưa rõ."}</Notice>}
      {open && (
        <>
          <Photos
            title="Ba tấm ảnh"
            photos={docs.map((src, i) => ({ src, title: SHOTS[i] }))}
            addLabel={`Chụp ${SHOTS[docs.length]?.toLowerCase()}`}
            onAdd={docs.length < 3 ? (src) => setDocs((d) => [...d, src]) : undefined}
            onRemove={(i) => setDocs((d) => d.filter((_, k) => k !== i))}
          />
          <Box plain>
            <p>Chỉ điều phối viên xem được ảnh này. Duyệt xong, ảnh sẽ được xoá và chỉ giữ kết quả.</p>
            <p className="text-[15px] text-muted-foreground">Đây là bản thử: đừng chụp giấy tờ thật.</p>
            <Button className="self-start" onClick={send}>Gửi duyệt</Button>
          </Box>
        </>
      )}
    </Screen>
  );
}
