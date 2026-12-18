"use client";
// R15 Đợt hái
import { Phone, X } from "lucide-react";
import { useState } from "react";
import { CallButton } from "@/components/app/actions";
import { OwnJob, payOf, when } from "@/components/app/job";
import { useNextStep } from "@/components/app/next-step";
import { Screen } from "@/components/app/screen";
import { Box, Chip, KV, List, Notice, Row } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { accept, cancelJob, mNeed, reject } from "@/lib/domain/actions";
import { AREAS, VER, filled, jobTotal, nameOf, userOf, vnd } from "@/lib/domain/rules";
import type { Job } from "@/lib/domain/types";
import { act, toast, useApp } from "@/lib/store";

function Detail({ j }: { j: Job }) {
  const { db, today } = useApp();
  const next = useNextStep(j);
  const [cancel, setCancel] = useState(false);
  const left = j.head - filled(j);
  const asking = j.quotes.filter((q) => q.st === "sent");
  const open = j.st === "published" || j.st === "matching";
  const teamName = (id: string) => db.teams.find((t) => t.id === id)!.n;

  const choose = (qid: string, name: string) => {
    const done = act((d, c) => accept(d, c, j.id, qid));
    if (done) toast(done.value === "wait" ? "Đã hết chỗ, ghi vào danh sách chờ." : `Đã chọn ${name}.`);
  };

  return (
    <Screen
      title={j.t}
      sub={when(j, today)}
      chips={<Chip tone={left > 0 ? "wa" : "ok"} dot>{filled(j)} trên {j.head} người</Chip>}
      crumbs={[["Trang chủ", "/r/nha"]]}
      side={
        <>
          <KV
            items={[
              ["Nơi hái", db.props.find((p) => p.id === j.prop)?.n ?? AREAS[j.area]],
              ["Giờ bắt đầu", j.time],
              ["Tiền công", payOf(j)],
              ["Dự tính", vnd(jobTotal(j))],
              ["Có thêm", j.perk.join(", ") || "Không"],
              j.d && ["Dặn thêm", j.d],
            ]}
          />
          {!["completed", "cancelled", "accepted"].includes(j.st) && (
            <List>
              <Row title="Huỷ đợt hái" sub="Mọi người đã chốt được báo ngay" icon={X} iconTone="bad" onClick={() => setCancel(true)} />
            </List>
          )}
        </>
      }
    >
      {open ? (
        <Box title={left > 0 ? `Còn thiếu ${left} người` : "Đã đủ người"} tone={left > 0 ? "am" : "em"}>
          <p>{j.need ? "Điều phối viên đang gọi thêm người." : asking.length ? "Chọn từ danh sách bên dưới, hoặc nhờ tìm thêm." : "Người trong vùng đã được báo. Chưa thấy ai thì nhờ điều phối viên gọi giúp."}</p>
          {!j.need && left > 0 && (
            <div>
              <Button variant={asking.length ? "outline" : "default"} onClick={() => act((d, c) => mNeed(d, c, j.id), "Đã nhờ. Điều phối viên sẽ gọi quanh vùng.")}>
                <Phone aria-hidden />
                Nhờ điều phối viên tìm thêm
              </Button>
            </div>
          )}
        </Box>
      ) : j.st === "cancelled" ? (
        <Notice kind="mute" title="Đã huỷ đợt này">Mọi người liên quan đã được báo.</Notice>
      ) : (
        <Box title={next.title} tone={next.tone}>
          {next.body && <p>{next.body}</p>}
          <div>{next.action}</div>
        </Box>
      )}

      {open && asking.length > 0 && (
        <List title="Xin làm">
          {asking.map((q) => {
            const u = userOf(db, q.by);
            const name = q.team ? teamName(q.team) : u.n;
            return (
              <Row
                key={q.id}
                title={q.team ? `${name}, ${q.n} người` : name}
                sub={(q.team ? `Trưởng nhóm ${u.n} · ` : "") + `${u.jobs} việc đã làm` + (q.note ? ` · ${q.note}` : "")}
                avatar={u.n}
                chips={<Chip tone={VER[u.ver][1]} dot>{VER[u.ver][0]}</Chip>}
                actions={
                  <>
                    <Button size="sm" onClick={() => choose(q.id, name)}>Chọn</Button>
                    <Button size="sm" variant="outline" onClick={() => act((d, c) => reject(d, c, j.id, q.id))}>Không chọn</Button>
                  </>
                }
              />
            );
          })}
        </List>
      )}
      {j.asg.length > 0 && (
        <List title="Người đã chốt">
          {j.asg.map((a) => (
            <Row
              key={a.u}
              title={a.team ? `${teamName(a.team)}, ${a.n} người` : nameOf(db, a.u)}
              sub={a.team ? `Trưởng nhóm ${nameOf(db, a.u)}` : a.k === "dis" ? "Điều phối viên giới thiệu" : "Đi một mình"}
              avatar={nameOf(db, a.u)}
              actions={j.st !== "cancelled" && <CallButton user={a.u} />}
            />
          ))}
        </List>
      )}

      <Dialog open={cancel} onOpenChange={setCancel}>
        <DialogContent>
          <DialogHeader className="pr-10 text-left">
            <DialogTitle className="text-xl">Huỷ đợt hái?</DialogTitle>
            <DialogDescription className="text-base text-foreground">Báo càng sớm càng tốt để mọi người nhận việc khác.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancel(false)}>Để sau</Button>
            <Button
              variant="destructive"
              onClick={() => {
                act((d, c) => cancelJob(d, c, j.id), "Đã huỷ và báo mọi người.");
                setCancel(false);
              }}
            >
              Huỷ đợt hái
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Screen>
  );
}

export default function Page() {
  return <OwnJob>{(j) => <Detail j={j} />}</OwnJob>;
}
