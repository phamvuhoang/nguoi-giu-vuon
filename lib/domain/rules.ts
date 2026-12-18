import type { Area, DB, Freq, Job, JobStatus, Sev, User, Ver } from "./types.ts";

export const VISIT_PRICE = 60_000;
export const VISITS_PER_28_DAYS: Record<Freq, number> = { "Mỗi tháng": 1, "Hai tuần một lần": 2, "Mỗi tuần": 4 };
export const CHECKS = ["Cổng, khoá và hàng rào", "Cửa nhà kho", "Đồng hồ điện, nước", "Tình trạng cây trồng", "Dấu hiệu bất thường quanh vườn"];
export const SKILLS = ["Hái cà phê", "Làm cỏ", "Thăm vườn định kỳ"];
export const HELP_KINDS = ["Người làm không đến", "Chưa trả đủ tiền", "Công ghi chưa đúng", "Thấy không an toàn", "Chuyện khác"];
export const INCIDENT_KINDS = ["Hàng rào hỏng", "Cửa, khoá bị phá", "Rò nước, mất điện", "Cây gãy, sâu bệnh", "Dấu người lạ"];
export const PERKS = ["Cơm trưa", "Đưa đón", "Chỗ nghỉ lại"];
export const AREAS: Record<Area, string> = { td: "Tân Hà Lâm Hà", pt: "Phúc Thọ Lâm Hà" };

export type Tone = "" | "ok" | "wa" | "bad" | "in" | "pri";
export const VER: Record<Ver, [string, Tone]> = { none: ["Chưa xác minh", ""], pending: ["Đang chờ duyệt", "wa"], approved: ["Đã xác minh", "ok"], rejected: ["Bị từ chối", "bad"] };
export const SEVERITY: Record<Sev, [string, Tone]> = { thap: ["Nhẹ", "in"], vua: ["Cần xử lý sớm", "wa"], cao: ["Nghiêm trọng", "bad"] };
export const JOB_STATUS: Record<JobStatus, [string, Tone]> = {
  published: ["Đã đăng", "in"], matching: ["Đang ghép người", "wa"], confirmed: ["Đã chốt người", "ok"],
  in_progress: ["Đang làm", "pri"], accepted: ["Đã chốt công", "ok"], completed: ["Đã trả đủ", "ok"], cancelled: ["Đã huỷ", "bad"],
};

/* ---- tiền và ngày ---- */
const group = (n: number) => String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
export const num = (n: number) => (n < 0 ? "−" : "") + group(n);
export const vnd = (n: number) => num(n) + "\u00a0đ";

const WEEKDAYS = ["CN", "Th\u00a02", "Th\u00a03", "Th\u00a04", "Th\u00a05", "Th\u00a06", "Th\u00a07"];
const utc = (s: string) => new Date(s + "T00:00:00Z");
export const addDays = (s: string, n: number) => new Date(utc(s).getTime() + n * 86_400_000).toISOString().slice(0, 10);
const dm = (s: string) => s.slice(8, 10) + "/" + s.slice(5, 7);
export const fullDate = (s: string) => dm(s) + "/" + s.slice(0, 4);
export const shortDate = (s: string, today: string) => (s === today ? "Hôm nay" : WEEKDAYS[utc(s).getUTCDay()]) + ",\u00a0" + dm(s);
/** Ngày hiện tại theo giờ Việt Nam, dạng 2026-12-21. */
export const vnToday = (at = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(at);
export const vnTime = (at = new Date()) => new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(at);

/* ---- người ---- */
export const maskPhone = (p: string) => p.slice(0, 2) + "•• ••• " + p.slice(-3);
export const lastName = (n: string) => n.trim().split(" ").at(-1) ?? n;
export const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
export const userOf = (db: DB, id: string): User =>
  db.users.find((u) => u.id === id) ?? { id, n: "Người dùng", phone: "", area: "td", ver: "none", caps: [], skill: [], on: false, jobs: 0 };
export const nameOf = (db: DB, id: string) => userOf(db, id).n;
export const isCoord = (db: DB, id: string) => userOf(db, id).staff === "coord";
export const coordinator = (db: DB) => db.users.find((u) => u.staff === "coord");

/* ---- đợt hái ---- */
export const filled = (j: Job) => j.asg.reduce((t, a) => t + a.n, 0);
export const jobWorkers = (j: Job) => j.asg.flatMap((a) => a.ids);
export const onJob = (j: Job, u: string) => j.asg.some((a) => a.u === u || a.ids.includes(u));
export const jobDays = (j: Job) => Array.from({ length: j.days }, (_, i) => addDays(j.date, i));
export const daysWorked = (j: Job, u: string) => (j.att[u] ?? []).filter((x) => x === 1).length;
export const dayPay = (j: Job, u: string) => daysWorked(j, u) * j.amt;
/** Một ngày được tính đã ghi khi mọi người trong đợt có giá trị 1 hoặc 0. */
export const dayDone = (j: Job, i: number) => jobWorkers(j).length > 0 && jobWorkers(j).every((u) => j.att[u]?.[i] === 0 || j.att[u]?.[i] === 1);
export const daysDone = (j: Job) => jobDays(j).filter((_, i) => dayDone(j, i)).length;
/** Dự tính trước khi chốt, số thật sau khi chốt. */
export const jobTotal = (j: Job) => (j.st === "accepted" || j.st === "completed" ? j.total : j.head * j.amt * j.days);

/** Bận nếu tự đánh dấu, hoặc đang ở đợt hái khác trùng ngày. */
export function isBusy(db: DB, u: string, date: string, days = 1, exceptJob?: string) {
  const want = Array.from({ length: days }, (_, i) => addDays(date, i));
  return (
    want.some((d) => db.avail[u]?.includes(d)) ||
    db.jobs.some((j) => j.id !== exceptJob && ["matching", "confirmed", "in_progress"].includes(j.st) && onJob(j, u) && jobDays(j).some((d) => want.includes(d)))
  );
}

/** Người trông vườn phù hợp: đã xác minh, biết trông vườn; cùng khu vực đứng trước. */
// ponytail: "gần hơn" = cùng khu vực; cần toạ độ vườn và người làm mới xếp theo km được.
export const carers = (db: DB, area: Area) =>
  db.users
    .filter((u) => !u.staff && u.ver === "approved" && u.on && u.skill.includes("Thăm vườn định kỳ"))
    .sort((a, b) => Number(b.area === area) - Number(a.area === area) || b.jobs - a.jobs);

/** Người hái gợi ý cho điều phối viên: rảnh trước, rồi nhiều việc đã làm hơn. */
export const pickers = (db: DB, j: Job) =>
  db.users
    .filter((u) => !u.staff && u.ver === "approved" && u.on && u.caps.includes("work") && u.skill.includes("Hái cà phê") && u.id !== j.owner && !onJob(j, u.id))
    .map((u) => ({ u, busy: isBusy(db, u.id, j.date, j.days, j.id) }))
    .sort((a, b) => Number(a.busy) - Number(b.busy) || b.u.jobs - a.u.jobs);

/** Đợt hái còn nhận người mà `me` có thể xin làm. */
export const openJobs = (db: DB, me: string) =>
  db.jobs.filter((j) => (j.st === "published" || j.st === "matching") && filled(j) < j.head && j.owner !== me && !onJob(j, me));
