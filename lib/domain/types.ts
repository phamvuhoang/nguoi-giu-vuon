// Tên trường theo mã của thiết kế (xem bảng "Mô hình dữ liệu" trong tài liệu bàn giao).
export type Area = "td" | "pt";
export type Ver = "none" | "pending" | "approved" | "rejected";
export type Freq = "Mỗi tháng" | "Hai tuần một lần" | "Mỗi tuần";
export type Sev = "thap" | "vua" | "cao";
export type JobStatus =
  | "published" | "matching" | "confirmed" | "in_progress"
  | "accepted" | "completed" | "cancelled";

export type User = {
  id: string; n: string; phone: string; area: Area; ver: Ver;
  caps: ("hire" | "work" | "team")[];
  skill: string[];
  on: boolean;
  jobs: number;
  staff?: "coord";
  assist?: string;
  consent?: { how: string; at: string; by: string };
};
export type Team = { id: string; n: string; lead: string; members: { u: string; st: "invited" | "ok" }[] };
export type Prop = { id: string; n: string; owner: string; area: Area; m2: number; trees: string; road: string; notes: string; care: string | null };
export type CareRequest = { id: string; prop: string; by: string; freq: Freq; st: "open" | "done"; who?: string; at: string };
export type Sub = { id: string; prop: string; owner: string; care: string; freq: Freq; pr: number; st: "active" | "cancelled" };
export type Visit = { id: string; prop: string; by: string; date: string; time: string; done: boolean; check: boolean[]; photos: string[]; note: string };
export type LogLine = { t: string; s: string; c: "" | "ok" | "wa" | "bad" };
export type Incident = { id: string; prop: string; visit: string | null; by: string; t: string; sev: Sev; st: "open" | "closed"; d: string; photos: string[]; at: string; asked: boolean; log: LogLine[] };
export type Quote = { id: string; by: string; n: number; team: string | null; ids: string[]; note: string; st: "sent" | "accepted" | "declined" | "withdrawn" | "wait" };
export type Slot = { u: string; team: string | null; n: number; k: "ind" | "team" | "dis"; ids: string[] };
export type Job = {
  id: string; t: string; owner: string; prop: string | null; area: Area;
  date: string; time: string; days: number; head: number; amt: number;
  perk: string[]; d: string; st: JobStatus; need: boolean; total: number;
  again?: "co" | "khong"; by?: string;
  quotes: Quote[]; asg: Slot[];
  att: Record<string, (0 | 1 | null)[]>;
};
export type Pay = { a: number; at: string; ok: boolean; byCo?: string };
export type Help = { id: string; by: string; k: string; t: string; ref: string | null; st: "open" | "done"; how?: string; at: string };
export type Verif = { id: string; u: string; docs: string[]; st: "pending" | "approved" | "rejected"; why?: string; at: string; area: Area };
export type Notif = { id: string; to: string; t: string; d: string; go: string; un: boolean; at: string; called?: string };
export type Audit = { at: string; who: string; a: string; ref: string };

export type DB = {
  v: number;
  seq: number;
  users: User[]; teams: Team[]; props: Prop[]; mreq: CareRequest[]; subs: Sub[];
  visits: Visit[]; incidents: Incident[]; jobs: Job[];
  mpay: Record<string, Record<string, Pay>>;
  mhelp: Help[]; verifs: Verif[]; avail: Record<string, string[]>;
  notifs: Notif[]; audit: Audit[];
};

/** Người gọi và thời điểm gọi, do máy chủ (bản thật) cung cấp. */
export type Ctx = { me: string; today: string; now: string };
