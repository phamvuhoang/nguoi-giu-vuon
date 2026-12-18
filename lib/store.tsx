"use client";
// Kho dữ liệu THỬ: chạy các thao tác trong lib/domain ngay trên trình duyệt, lưu ở localStorage.
// Nối Supabase thì thay tệp này bằng server action gọi cùng tên thao tác.
import { createContext, useContext, useSyncExternalStore } from "react";
import { DB_VERSION, seed } from "@/lib/demo/seed";
import { Refused } from "@/lib/domain/actions";
import { addDays, userOf, vnTime, vnToday } from "@/lib/domain/rules";
import type { Ctx, DB, User } from "@/lib/domain/types";

export type Mode = "hire" | "earn";
type Snap = { db: DB; offset: number; mode: Record<string, Mode>; me: string | null; toast: { t: string; bad: boolean; k: number } | null };

const KEY = "ngv-demo";
// phiên đăng nhập theo từng tab, để mở hai tab hai vai mà xem tương tác
const ME = "ngv-me";
let snap: Snap | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function load(): Snap {
  let saved: Partial<Snap> = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    // dữ liệu hỏng thì bỏ, làm lại từ đầu
  }
  const fresh = saved.db?.v !== DB_VERSION;
  return { db: fresh ? seed() : saved.db!, offset: fresh ? 0 : (saved.offset ?? 0), mode: saved.mode ?? {}, me: sessionStorage.getItem(ME), toast: null };
}
const get = () => (snap ??= load());

function commit(next: Snap) {
  snap = next;
  try {
    localStorage.setItem(KEY, JSON.stringify({ db: next.db, offset: next.offset, mode: next.mode }));
  } catch {
    snap = { ...next, toast: { t: "Máy hết chỗ lưu cho bản thử. Đặt lại dữ liệu thử để tiếp tục.", bad: true, k: Date.now() } };
  }
  if (next.me) sessionStorage.setItem(ME, next.me);
  else sessionStorage.removeItem(ME);
  emit();
}

function subscribe(l: () => void) {
  listeners.add(l);
  const sync = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    snap = load();
    emit();
  };
  window.addEventListener("storage", sync);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", sync);
  };
}

let timer: ReturnType<typeof setTimeout>;
export function toast(t: string, bad = false) {
  snap = { ...get(), toast: { t, bad, k: Date.now() } };
  emit();
  clearTimeout(timer);
  timer = setTimeout(() => {
    snap = { ...get(), toast: null };
    emit();
  }, 2800);
}

const today = (s: Snap) => addDays(vnToday(), s.offset);

/** Chạy một thao tác. Bị từ chối thì báo lý do và giữ nguyên dữ liệu. */
export function act<T>(fn: (db: DB, ctx: Ctx) => T, done?: string): { value: T } | null {
  const s = get();
  const db = structuredClone(s.db);
  try {
    const value = fn(db, { me: s.me ?? "", today: today(s), now: vnTime() });
    commit({ ...s, db });
    if (done) toast(done);
    return { value };
  } catch (e) {
    if (!(e instanceof Refused)) throw e;
    toast(e.message, true);
    return null;
  }
}

export const login = (id: string) => commit({ ...get(), me: id });
export const logout = () => commit({ ...get(), me: null });
export const setMode = (m: Mode) => commit({ ...get(), mode: { ...get().mode, [get().me ?? ""]: m } });
export const nextDay = () => commit({ ...get(), offset: get().offset + 1 });
export const resetDemo = () => commit({ db: seed(), offset: 0, mode: {}, me: null, toast: null });

/** null khi đang tải (máy chủ và lần vẽ đầu). */
export const useStore = () => useSyncExternalStore(subscribe, get, () => null);

export type App = {
  db: DB; me: string; user: User | null; today: string; mode: Mode; coord: boolean; home: string;
};
export function appOf(s: Snap): App {
  const user = s.me && s.db.users.some((u) => u.id === s.me) ? userOf(s.db, s.me) : null;
  const coord = user?.staff === "coord";
  const mode = s.mode[s.me ?? ""] ?? (user?.caps.includes("work") ? "earn" : "hire");
  const home = !user ? "/r" : coord ? "/r/dieu-phoi" : mode === "earn" ? "/r/viec-lam" : "/r/nha";
  return { db: s.db, me: user?.id ?? "", user, today: today(s), mode, coord, home };
}

export const AppContext = createContext<App | null>(null);
/** Chỉ dùng bên trong Shell, nơi dữ liệu đã tải xong. */
export function useApp() {
  return useContext(AppContext)!;
}
