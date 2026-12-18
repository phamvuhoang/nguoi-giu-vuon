"use client";
// R01 Giới thiệu
import { BriefcaseBusiness, Phone, Wallet } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Art } from "@/components/app/art";
import { Greet } from "@/components/app/greet";
import { Screen } from "@/components/app/screen";
import { List, Row } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { VISIT_PRICE, coordinator, vnd } from "@/lib/domain/rules";
import { useApp } from "@/lib/store";

const SERVICES = [
  { art: "gate", title: "Trông vườn khi đi xa", text: "Người trong vùng ghé xem theo lịch, gửi ảnh và báo ngay khi có chuyện.", price: vnd(VISIT_PRICE), unit: "mỗi lượt ghé" },
  { art: "people", title: "Tìm người hái cà phê", text: "Ghi số người, ngày hái, tiền công. Chấm công từng ngày, trả thẳng cho người làm.", price: "Không thu phí", unit: "trong mùa đầu" },
];

export default function Page() {
  const { db, user, home } = useApp();
  const router = useRouter();
  useEffect(() => {
    if (user) router.replace(home);
  }, [user, home, router]);
  const coord = coordinator(db);

  return (
    <Screen slim>
      <Greet
        title="Có người trông vườn. Đủ người hái."
        actions={
          <>
            <Button asChild variant="sun">
              <Link href="/r/dang-nhap">Bắt đầu</Link>
            </Button>
            {coord && (
              <Button asChild variant="outline">
                <a href={`tel:${coord.phone}`}>
                  <Phone aria-hidden />
                  Gọi điều phối viên
                </a>
              </Button>
            )}
          </>
        }
      >
        Dành cho bà con Tân Hà và Phúc Thọ, Lâm Hà. Không rành điện thoại thì gọi điều phối viên ở xã.
      </Greet>
      <div className="grid gap-4 @min-[640px]/app:grid-cols-2">
        {SERVICES.map((s) => (
          <article key={s.title} className="flex overflow-hidden rounded-xl border bg-card @min-[640px]/app:flex-col">
            <div className="relative min-h-28 w-26 shrink-0 @min-[640px]/app:aspect-video @min-[640px]/app:w-full">
              <div className="absolute inset-0">
                <Art name={s.art} />
              </div>
              <span className="absolute bottom-1.5 left-1.5 rounded-md bg-[#1b2721]/80 px-1.5 py-px text-xs text-white">Minh hoạ</span>
            </div>
            <div className="flex min-w-0 flex-col gap-1.5 px-3.5 py-3">
              <h2 className="leading-snug font-semibold">{s.title}</h2>
              <p className="text-[15px] leading-snug text-muted-foreground">{s.text}</p>
              <p className="text-lg font-bold tabular-nums">
                {s.price} <small className="text-sm font-normal text-muted-foreground">{s.unit}</small>
              </p>
            </div>
          </article>
        ))}
      </div>
      <List>
        <Row title="Tôi muốn nhận việc" sub="Hái cà phê, trông vườn gần nhà" icon={BriefcaseBusiness} href="/r/dang-nhap" />
        <Row title="Tiền trả thế nào?" sub="Tiền mặt hoặc chuyển khoản, trả thẳng cho nhau. Ứng dụng chỉ ghi lại." icon={Wallet} />
      </List>
    </Screen>
  );
}
