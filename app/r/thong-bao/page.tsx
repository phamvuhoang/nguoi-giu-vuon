"use client";
// R04 Thông báo
import { Bell, Phone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Screen } from "@/components/app/screen";
import { Box, Chip, Empty, List, Notice, Row } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { mSeen } from "@/lib/domain/actions";
import { shortDate } from "@/lib/domain/rules";
import { act, toast, useApp } from "@/lib/store";

export default function Page() {
  const { db, me, today } = useApp();
  const router = useRouter();
  const [push, setPush] = useState(() => ("Notification" in window ? Notification.permission : "unsupported"));
  const list = db.notifs.filter((n) => n.to === me);
  const ios = /iPhone|iPad/.test(navigator.userAgent) && !window.matchMedia("(display-mode: standalone)").matches;

  const enable = async () => {
    if (!("Notification" in window)) return toast("Trình duyệt này chưa bật được thông báo.", true);
    setPush(await Notification.requestPermission());
  };

  return (
    <Screen
      title="Thông báo"
      slim
      actions={list.some((n) => n.un) && <Button variant="outline" onClick={() => act((d, c) => mSeen(d, c))}>Đã đọc hết</Button>}
    >
      {list.length ? (
        <List>
          {list.map((n) => (
            <Row
              key={n.id}
              title={n.t}
              sub={`${n.d} · ${shortDate(n.at.slice(0, 10), today)} ${n.at.slice(11)}`}
              icon={Bell}
              iconTone={n.un ? "wa" : ""}
              chips={n.un && <Chip tone="wa" dot>Mới</Chip>}
              onClick={() => {
                act((d, c) => mSeen(d, c, n.id));
                router.push(n.go);
              }}
            />
          ))}
        </List>
      ) : (
        <Empty title="Chưa có thông báo">Tin mới sẽ hiện ở đây.</Empty>
      )}
      {push === "granted" ? (
        <Notice kind="ok" title="Máy này đã cho phép thông báo">Bản thử chưa gửi tin đẩy thật.</Notice>
      ) : (
        <Box title="Bật thông báo để không lỡ tin" tone="am">
          <p>Bản ra mắt chưa nhắn SMS báo việc.{ios && " Trên iPhone, bấm Chia sẻ rồi “Thêm vào MH chính”, mở lại từ đó rồi mới bật được."}</p>
          <Button className="self-start" onClick={enable}>
            <Bell aria-hidden />
            Bật thông báo
          </Button>
        </Box>
      )}
      <List>
        <Row title="Không dùng điện thoại thông minh?" sub="Điều phối viên gọi báo các tin quan trọng" icon={Phone} />
      </List>
    </Screen>
  );
}
