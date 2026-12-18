"use client";
// R17 Trả công
import { Users } from "lucide-react";
import Link from "next/link";
import { OwnJob } from "@/components/app/job";
import { Screen } from "@/components/app/screen";
import { Actions, Box, Chip, Cost, Empty, List, Row } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { mAgain, mPaid } from "@/lib/domain/actions";
import { dayPay, daysWorked, jobWorkers, nameOf, vnd } from "@/lib/domain/rules";
import type { Job } from "@/lib/domain/types";
import { act, useApp } from "@/lib/store";

function Pay({ j }: { j: Job }) {
  const { db } = useApp();
  const paid = db.mpay[j.id] ?? {};
  const ids = jobWorkers(j);
  const left = ids.filter((u) => !paid[u]);
  const total = ids.reduce((t, u) => t + dayPay(j, u), 0);
  const teams = j.asg.filter((a) => a.team && a.ids.some((u) => !paid[u]));
  const crumbs: [string, string][] = [["Đợt hái", `/r/dot-hai/${j.id}`]];
  const pay = (users: string[], done: string) => act((d, c) => mPaid(d, c, j.id, users), done);

  if (j.st !== "accepted" && j.st !== "completed")
    return (
      <Screen title="Trả công" crumbs={crumbs} slim>
        <Empty title="Chưa tới lúc trả công" actions={<Button asChild><Link href={`/r/dot-hai/${j.id}/cham-cong`}>Mở sổ chấm công</Link></Button>}>Chốt sổ công trước.</Empty>
      </Screen>
    );

  return (
    <Screen title="Trả công" sub={j.t} crumbs={crumbs} slim>
      {j.st === "completed" ? (
        <Box title={`Đã trả đủ ${vnd(total)}`} tone="em">
          <p>{j.again ? "Đã ghi lại, lần sau điều phối viên sẽ ưu tiên theo ý bạn." : "Lần sau có muốn gọi lại nhóm này không?"}</p>
          <Actions>
            {j.again ? (
              <Button asChild variant="outline"><Link href="/r/nha">Về trang chủ</Link></Button>
            ) : (
              <>
                <Button onClick={() => act((d, c) => mAgain(d, c, j.id, "co"), "Đã ghi lại.")}>Có, gọi lại</Button>
                <Button variant="outline" onClick={() => act((d, c) => mAgain(d, c, j.id, "khong"), "Đã ghi lại.")}>Không</Button>
              </>
            )}
          </Actions>
        </Box>
      ) : (
        <Box title={`Còn phải trả ${vnd(left.reduce((t, u) => t + dayPay(j, u), 0))}`} tone="am">
          <p>Đưa tiền mặt hoặc chuyển khoản trước, rồi bấm “Đã trả”. Người nhận sẽ xác nhận lại.</p>
          {teams.length > 0 && (
            <div>
              <Button variant="outline" onClick={() => pay(teams.flatMap((a) => a.ids), "Đã ghi. Từng người trong đội sẽ xác nhận.")}>
                <Users aria-hidden />
                Đã đưa trưởng nhóm cả đội
              </Button>
            </div>
          )}
        </Box>
      )}
      <List title={`${ids.length} người`}>
        {ids.map((u) => (
          <Row
            key={u}
            title={nameOf(db, u)}
            sub={`${daysWorked(j, u)} công × ${vnd(j.amt)}`}
            avatar={nameOf(db, u)}
            value={vnd(dayPay(j, u))}
            chips={paid[u] && <Chip tone={paid[u].ok ? "ok" : "in"} dot>{paid[u].ok ? "Đã nhận đủ" : "Đã trả, chờ xác nhận"}</Chip>}
            actions={!paid[u] && <Button size="sm" onClick={() => pay([u], `Đã ghi trả ${nameOf(db, u)}.`)}>Đã trả</Button>}
          />
        ))}
      </List>
      <Cost total={["Tổng tiền công", vnd(total)]} />
    </Screen>
  );
}

export default function Page() {
  return <OwnJob>{(j) => <Pay j={j} />}</OwnJob>;
}
