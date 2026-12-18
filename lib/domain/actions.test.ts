// Hai luồng nghiệm thu và các trường hợp biên trong tài liệu bàn giao.
import assert from "node:assert/strict";
import { test } from "node:test";
import { seed } from "../demo/seed.ts";
import * as A from "./actions.ts";
import { addDays, dayDone, filled, jobWorkers, maskPhone, vnToday, vnd } from "./rules.ts";
import type { Ctx, DB } from "./types.ts";

const T = "2026-12-18";
const as = (me: string, today = T): Ctx => ({ me, today, now: "08:00" });
const owner = as("u_owner"), farmer = as("u_farmer"), coord = as("u_coord"), carer = as("u_carer"), leader = as("u_leader"), picker = as("u_picker");
const refused = (fn: () => unknown) => assert.throws(fn, A.Refused);
const job = (db: DB, id: string) => db.jobs.find((j) => j.id === id)!;
const post = (db: DB, head = 4) => A.createJob(db, farmer, { prop: "V-2", head, days: 2, date: T, amt: 350_000 });

test("luồng trông vườn, 6 bước", () => {
  const db = seed();
  A.mCareAsk(db, owner, { prop: "V-1", freq: "Mỗi tuần" });
  const req = db.mreq[0];
  assert.equal(req.st, "open");

  A.mCare(db, coord, { prop: "V-1", freq: "Mỗi tuần", care: "u_carer", req: req.id });
  assert.equal(db.subs[0].st, "active");
  assert.equal(db.subs[0].pr, 240_000);
  assert.deepEqual(db.visits.map((v) => v.date), [T, addDays(T, 7), addDays(T, 14), addDays(T, 21)]);
  assert.ok(db.notifs.some((n) => n.to === "u_owner") && db.notifs.some((n) => n.to === "u_carer"));

  const visit = db.visits[0].id;
  A.incident(db, carer, { visit, t: "Hàng rào hỏng", sev: "vua" });
  const inc = db.incidents[0];
  assert.ok(db.notifs.some((n) => n.to === "u_owner" && n.t.startsWith("Sự cố")));

  for (let i = 0; i < 4; i++) A.vTick(db, carer, visit, i);
  A.vPhoto(db, carer, visit, "x");
  refused(() => A.vSubmit(db, carer, visit, "")); // thiếu một mục
  A.vTick(db, carer, visit, 4);
  db.visits[0].photos = [];
  refused(() => A.vSubmit(db, carer, visit, "")); // thiếu ảnh
  A.vPhoto(db, carer, visit, "x");
  A.vSubmit(db, carer, visit, "");
  assert.equal(db.visits[0].done, true);

  A.incAct(db, owner, inc.id, "coord");
  assert.equal(db.incidents[0].asked, true);
  A.mFix(db, coord, inc.id, "Dựng lại trụ rào");
  assert.equal(db.incidents[0].st, "closed");
  assert.ok(db.notifs.some((n) => n.to === "u_owner" && n.t === "Sự cố đã xử lý xong"));
});

test("luồng đợt hái, 7 bước", () => {
  const db = seed();
  const id = post(db);
  assert.equal(job(db, id).head * job(db, id).days * job(db, id).amt, 2_800_000);

  A.apply(db, leader, id, 3);
  assert.equal(job(db, id).st, "matching");
  A.accept(db, farmer, id, job(db, id).quotes[0].id);
  A.mNeed(db, farmer, id);
  assert.equal(filled(job(db, id)), 3);

  A.dispatch(db, coord, id, "u_picker");
  assert.equal(job(db, id).st, "confirmed");

  refused(() => A.roll(db, farmer, id, 1)); // ngày chưa tới
  const next = as("u_farmer", addDays(T, 1));
  A.roll(db, next, id, 0);
  refused(() => A.mClose(db, next, id)); // còn ngày chưa ghi
  A.roll(db, next, id, 1);
  A.mClose(db, next, id);
  assert.equal(job(db, id).total, 2_800_000);

  A.mPaid(db, next, id, ["u_leader", "u_m1", "u_m2"]);
  A.mPaid(db, next, id, ["u_picker"]);
  assert.equal(job(db, id).st, "completed");

  A.mGot(db, picker, id);
  assert.equal(db.mpay[id].u_picker.ok, true);
  refused(() => A.mGot(db, picker, id));
});

test("chưa xác minh thì không xin làm được", () => {
  const db = seed();
  const id = post(db);
  refused(() => A.apply(db, as("u_new"), id));
});

test("chỉ chốt số chỗ còn lại, hết chỗ thì vào danh sách chờ", () => {
  const db = seed();
  const id = post(db, 2);
  A.apply(db, picker, id);
  A.apply(db, carer, id);
  A.apply(db, leader, id, 2);
  const q = () => job(db, id).quotes;
  A.accept(db, farmer, id, q()[0].id);
  A.accept(db, farmer, id, q()[2].id); // đội 2 người, còn 1 chỗ
  assert.equal(filled(job(db, id)), 2);
  assert.equal(job(db, id).asg[1].ids.length, 1);
  assert.equal(A.accept(db, farmer, id, q()[1].id), "wait");
});

test("báo không đi được: mất chỗ, đợt về đang ghép", () => {
  const db = seed();
  const id = post(db, 1);
  A.apply(db, picker, id);
  A.accept(db, farmer, id, job(db, id).quotes[0].id);
  refused(() => A.mNoGo(db, as("u_carer"), id, "Ốm"));
  A.mNoGo(db, picker, id, "Ốm");
  assert.deepEqual([filled(job(db, id)), job(db, id).st, job(db, id).need], [0, "matching", true]);
});

test("nghỉ ngày ghi 0 công; đã trả một người thì không mở lại sổ", () => {
  const db = seed();
  const id = post(db, 2);
  A.apply(db, picker, id);
  A.apply(db, carer, id);
  job(db, id).quotes.forEach((q) => A.accept(db, farmer, id, q.id));
  const d2 = as("u_farmer", addDays(T, 1));
  A.closeDay(db, d2, id, 0);
  assert.ok(dayDone(job(db, id), 0));
  A.roll(db, d2, id, 1);
  A.mClose(db, d2, id);
  assert.equal(job(db, id).total, 2 * 350_000);
  A.mOpen(db, d2, id);
  A.mClose(db, d2, id);
  A.mPaid(db, d2, id, [jobWorkers(job(db, id))[0]]);
  refused(() => A.mOpen(db, d2, id));
});

test("đổi người trông: hợp đồng cũ huỷ, lượt chưa làm chuyển sang người mới", () => {
  const db = seed();
  A.mCare(db, owner, { prop: "V-1", freq: "Mỗi tuần", care: "u_carer" });
  A.mCare(db, owner, { prop: "V-1", freq: "Mỗi tháng", care: "u_picker" });
  assert.deepEqual(db.subs.map((s) => s.st), ["active", "cancelled"]);
  assert.deepEqual(db.visits.map((v) => v.by), ["u_picker"]);
});

test("đăng ký hộ: tạo người, vườn, đợt hái bật need, ghi nhật ký; gọi báo và ghi thay", () => {
  const db = seed();
  const f = { n: "Lê Thị Bảy", phone: "0000000050", area: "td" as const, need: "pick" as const, ok: true, road: "Sau nhà thờ", head: 1, days: 1, date: T, amt: 300_000, freq: "Mỗi tuần" as const };
  refused(() => A.assistReg(db, coord, { ...f, ok: false }));
  refused(() => A.assistReg(db, farmer, f));
  const { u, ref } = A.assistReg(db, coord, f);
  assert.equal(job(db, ref!).need, true);
  assert.ok(db.audit.some((a) => a.ref === u));

  A.dispatch(db, coord, ref!, "u_picker");
  const n = db.notifs.find((n) => n.to === u)!;
  A.mCalled(db, coord, n.id);
  assert.ok(n.called);

  A.roll(db, as(u), ref!, 0);
  A.mClose(db, as(u), ref!);
  A.mPaid(db, as(u), ref!, ["u_picker"]);
  A.mGotFor(db, coord, ref!, "u_picker");
  assert.equal(db.mpay[ref!].u_picker.byCo, "u_coord");
});

test("duyệt hồ sơ xong thì xoá ảnh giấy tờ", () => {
  const db = seed();
  A.verSend(db, as("u_new"), ["a", "b", "c"]);
  refused(() => A.verify(db, farmer, db.verifs[0].id, true));
  A.verify(db, coord, db.verifs[0].id, true);
  assert.deepEqual(db.verifs[0].docs, []);
  assert.equal(db.users.find((u) => u.id === "u_new")!.ver, "approved");
});

test("người ngoài không sửa được dữ liệu của người khác", () => {
  const db = seed();
  const id = post(db);
  refused(() => A.cancelJob(db, owner, id));
  refused(() => A.mCareAsk(db, farmer, { prop: "V-1", freq: "Mỗi tuần" }));
  refused(() => A.dispatch(db, farmer, id, "u_picker"));
});

test("định dạng", () => {
  assert.equal(vnd(350000), "350.000\u00a0đ");
  assert.equal(maskPhone("0912345154"), "09•• ••• 154");
  assert.equal(vnToday(new Date("2026-12-17T18:30:00Z")), "2026-12-18"); // giờ Việt Nam
});
