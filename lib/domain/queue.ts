// Hàng việc của điều phối viên (R24): việc gấp xếp trên cùng.
import { AREAS, filled, nameOf, shortDate, userOf, vnd, type Tone } from "./rules.ts";
import type { DB } from "./types.ts";

export type Task = {
  pri: number; title: string; sub: string;
  kind: "incident" | "help" | "job" | "care" | "notify" | "money" | "verify";
  tone: Tone;
  href?: string; action?: string;
  help?: string; called?: string; call?: string;
};

export function queue(db: DB, today: string): Task[] {
  const out: Task[] = [];
  const prop = (id: string) => db.props.find((p) => p.id === id)!;

  for (const i of db.incidents)
    if (i.st === "open" && (i.sev === "cao" || i.asked))
      out.push({ pri: 0, title: i.t, sub: `${prop(i.prop).n} · ${i.asked ? "nhờ tìm thợ" : "rất gấp"}`, kind: "incident", tone: "bad", href: `/r/su-co/${i.id}`, action: "Xử lý" });
  for (const h of db.mhelp)
    if (h.st === "open") out.push({ pri: 1, title: h.k, sub: `${nameOf(db, h.by)}: ${h.t}`, kind: "help", tone: "wa", help: h.id });
  for (const n of db.notifs)
    if (!n.called && userOf(db, n.to).assist && !n.t.includes("đã trả công"))
      out.push({ pri: 1, title: `Gọi báo cho ${nameOf(db, n.to)}`, sub: `${n.t} · ${n.d}`, kind: "notify", tone: "wa", called: n.id, call: n.to });
  for (const [job, pays] of Object.entries(db.mpay)) {
    const j = db.jobs.find((j) => j.id === job)!;
    for (const [u, m] of Object.entries(pays))
      if (!m.ok && userOf(db, u).assist)
        out.push({ pri: 1, title: `Hỏi ${nameOf(db, u)} đã nhận tiền chưa`, sub: `${vnd(m.a)} · ${j.t} · chủ rẫy ghi đã trả ${shortDate(m.at, today)}`, kind: "money", tone: "wa", href: `/r/ghep/${job}`, action: "Mở", call: u });
  }
  const short = db.jobs
    .filter((j) => (j.st === "published" || j.st === "matching") && filled(j) < j.head)
    .sort((a, b) => Number(b.need) - Number(a.need) || a.date.localeCompare(b.date));
  for (const j of short)
    out.push({ pri: j.need ? 2 : 4, title: `Thiếu ${j.head - filled(j)} người: ${j.t}`, sub: `${AREAS[j.area]} · bắt đầu ${shortDate(j.date, today)}${j.need ? " · chủ rẫy nhờ gọi giúp" : ""}`, kind: "job", tone: j.need ? "wa" : "", href: `/r/ghep/${j.id}`, action: "Tìm người" });
  for (const r of db.mreq)
    if (r.st === "open") out.push({ pri: 3, title: `Tìm người trông ${prop(r.prop).n}`, sub: `${nameOf(db, r.by)} · ${r.freq.toLowerCase()}`, kind: "care", tone: "wa", href: `/r/ghep/${r.id}`, action: "Tìm người" });
  const pending = db.verifs.filter((v) => v.st === "pending").length;
  if (pending) out.push({ pri: 5, title: `${pending} hồ sơ chờ duyệt`, sub: "Xem ảnh giấy tờ, gọi nếu mờ", kind: "verify", tone: "", href: "/r/duyet", action: "Duyệt" });

  return out.sort((a, b) => a.pri - b.pri);
}
