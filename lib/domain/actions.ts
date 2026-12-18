// Mọi thao tác làm đổi dữ liệu, đặt tên theo bảng "Thao tác phía máy chủ".
// Quyền và điều kiện kiểm ở đây (bản thật chạy ở máy chủ); giao diện chỉ ẩn nút cho dễ dùng.
import {
  AREAS, CHECKS, VISITS_PER_28_DAYS, VISIT_PRICE, addDays, coordinator, dayDone, dayPay,
  daysWorked, filled, isCoord, jobDays, jobWorkers, nameOf, onJob, userOf, vnd,
} from "./rules.ts";
import type { Area, Ctx, DB, Freq, Job, Sev } from "./types.ts";

export class Refused extends Error {}
function must(ok: unknown, why: string): asserts ok {
  if (!ok) throw new Refused(why);
}
function found<T>(x: T | undefined | null, why = "Mục này không còn."): T {
  must(x, why);
  return x as T;
}

const nid = (db: DB, p: string) => `${p}-${++db.seq}`;
const stamp = (c: Ctx) => `${c.today} ${c.now}`;

function notify(db: DB, c: Ctx, to: string | undefined, t: string, d: string, go: string) {
  if (to) db.notifs.unshift({ id: nid(db, "N"), to, t, d, go, un: true, at: stamp(c) });
}
const tellCoord = (db: DB, c: Ctx, t: string, d: string, go: string) => notify(db, c, coordinator(db)?.id, t, d, go);
const audit = (db: DB, c: Ctx, a: string, ref: string) => db.audit.unshift({ at: stamp(c), who: nameOf(db, c.me), a, ref });

const jobOf = (db: DB, id: string) => found(db.jobs.find((j) => j.id === id), "Không có đợt hái này.");
const propOf = (db: DB, id: string) => found(db.props.find((p) => p.id === id), "Không có vườn này.");
function ownJob(db: DB, c: Ctx, id: string) {
  const j = jobOf(db, id);
  must(j.owner === c.me, "Chỉ chủ rẫy làm được việc này.");
  return j;
}
const needCoord = (db: DB, c: Ctx) => must(isCoord(db, c.me), "Chỉ điều phối viên làm được việc này.");
const signedIn = (db: DB, c: Ctx) => must(db.users.some((u) => u.id === c.me), "Bạn cần đăng nhập.");

/* ---- tài khoản ---- */
export function register(db: DB, c: Ctx, f: { n: string; phone: string; area: Area; need: "care" | "pick" | "work" }) {
  must(f.n.trim(), "Cần có tên.");
  must(/^\d{10}$/.test(f.phone), "Số điện thoại cần đủ 10 số.");
  must(f.area in AREAS, "Chỉ nhận Tân Hà và Phúc Thọ.");
  must(!db.users.some((u) => u.phone === f.phone), "Số này đã đăng ký.");
  const id = nid(db, "u");
  db.users.push({ id, n: f.n.trim(), phone: f.phone, area: f.area, ver: "none", caps: f.need === "work" ? ["work"] : ["hire"], skill: f.need === "work" ? ["Hái cà phê"] : [], on: true, jobs: 0, consent: { how: "Bấm đồng ý trên ứng dụng", at: stamp(c), by: f.n.trim() } });
  return id;
}
export function meSet(db: DB, c: Ctx, f: { on?: boolean; skill?: string[] }) {
  signedIn(db, c);
  const u = userOf(db, c.me);
  if (f.on !== undefined) u.on = f.on;
  if (f.skill) u.skill = f.skill;
}
export function avail(db: DB, c: Ctx, day: string) {
  signedIn(db, c);
  must(day >= c.today, "Ngày này đã qua.");
  const a = db.avail[c.me] ?? [];
  db.avail[c.me] = a.includes(day) ? a.filter((d) => d !== day) : [...a, day];
}
export function mSeen(db: DB, c: Ctx, id?: string) {
  db.notifs.filter((n) => n.to === c.me && (!id || n.id === id)).forEach((n) => (n.un = false));
}

/* ---- xác minh ---- */
export function verSend(db: DB, c: Ctx, docs: string[]) {
  signedIn(db, c);
  must(docs.length >= 3, "Cần đủ ba ảnh.");
  const u = userOf(db, c.me);
  must(u.ver === "none" || u.ver === "rejected", "Hồ sơ đã gửi rồi.");
  u.ver = "pending";
  db.verifs.unshift({ id: nid(db, "XM"), u: c.me, docs, st: "pending", at: c.today, area: u.area });
  tellCoord(db, c, "Hồ sơ xác minh mới", u.n, "/r/duyet");
}
export function viewDocs(db: DB, c: Ctx, ids: string[]) {
  needCoord(db, c);
  // mở lại trong cùng phút thì không ghi thêm
  ids.filter((id) => !db.audit.some((a) => a.ref === id && a.a === "Xem ảnh giấy tờ" && a.at === stamp(c)))
    .forEach((id) => audit(db, c, "Xem ảnh giấy tờ", id));
}
export function verify(db: DB, c: Ctx, id: string, ok: boolean, why?: string) {
  needCoord(db, c);
  const v = found(db.verifs.find((v) => v.id === id));
  must(v.st === "pending", "Hồ sơ này đã duyệt rồi.");
  must(ok || why, "Cần ghi lý do chụp lại.");
  v.st = ok ? "approved" : "rejected";
  v.why = why;
  v.docs = []; // duyệt xong xoá ảnh, chỉ giữ kết quả
  userOf(db, v.u).ver = v.st;
  audit(db, c, `${ok ? "Duyệt" : "Từ chối"} xác minh của ${nameOf(db, v.u)}${why ? ", " + why : ""}`, id);
  notify(db, c, v.u, ok ? "Hồ sơ đã được xác minh" : "Hồ sơ cần chụp lại", why ?? "Danh tính", "/r/xac-minh");
}

/* ---- vườn và trông vườn ---- */
type NewProp = { n: string; area: Area; m2: number; trees?: string; road: string; notes?: string };
function newProp(db: DB, owner: string, f: NewProp) {
  must(f.n.trim() && f.m2 > 0 && f.road.trim(), "Cần tên vườn, diện tích và đường vào.");
  must(f.area in AREAS, "Chỉ nhận Tân Hà và Phúc Thọ.");
  const id = nid(db, "V");
  db.props.push({ id, owner, n: f.n.trim(), area: f.area, m2: f.m2, trees: f.trees ?? "", road: f.road.trim(), notes: f.notes ?? "", care: null });
  return id;
}
export function addProperty(db: DB, c: Ctx, f: NewProp & { owner?: string }) {
  signedIn(db, c);
  if (f.owner && f.owner !== c.me) needCoord(db, c);
  return newProp(db, f.owner ?? c.me, f);
}
export function mCareAsk(db: DB, c: Ctx, f: { prop: string; freq: Freq; forUser?: string }) {
  const p = propOf(db, f.prop);
  const by = f.forUser ?? c.me;
  if (by !== c.me) needCoord(db, c);
  must(p.owner === by, "Chỉ chủ vườn nhờ trông được.");
  must(!db.mreq.some((r) => r.prop === p.id && r.st === "open"), "Vườn này đang chờ điều phối viên tìm người.");
  const id = nid(db, "MR");
  db.mreq.unshift({ id, prop: p.id, by, freq: f.freq, st: "open", at: c.today });
  tellCoord(db, c, "Cần tìm người trông vườn", p.n, `/r/ghep/${id}`);
  return id;
}
export function mCare(db: DB, c: Ctx, f: { prop: string; freq: Freq; care: string; req?: string }) {
  const p = propOf(db, f.prop);
  must(p.owner === c.me || isCoord(db, c.me), "Chỉ chủ vườn hoặc điều phối viên giao được.");
  const carer = userOf(db, f.care);
  must(carer.ver === "approved" && carer.area in AREAS && f.care !== p.owner, "Người trông phải đã xác minh và ở trong vùng.");
  const n = VISITS_PER_28_DAYS[f.freq];
  // đóng yêu cầu đang mở dù chủ tự chọn hay điều phối viên giao
  db.mreq.filter((r) => r.prop === p.id && r.st === "open").forEach((r) => Object.assign(r, { st: "done", who: f.care }));
  db.subs.filter((s) => s.prop === p.id).forEach((s) => (s.st = "cancelled"));
  const id = nid(db, "GC");
  db.subs.unshift({ id, prop: p.id, owner: p.owner, care: f.care, freq: f.freq, pr: VISIT_PRICE * n, st: "active" });
  p.care = f.care;
  db.visits = db.visits.filter((v) => v.prop !== p.id || v.done);
  const visits = Array.from({ length: n }, (_, i) => ({ id: nid(db, "TV"), prop: p.id, by: f.care, date: addDays(c.today, Math.round((i * 28) / n)), time: "15:00", done: false, check: CHECKS.map(() => false), photos: [] as string[], note: "" }));
  db.visits.push(...visits);
  notify(db, c, f.care, "Bạn được giao trông vườn", `${p.n} · ${f.freq.toLowerCase()}`, `/r/tham/${visits[0].id}`);
  if (c.me !== p.owner) notify(db, c, p.owner, "Đã có người trông vườn", `${carer.n} · ${p.n}`, `/r/vuon/${p.id}`);
  audit(db, c, `Giao ${carer.n} trông ${p.n}`, id);
  return id;
}
function openVisit(db: DB, c: Ctx, id: string) {
  const v = found(db.visits.find((v) => v.id === id), "Lịch ghé đã được đổi.");
  must(v.by === c.me, "Chỉ người được giao làm được.");
  must(!v.done, "Lượt ghé này đã gửi rồi.");
  return v;
}
export function vTick(db: DB, c: Ctx, id: string, i: number) {
  const v = openVisit(db, c, id);
  must(i >= 0 && i < v.check.length, "Không có mục này.");
  v.check[i] = !v.check[i];
}
export function vPhoto(db: DB, c: Ctx, id: string, photo: string) {
  openVisit(db, c, id).photos.push(photo);
}
export function vSubmit(db: DB, c: Ctx, id: string, note: string) {
  const v = openVisit(db, c, id);
  must(v.check.every(Boolean), "Còn mục chưa xem.");
  must(v.photos.length, "Chụp ít nhất một ảnh.");
  Object.assign(v, { done: true, note: note.trim() || "Không có gì lạ.", date: c.today, time: c.now });
  const p = propOf(db, v.prop);
  notify(db, c, p.owner, "Báo cáo ghé vườn mới", p.n, `/r/bao-cao/${id}`);
}

/* ---- sự cố ---- */
export function incident(db: DB, c: Ctx, f: { visit: string; t: string; sev: Sev; d?: string; photos?: string[] }) {
  const v = found(db.visits.find((v) => v.id === f.visit), "Không có lượt ghé này.");
  must(v.by === c.me, "Chỉ người được giao mới báo được.");
  must(f.t, "Chọn loại sự cố.");
  const p = propOf(db, v.prop);
  const id = nid(db, "SC");
  db.incidents.unshift({ id, prop: p.id, visit: v.id, by: c.me, t: f.t, sev: f.sev, st: "open", d: f.d?.trim() || f.t, photos: f.photos ?? [], at: stamp(c), asked: false, log: [{ t: "Báo sự cố", s: `${nameOf(db, c.me)} · ${c.now}`, c: "wa" }] });
  notify(db, c, p.owner, `Sự cố: ${f.t}`, p.n, `/r/su-co/${id}`);
  if (f.sev === "cao") tellCoord(db, c, "Sự cố nghiêm trọng", p.n, `/r/su-co/${id}`);
  return id;
}
const openIncident = (db: DB, id: string) => {
  const i = found(db.incidents.find((i) => i.id === id), "Không có sự cố này.");
  must(i.st === "open", "Sự cố đã đóng.");
  return i;
};
export function incAct(db: DB, c: Ctx, id: string, k: "coord" | "close") {
  const i = openIncident(db, id);
  const p = propOf(db, i.prop);
  must(p.owner === c.me, "Chỉ chủ vườn làm được.");
  const s = `${nameOf(db, c.me)} · ${c.now}`;
  if (k === "coord") {
    i.asked = true;
    i.log.push({ t: "Chuyển điều phối viên hỗ trợ", s, c: "wa" });
    tellCoord(db, c, "Chủ vườn nhờ lo sự cố", p.n, `/r/su-co/${id}`);
  } else {
    i.st = "closed";
    i.log.push({ t: "Chủ vườn đóng sự cố", s, c: "ok" });
    audit(db, c, "Đóng sự cố", id);
  }
}
export function mFix(db: DB, c: Ctx, id: string, how: string) {
  needCoord(db, c);
  const i = openIncident(db, id);
  must(how.trim(), "Ghi đã xử lý thế nào.");
  i.st = "closed";
  i.log.push({ t: `Đã xử lý: ${how.trim()}`, s: `${nameOf(db, c.me)} · ${c.now}`, c: "ok" });
  audit(db, c, "Đóng sự cố", id);
  notify(db, c, propOf(db, i.prop).owner, "Sự cố đã xử lý xong", how.trim(), `/r/su-co/${id}`);
}

/* ---- đợt hái ---- */
type NewJob = { prop: string; head: number; days: number; date: string; time?: string; amt: number; perk?: string[]; d?: string };
export function createJob(db: DB, c: Ctx, f: NewJob & { forUser?: string }) {
  signedIn(db, c);
  if (f.forUser) needCoord(db, c);
  const owner = f.forUser ?? c.me;
  const p = propOf(db, f.prop);
  must(p.owner === owner, "Vườn này không phải của người đăng.");
  must(f.date >= c.today, "Chọn từ hôm nay trở đi.");
  must(f.amt > 0, "Cần có tiền công.");
  must(Number.isInteger(f.head) && f.head >= 1 && Number.isInteger(f.days) && f.days >= 1, "Số người và số ngày phải từ 1.");
  const id = nid(db, "CV");
  db.jobs.unshift({ id, t: `Hái cà phê, ${f.head} người`, owner, prop: p.id, area: p.area, date: f.date, time: f.time ?? "06:30", days: f.days, head: f.head, amt: Math.round(f.amt), perk: f.perk ?? [], d: f.d ?? "", st: "published", need: false, total: 0, by: f.forUser ? c.me : undefined, quotes: [], asg: [], att: {} });
  if (f.forUser) audit(db, c, "Đăng việc hộ, đồng ý qua điện thoại", id);
  db.users
    .filter((u) => !u.staff && u.id !== owner && u.on && u.area === p.area && u.caps.includes("work") && u.skill.includes("Hái cà phê"))
    .forEach((u) => notify(db, c, u.id, "Có đợt hái mới trong vùng", `${AREAS[p.area]} · ${vnd(f.amt)} mỗi ngày`, `/r/viec-moi/${id}`));
  return id;
}
/** Số người tối đa một lời xin làm được gửi. */
export function maxApply(db: DB, j: Job, me: string) {
  const team = db.teams.find((t) => t.lead === me);
  const size = team ? team.members.filter((m) => m.st === "ok").length + 1 : 1;
  return Math.min(j.head - filled(j), size);
}
export function apply(db: DB, c: Ctx, id: string, n = 1, note = "") {
  const j = jobOf(db, id);
  must(userOf(db, c.me).ver === "approved", "Cần xác minh trước khi xin làm.");
  must(j.owner !== c.me && !onJob(j, c.me), "Bạn không xin được đợt này.");
  must((j.st === "published" || j.st === "matching") && filled(j) < j.head, "Đợt này đã đủ người.");
  must(!j.quotes.some((q) => q.by === c.me && q.st === "sent"), "Bạn đã xin làm rồi.");
  must(n >= 1 && n <= maxApply(db, j, c.me), "Số người xin không hợp lệ.");
  const team = n > 1 ? found(db.teams.find((t) => t.lead === c.me)) : null;
  const ids = [c.me, ...(team?.members.filter((m) => m.st === "ok").map((m) => m.u) ?? [])].slice(0, n);
  j.quotes.push({ id: nid(db, "UT"), by: c.me, n, team: team?.id ?? null, ids, note, st: "sent" });
  j.st = "matching";
  notify(db, c, j.owner, team ? "Một đội vừa xin làm" : "Có người xin làm", nameOf(db, c.me) + (team ? ` · ${n} người` : ""), `/r/dot-hai/${id}`);
}
const sentQuote = (j: Job, qid: string) => {
  const q = found(j.quotes.find((q) => q.id === qid));
  must(q.st === "sent", "Lời xin này không còn chờ.");
  return q;
};
export function withdraw(db: DB, c: Ctx, id: string, qid: string) {
  const q = sentQuote(jobOf(db, id), qid);
  must(q.by === c.me, "Chỉ người xin rút được.");
  q.st = "withdrawn";
}
export function accept(db: DB, c: Ctx, id: string, qid: string): "ok" | "wait" {
  const j = ownJob(db, c, id);
  const q = sentQuote(j, qid);
  must(j.st === "published" || j.st === "matching" || j.st === "confirmed", "Đợt này không nhận thêm người.");
  const n = Math.min(j.head - filled(j), q.n);
  if (n <= 0) {
    q.st = "wait";
    return "wait";
  }
  q.st = "accepted";
  j.asg.push({ u: q.by, team: q.team, n, k: q.team ? "team" : "ind", ids: q.ids.slice(0, n) });
  if (filled(j) >= j.head) j.st = "confirmed";
  notify(db, c, q.by, "Bạn được chọn", j.t, `/r/cong/${id}`);
  return "ok";
}
export function reject(db: DB, c: Ctx, id: string, qid: string) {
  const j = ownJob(db, c, id);
  const q = sentQuote(j, qid);
  q.st = "declined";
  notify(db, c, q.by, "Chưa phù hợp lần này", j.t, "/r/viec-lam");
}
export function mNeed(db: DB, c: Ctx, id: string) {
  const j = ownJob(db, c, id);
  must((j.st === "published" || j.st === "matching") && filled(j) < j.head, "Đợt này không còn thiếu người.");
  j.need = true;
  tellCoord(db, c, `Đợt hái cần thêm ${j.head - filled(j)} người`, j.t, `/r/ghep/${id}`);
}
export function dispatch(db: DB, c: Ctx, id: string, u: string) {
  needCoord(db, c);
  const j = jobOf(db, id);
  must(["published", "matching", "confirmed", "in_progress"].includes(j.st), "Đợt này không nhận thêm người.");
  must(filled(j) < j.head, "Đã đủ người.");
  must(userOf(db, u).ver === "approved" && !onJob(j, u) && u !== j.owner, "Người này không nhận được đợt này.");
  j.asg.push({ u, team: null, n: 1, k: "dis", ids: [u] });
  j.quotes.filter((q) => q.by === u && q.st === "sent").forEach((q) => (q.st = "accepted"));
  if (filled(j) >= j.head && j.st !== "in_progress") j.st = "confirmed";
  audit(db, c, `Điều ${nameOf(db, u)} vào đợt hái`, id);
  notify(db, c, j.owner, "Có thêm người", `${nameOf(db, u)} do điều phối viên giới thiệu`, `/r/dot-hai/${id}`);
  notify(db, c, u, "Bạn được chọn", j.t, `/r/cong/${id}`);
}
/** Người tự xin (không áp cho thành viên đội) báo không đi được trước khi đợt bắt đầu. */
export const canNoGo = (j: Job, me: string) => j.asg.some((a) => a.u === me) && (j.st === "matching" || j.st === "confirmed");
export function mNoGo(db: DB, c: Ctx, id: string, why: string) {
  const j = jobOf(db, id);
  must(canNoGo(j, c.me), "Đợt đã bắt đầu hoặc bạn không tự xin đợt này.");
  j.asg = j.asg.filter((a) => a.u !== c.me);
  j.need = true;
  j.st = "matching";
  notify(db, c, j.owner, `${nameOf(db, c.me)} không đi được`, why, `/r/dot-hai/${id}`);
  tellCoord(db, c, "Cần người thay gấp", j.t, `/r/ghep/${id}`);
}
export function cancelJob(db: DB, c: Ctx, id: string) {
  const j = ownJob(db, c, id);
  must(["published", "matching", "confirmed", "in_progress"].includes(j.st), "Đợt đã chốt công thì không huỷ được.");
  j.st = "cancelled";
  new Set([...jobWorkers(j), ...j.quotes.filter((q) => q.st === "sent" || q.st === "wait").map((q) => q.by)]).forEach((u) =>
    notify(db, c, u, "Đợt hái đã huỷ", j.t, "/r/viec-lam"),
  );
}

/* ---- sổ công ---- */
function openBook(db: DB, c: Ctx, id: string, i: number) {
  const j = ownJob(db, c, id);
  must(j.st === "confirmed" || j.st === "in_progress", "Sổ công chưa mở hoặc đã chốt.");
  must(i >= 0 && i < j.days, "Không có ngày này.");
  must(jobDays(j)[i] <= c.today, "Ngày này chưa tới.");
  must(jobWorkers(j).length, "Chưa có ai để chấm công.");
  return j;
}
function mark(j: Job, u: string, i: number, v: 0 | 1) {
  j.att[u] ??= Array(j.days).fill(null);
  j.att[u][i] = v;
  j.st = "in_progress";
}
export function att(db: DB, c: Ctx, id: string, u: string, i: number) {
  const j = openBook(db, c, id, i);
  must(jobWorkers(j).includes(u), "Người này không ở trong đợt.");
  mark(j, u, i, j.att[u]?.[i] === 1 ? 0 : 1);
}
/** Cả nhóm có mặt: chỉ điền người chưa được ghi. */
export function roll(db: DB, c: Ctx, id: string, i: number) {
  const j = openBook(db, c, id, i);
  jobWorkers(j).filter((u) => j.att[u]?.[i] == null).forEach((u) => mark(j, u, i, 1));
}
/** Ghi xong ngày: ai chưa đánh dấu là vắng. */
export function closeDay(db: DB, c: Ctx, id: string, i: number) {
  const j = openBook(db, c, id, i);
  jobWorkers(j).filter((u) => j.att[u]?.[i] == null).forEach((u) => mark(j, u, i, 0));
}
export function mClose(db: DB, c: Ctx, id: string) {
  const j = ownJob(db, c, id);
  must(j.st === "confirmed" || j.st === "in_progress", "Đợt này không chốt được.");
  must(jobDays(j).every((_, i) => dayDone(j, i)), "Còn ngày chưa ghi.");
  j.st = "accepted";
  j.total = jobWorkers(j).reduce((t, u) => t + dayPay(j, u), 0);
  audit(db, c, `Chốt công ${vnd(j.total)}`, id);
  jobWorkers(j).forEach((u) => notify(db, c, u, `Đã chốt công: ${daysWorked(j, u)} công`, `${vnd(dayPay(j, u))} · ${j.t}`, `/r/cong/${id}`));
}
export function mOpen(db: DB, c: Ctx, id: string) {
  const j = ownJob(db, c, id);
  must(j.st === "accepted" && !Object.keys(db.mpay[id] ?? {}).length, "Đã trả tiền thì không mở lại được.");
  j.st = "in_progress";
  audit(db, c, "Mở lại sổ công", id);
}

/* ---- trả công: ứng dụng chỉ ghi lại, không giữ tiền ---- */
export function mPaid(db: DB, c: Ctx, id: string, users: string[]) {
  const j = ownJob(db, c, id);
  must(j.st === "accepted", "Chốt sổ công trước.");
  const paid = (db.mpay[id] ??= {});
  users.filter((u) => jobWorkers(j).includes(u) && !paid[u]).forEach((u) => {
    const a = dayPay(j, u);
    paid[u] = { a, at: c.today, ok: false };
    audit(db, c, `Ghi đã trả ${vnd(a)} cho ${nameOf(db, u)}`, id);
    if (a) notify(db, c, u, "Chủ rẫy báo đã trả công", `${vnd(a)} · ${j.t}`, `/r/cong/${id}`);
  });
  if (jobWorkers(j).every((u) => paid[u])) {
    j.st = "completed";
    jobWorkers(j).forEach((u) => (userOf(db, u).jobs += 1));
  }
}
export function mGot(db: DB, c: Ctx, id: string) {
  const j = jobOf(db, id);
  const m = found(db.mpay[id]?.[c.me], "Chủ rẫy chưa ghi đã trả.");
  must(!m.ok, "Đã xác nhận rồi.");
  m.ok = true;
  notify(db, c, j.owner, `${nameOf(db, c.me)} đã nhận đủ tiền`, j.t, `/r/dot-hai/${id}/tra-cong`);
}
export function mGotFor(db: DB, c: Ctx, id: string, u: string) {
  needCoord(db, c);
  const j = jobOf(db, id);
  const m = found(db.mpay[id]?.[u], "Chủ rẫy chưa ghi đã trả.");
  must(!m.ok, "Đã xác nhận rồi.");
  Object.assign(m, { ok: true, byCo: c.me });
  audit(db, c, `Ghi thay ${nameOf(db, u)} đã nhận đủ ${vnd(m.a)} sau khi gọi hỏi`, id);
  db.notifs.filter((n) => n.to === u && n.t.includes("trả công")).forEach((n) => (n.called ??= stamp(c)));
  notify(db, c, j.owner, `${nameOf(db, u)} đã nhận đủ tiền`, "Điều phối viên gọi hỏi và ghi thay", `/r/dot-hai/${id}/tra-cong`);
}
export function mAgain(db: DB, c: Ctx, id: string, again: "co" | "khong") {
  const j = ownJob(db, c, id);
  must(j.st === "completed", "Trả đủ tiền công trước.");
  j.again = again;
}

/* ---- giúp đỡ ---- */
export function mHelp(db: DB, c: Ctx, f: { k: string; t: string; ref?: string }) {
  signedIn(db, c);
  must(f.k && f.t.trim(), "Cần chọn loại và kể ngắn gọn.");
  const id = nid(db, "GD");
  db.mhelp.unshift({ id, by: c.me, k: f.k, t: f.t.trim(), ref: f.ref ?? null, st: "open", at: stamp(c) });
  tellCoord(db, c, f.k, `${nameOf(db, c.me)}: ${f.t.trim()}`, "/r/dieu-phoi");
  return id;
}
/** "Công chưa đúng" ở R20: nhắn điều phối viên và báo chủ rẫy. */
export function wrongDays(db: DB, c: Ctx, id: string, t: string) {
  const j = jobOf(db, id);
  must(onJob(j, c.me), "Chỉ người trong đợt báo được.");
  mHelp(db, c, { k: "Công ghi chưa đúng", t, ref: id });
  notify(db, c, j.owner, `${nameOf(db, c.me)} nói công chưa đúng`, t, `/r/dot-hai/${id}/cham-cong`);
}
export function mHelpEnd(db: DB, c: Ctx, id: string, how: string) {
  needCoord(db, c);
  const h = found(db.mhelp.find((h) => h.id === id));
  must(how.trim(), "Ghi đã giải quyết thế nào.");
  Object.assign(h, { st: "done", how: how.trim() });
  notify(db, c, h.by, "Điều phối viên đã xử lý", how.trim(), "/r/giup-do");
}

/* ---- điều phối viên làm hộ ---- */
export type Assist = {
  n: string; phone: string; area: Area; need: "pick" | "care" | "work"; ok: boolean;
  road: string; head: number; days: number; date: string; amt: number; freq: Freq;
};
/** assistReg + mFor: đăng ký, rồi tạo vườn và đợt hái hoặc yêu cầu trông vườn. */
export function assistReg(db: DB, c: Ctx, f: Assist) {
  needCoord(db, c);
  must(f.ok, "Bà con cần đồng ý qua điện thoại.");
  must(f.n.trim(), "Cần có tên.");
  must(/^\d{10}$/.test(f.phone), "Số điện thoại cần đủ 10 số.");
  must(!db.users.some((u) => u.phone === f.phone), "Số này đã đăng ký.");
  const u = nid(db, "u");
  db.users.push({ id: u, n: f.n.trim(), phone: f.phone, area: f.area, ver: "none", caps: [f.need === "work" ? "work" : "hire"], skill: f.need === "work" ? ["Hái cà phê"] : [], on: true, jobs: 0, assist: c.me, consent: { how: "Đồng ý bằng lời qua điện thoại", at: stamp(c), by: nameOf(db, c.me) } });
  audit(db, c, `Đăng ký hộ ${f.n.trim()}, đồng ý bằng lời qua điện thoại`, u);
  if (f.need === "work") return { u, ref: null };
  // ponytail: diện tích mặc định 5.000 m² như thiết kế; thêm ô nhập khi điều phối viên cần số thật.
  const prop = newProp(db, u, { n: `${f.need === "pick" ? "Rẫy" : "Vườn"} ${f.n.trim()}`, area: f.area, m2: 5000, road: f.road });
  if (f.need === "care") return { u, ref: mCareAsk(db, c, { prop, freq: f.freq, forUser: u }) };
  const ref = createJob(db, c, { forUser: u, prop, head: f.head, days: f.days, date: f.date, amt: f.amt });
  jobOf(db, ref).need = true;
  return { u, ref };
}
export function mCalled(db: DB, c: Ctx, id: string) {
  needCoord(db, c);
  const n = found(db.notifs.find((n) => n.id === id));
  Object.assign(n, { called: stamp(c), un: false });
  audit(db, c, `Gọi báo tin cho ${nameOf(db, n.to)}: ${n.t}`, id);
}
