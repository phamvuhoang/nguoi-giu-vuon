"use client";
// R19 Việc đang cần người
import Link from "next/link";
import { useParams } from "next/navigation";
import { Form, Stepper, TextField, useForm } from "@/components/app/form";
import { payOf, when } from "@/components/app/job";
import { Missing, Screen } from "@/components/app/screen";
import { Box, KV, Notice } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { apply, maxApply, withdraw } from "@/lib/domain/actions";
import { AREAS, filled, isBusy, onJob, vnd } from "@/lib/domain/rules";
import type { Job } from "@/lib/domain/types";
import { act, useApp } from "@/lib/store";

function Ask({ j }: { j: Job }) {
  const { db, me, user, today } = useApp();
  const team = db.teams.find((t) => t.lead === me);
  const max = Math.max(1, maxApply(db, j, me));
  const f = useForm({ n: max, note: "" });
  const left = j.head - filled(j);
  const quote = j.quotes.filter((q) => q.by === me && q.st === "sent").at(-1);
  const open = (j.st === "published" || j.st === "matching") && left > 0;
  const toList = <Button asChild variant="outline"><Link href="/r/viec-lam">Xem việc khác</Link></Button>;

  return (
    <Screen title={j.t} sub={`${AREAS[j.area]} · ${when(j, today)}`} crumbs={[["Việc", "/r/viec-lam"]]} slim>
      <KV
        items={[
          ["Tiền công", payOf(j)],
          ["Cả đợt", `${vnd(j.amt * j.days)} mỗi người nếu đi đủ ${j.days} ngày`],
          ["Có thêm", j.perk.join(", ") || "Không"],
          ["Còn cần", `${left} người`],
          j.d && ["Dặn thêm", j.d],
        ]}
      />
      {quote ? (
        <Box title={`Đã xin làm${quote.n > 1 ? `, ${quote.n} người` : ""}`} tone="em">
          <p>Chủ rẫy chọn xong sẽ báo ngay. Đường vào rẫy hiện ra khi bạn được chọn.</p>
          <div><Button variant="ghost" onClick={() => act((d, c) => withdraw(d, c, j.id, quote.id), "Đã rút lại.")}>Rút lại</Button></div>
        </Box>
      ) : !open ? (
        <Notice kind="mute" title="Đã đủ người" actions={toList} />
      ) : user!.ver !== "approved" ? (
        <Notice kind="warn" title="Xác minh trước khi xin làm" actions={<Button asChild><Link href="/r/xac-minh">Xác minh</Link></Button>}>
          Chụp giấy tờ một lần, dùng mãi.
        </Notice>
      ) : (
        <Form
          title={team ? `Xin làm cùng ${team.n}` : "Xin làm"}
          tone="em"
          note={isBusy(db, me, j.date, j.days) ? "Lưu ý: bạn đang bận ít nhất một ngày trong đợt này." : undefined}
          actions={<Button type="submit">Xin làm</Button>}
          onSubmit={() => act((d, c) => apply(d, c, j.id, team ? Math.min(f.v.n, max) : 1, f.v.note), "Đã gửi cho chủ rẫy.")}
        >
          {team && max > 1 && <Stepper label="Đội đi mấy người" value={Math.min(f.v.n, max)} onChange={(v) => f.set("n", v)} max={max} unit="người" />}
          <TextField label="Nhắn chủ rẫy" placeholder="Không bắt buộc" value={f.v.note} onChange={(v) => f.set("note", v)} />
        </Form>
      )}
    </Screen>
  );
}

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const { db, me } = useApp();
  const j = db.jobs.find((j) => j.id === id);
  if (!j) return <Missing title="Việc này không còn" />;
  if (onJob(j, me))
    return (
      <Screen title={j.t} slim>
        <Notice kind="ok" title="Bạn đã được chọn" actions={<Button asChild><Link href={`/r/cong/${j.id}`}>Xem chi tiết</Link></Button>} />
      </Screen>
    );
  return <Ask key={j.id} j={j} />;
}
