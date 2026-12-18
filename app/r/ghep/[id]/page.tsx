"use client";
// R25 Tìm và ghép người
import Link from "next/link";
import { useParams } from "next/navigation";
import { CallButton, Confirm } from "@/components/app/actions";
import { payOf, when } from "@/components/app/job";
import { Missing, Screen } from "@/components/app/screen";
import { Actions, Chip, Heads, KV, List, Notice, Row } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { dispatch, mCare, mGotFor } from "@/lib/domain/actions";
import { AREAS, VISIT_PRICE, carers, filled, fullDate, nameOf, num, pickers, userOf, vnd } from "@/lib/domain/rules";
import type { CareRequest, Job } from "@/lib/domain/types";
import { act, useApp } from "@/lib/store";

const CRUMBS: [string, string][] = [["Bàn điều phối", "/r/dieu-phoi"]];
const back = <Button asChild variant="ghost"><Link href="/r/dieu-phoi">Về bàn điều phối</Link></Button>;

function Care({ r }: { r: CareRequest }) {
  const { db } = useApp();
  const p = db.props.find((p) => p.id === r.prop)!;
  return (
    <Screen
      title={`Người trông ${p.n}`}
      sub={`${AREAS[p.area]} · ${r.freq.toLowerCase()} · ${vnd(VISIT_PRICE)} mỗi lượt`}
      crumbs={CRUMBS}
      side={<KV items={[["Chủ vườn", nameOf(db, p.owner)], ["Rộng", `${num(p.m2)} m²`], ["Đường vào", p.road]]} actions={<CallButton user={p.owner} label="Gọi chủ vườn" />} />}
    >
      {r.st === "done" ? (
        <Notice kind="ok" title={r.who ? `${nameOf(db, r.who)} đã nhận trông` : "Yêu cầu đã đóng"} actions={back}>Chủ vườn đã được báo.</Notice>
      ) : (
        <List title="Gọi hỏi, ai đồng ý thì bấm">
          {carers(db, p.area).filter((u) => u.id !== p.owner).map((u) => (
            <Row
              key={u.id}
              title={u.n}
              sub={`${AREAS[u.area]} · ${u.jobs} việc · đang trông ${db.props.filter((x) => x.care === u.id).length} vườn`}
              avatar={u.n}
              actions={
                <>
                  <CallButton user={u.id} />
                  <Button size="sm" onClick={() => act((d, c) => mCare(d, c, { prop: p.id, freq: r.freq, care: u.id, req: r.id }), `Đã giao cho ${u.n} và báo chủ vườn.`)}>Đã đồng ý</Button>
                </>
              }
            />
          ))}
        </List>
      )}
    </Screen>
  );
}

function Match({ j }: { j: Job }) {
  const { db, today } = useApp();
  const pays = Object.entries(db.mpay[j.id] ?? {});
  const short = j.head - filled(j);
  const asking = j.quotes.filter((q) => q.st === "sent").reduce((t, q) => t + q.n, 0);
  const open = ["published", "matching", "confirmed", "in_progress"].includes(j.st);
  const owner = <CallButton user={j.owner} label="Gọi chủ rẫy" />;

  return (
    <Screen
      title={pays.length ? `Trả công: ${j.t}` : j.st === "cancelled" ? "Đợt đã huỷ" : short > 0 ? `Tìm thêm ${short} người` : "Đã đủ người"}
      sub={`${pays.length ? "" : `${j.t} · `}${AREAS[j.area]} · ${when(j, today)}`}
      crumbs={CRUMBS}
      side={
        <KV
          items={[
            ["Chủ rẫy", nameOf(db, j.owner)],
            ["Tiền công", payOf(j)],
            ["Có thêm", j.perk.join(", ") || "Không"],
            ["Nơi hái", db.props.find((p) => p.id === j.prop)?.n ?? AREAS[j.area]],
          ]}
          actions={owner}
        />
      }
    >
      {pays.length > 0 && (
        <List title="Trả công" sub="Dùng khi người nhận không dùng ứng dụng.">
          {pays.map(([u, m]) => (
            <Row
              key={u}
              title={nameOf(db, u)}
              sub={`${vnd(m.a)} · chủ ghi đã trả ${fullDate(m.at)}${userOf(db, u).assist ? " · đăng ký hộ" : ""}`}
              avatar={nameOf(db, u)}
              chips={<Chip tone={m.ok ? "ok" : "wa"} dot>{!m.ok ? "Chưa xác nhận" : m.byCo ? "Đã nhận, điều phối viên ghi thay" : "Đã nhận đủ"}</Chip>}
              actions={
                !m.ok && (
                  <>
                    <CallButton user={u} />
                    <Confirm
                      trigger={<Button size="sm">Đã gọi, ghi đã nhận</Button>}
                      title="Ghi thay đã nhận đủ?"
                      body={`Chỉ bấm khi ${nameOf(db, u)} vừa nói qua điện thoại là đã nhận đủ ${vnd(m.a)}. Thao tác được ghi vào nhật ký.`}
                      confirm="Ghi đã nhận"
                      onConfirm={() => {
                        act((d, c) => mGotFor(d, c, j.id, u), "Đã ghi thay và báo chủ rẫy.");
                      }}
                    />
                  </>
                )
              }
            />
          ))}
        </List>
      )}
      <Heads need={j.head} slots={j.asg} />
      {asking > 0 && (
        <Notice title={`Có ${asking} người đang chờ chủ rẫy chọn`} actions={<Actions>{owner}</Actions>}>Gọi chủ rẫy nhắc trước khi tìm thêm.</Notice>
      )}
      {short > 0 && open ? (
        <List title="Gọi hỏi, ai đồng ý thì bấm">
          {pickers(db, j).map(({ u, busy }) => (
            <Row
              key={u.id}
              title={u.n}
              sub={`${AREAS[u.area]} · ${u.jobs} việc${busy ? " · bận ít nhất một ngày" : ""}`}
              avatar={u.n}
              actions={
                <>
                  <CallButton user={u.id} />
                  <Button size="sm" variant={busy ? "outline" : "default"} onClick={() => act((d, c) => dispatch(d, c, j.id, u.id), `Đã thêm ${u.n}.`)}>Đã đồng ý</Button>
                </>
              }
            />
          ))}
        </List>
      ) : (
        short <= 0 && !pays.length && <Notice kind="ok" title={`Đủ ${j.head} người`} actions={back}>Chủ rẫy đã được báo.</Notice>
      )}
    </Screen>
  );
}

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const { db } = useApp();
  const r = db.mreq.find((r) => r.id === id);
  if (r) return <Care r={r} />;
  const j = db.jobs.find((j) => j.id === id);
  if (j) return <Match j={j} />;
  return <Missing title="Không có yêu cầu này" />;
}
