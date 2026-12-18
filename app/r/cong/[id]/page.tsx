"use client";
// R20 Công của tôi
import { CircleCheck, Clock, TriangleAlert } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { CallButton, Confirm } from "@/components/app/actions";
import { AreaField, Choices, useForm } from "@/components/app/form";
import { payOf, when } from "@/components/app/job";
import { Denied, Missing, Screen } from "@/components/app/screen";
import { Actions, Box, KV, List, Notice, Row } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { canNoGo, mGot, mNoGo, wrongDays } from "@/lib/domain/actions";
import { AREAS, dayPay, daysWorked, fullDate, jobDays, nameOf, onJob, shortDate, vnd } from "@/lib/domain/rules";
import type { Job } from "@/lib/domain/types";
import { act, useApp } from "@/lib/store";

const WHY = ["Ốm", "Việc nhà", "Xe hỏng", "Lý do khác"] as const;

function Mine({ j }: { j: Job }) {
  const { db, me, today } = useApp();
  const router = useRouter();
  const [why, setWhy] = useState<(typeof WHY)[number]>("Ốm");
  const wrong = useForm({ t: "" });
  const p = db.props.find((p) => p.id === j.prop);
  const att = j.att[me] ?? [];
  const pay = db.mpay[j.id]?.[me];
  const team = j.asg.find((a) => a.u === me && a.team);
  const count = daysWorked(j, me);

  const short = () => {
    sessionStorage.setItem("ngv-help", JSON.stringify({ k: "Chưa trả đủ tiền", ref: j.id }));
    router.push("/r/giup-do");
  };

  return (
    <Screen title={j.t} sub={when(j, today)} crumbs={[["Việc", "/r/viec-lam"]]} slim>
      {pay?.ok ? (
        <Notice kind="ok" title={`Bạn đã nhận đủ ${vnd(pay.a)}`}>{fullDate(pay.at)}</Notice>
      ) : pay ? (
        <Box title={`Đã nhận ${vnd(pay.a)} chưa?`} tone="am">
          <p>Chủ rẫy ghi đã trả: {fullDate(pay.at)}.</p>
          <Actions>
            <Button onClick={() => act((d, c) => mGot(d, c, j.id), "Đã xác nhận.")}>
              <CircleCheck aria-hidden />
              Đã nhận đủ
            </Button>
            <Button variant="ghost" onClick={short}>Chưa đủ</Button>
          </Actions>
        </Box>
      ) : j.st === "cancelled" ? (
        <Notice kind="mute" title="Chủ rẫy đã huỷ đợt này" />
      ) : (
        <Box title={j.st === "accepted" ? `Đã chốt ${count} công` : j.st === "in_progress" ? `Đã ghi ${count} công` : "Bạn đã có chỗ"} tone="em">
          <p>
            {j.st === "accepted" ? `Chủ rẫy sẽ trả ${vnd(dayPay(j, me))}.` : j.st === "in_progress" ? `Tính tới nay ${vnd(dayPay(j, me))}.` : `Có mặt lúc ${j.time}, ${shortDate(j.date, today)}.`}
          </p>
          <div><CallButton user={j.owner} label="Gọi chủ rẫy" /></div>
        </Box>
      )}

      <List title="Từng ngày">
        {jobDays(j).map((d, i) => (
          <Row
            key={d}
            title={shortDate(d, today)}
            sub={att[i] === 1 ? "Có mặt" : att[i] === 0 ? "Vắng" : "Chưa ghi"}
            icon={att[i] === 1 ? CircleCheck : Clock}
            iconTone={att[i] === 0 ? "bad" : ""}
            value={att[i] === 1 ? vnd(j.amt) : null}
          />
        ))}
      </List>

      {(j.st === "in_progress" || j.st === "accepted") && (
        <div>
          <Confirm
            trigger={<Button variant="ghost"><TriangleAlert aria-hidden />Công chưa đúng</Button>}
            title="Công ghi chưa đúng?"
            confirm="Gửi"
            onConfirm={() => {
              if (!wrong.require("t")) return false;
              return !!act((d, c) => wrongDays(d, c, j.id, wrong.v.t), "Đã báo chủ rẫy và điều phối viên.");
            }}
          >
            <AreaField label="Ngày nào, sai thế nào" placeholder="Ví dụ: thứ Tư tôi có đi mà chưa ghi" value={wrong.v.t} error={wrong.err.t} onChange={(v) => wrong.set("t", v)} />
          </Confirm>
        </div>
      )}

      {j.st !== "cancelled" && (
        <KV
          items={[
            ["Đường vào", p?.road || AREAS[j.area]],
            p?.notes ? ["Dặn khi vào", p.notes] : null,
            ["Tiền công", payOf(j)],
            ["Có thêm", j.perk.join(", ") || "Không"],
            team ? ["Đội đi", team.ids.map((u) => nameOf(db, u)).join(", ")] : null,
          ]}
        />
      )}

      {canNoGo(j, me) && (
        <div>
          <Confirm
            trigger={<Button variant="ghost">Tôi không đi được</Button>}
            title="Không đi được?"
            body="Chủ rẫy và điều phối viên được báo ngay để tìm người thay. Báo sớm không ảnh hưởng uy tín."
            confirm="Báo không đi được"
            danger
            onConfirm={() => {
              if (act((d, c) => mNoGo(d, c, j.id, why), "Đã báo.")) router.push("/r/viec-lam");
            }}
          >
            <Choices label="Vì sao" options={WHY} value={why} onChange={setWhy} />
          </Confirm>
        </div>
      )}
    </Screen>
  );
}

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const { db, me } = useApp();
  const j = db.jobs.find((j) => j.id === id);
  if (!j) return <Missing title="Không có việc này" />;
  if (!onJob(j, me)) return <Denied why="Chỉ người đã được chọn xem được." />;
  return <Mine key={j.id} j={j} />;
}
