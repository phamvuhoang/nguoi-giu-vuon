"use client";
// Các khối giao diện của thiết kế, dựng bằng Tailwind.
import { Check, CircleAlert, Info, TriangleAlert, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "cn";
import type { Tone } from "@/lib/domain/rules";
import type { Slot } from "@/lib/domain/types";

const CHIP: Record<Tone, string> = {
  "": "bg-muted text-[#3f4f45]",
  ok: "bg-secondary text-[#1c4e35]",
  wa: "bg-sun-soft text-[#6b4400]",
  bad: "bg-destructive-soft text-[#8a2c1d]",
  in: "bg-info-soft text-[#1a4a63]",
  pri: "bg-primary text-white",
};
export function Chip({ tone = "", dot, children }: { tone?: Tone; dot?: boolean; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-lg px-2.5 py-[3px] text-sm leading-tight font-medium whitespace-nowrap", CHIP[tone])}>
      {dot && <span aria-hidden className="size-[7px] rounded-full bg-current" />}
      {children}
    </span>
  );
}
export const Chips = ({ children }: { children: React.ReactNode }) => <div className="flex flex-wrap gap-1.5">{children}</div>;
export const Actions = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("flex flex-wrap gap-2.5", className)}>{children}</div>
);

type BoxProps = { title?: React.ReactNode; sub?: React.ReactNode; link?: { label: string; href: string }; tone?: "em" | "am"; plain?: boolean; children?: React.ReactNode };
export function Box({ title, sub, link, tone, plain, children }: BoxProps) {
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col gap-3.5",
        !plain && "rounded-xl border bg-card p-4 @min-[640px]/app:rounded-[18px] @min-[640px]/app:p-5",
        tone === "em" && "border-[#c4d8c5] bg-secondary",
        tone === "am" && "border-[#ebd3a0] bg-sun-soft",
      )}
    >
      {title && (
        <header className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-[19px] leading-snug font-semibold">{title}</h2>
            {sub && <p className="text-[15px] text-muted-foreground">{sub}</p>}
          </div>
          {link && (
            <Link href={link.href} className="-my-2 inline-flex min-h-11 items-center px-1 text-[15px] font-semibold whitespace-nowrap text-primary hover:underline">
              {link.label}
            </Link>
          )}
        </header>
      )}
      {children}
    </section>
  );
}

const NOTICE = {
  info: ["bg-info-soft text-[#173f54]", Info],
  warn: ["bg-sun-soft text-[#5a3b05]", TriangleAlert],
  bad: ["bg-destructive-soft text-[#7a2517]", CircleAlert],
  ok: ["bg-secondary text-[#1a4630]", Check],
  mute: ["bg-muted text-[#3f4f45]", Info],
} as const;
export function Notice({ kind = "info", title, children, actions }: { kind?: keyof typeof NOTICE; title: React.ReactNode; children?: React.ReactNode; actions?: React.ReactNode }) {
  const [cls, Icon] = NOTICE[kind];
  return (
    <div role={kind === "bad" ? "alert" : "note"} className={cn("flex items-start gap-3.5 rounded-xl px-[18px] py-4", cls)}>
      <Icon aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <b className="font-semibold">{title}</b>
        {children && <p className="text-[15.5px]">{children}</p>}
        {actions && <Actions className="mt-2 text-foreground">{actions}</Actions>}
      </div>
    </div>
  );
}

export function Empty({ title, children, actions }: { title: string; children?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2.5 rounded-[18px] border border-dashed border-[#bfc9ba] bg-card px-5 py-11 text-center">
      <svg viewBox="0 0 168 86" aria-hidden className="h-[86px] w-[168px]" fill="none" stroke="#73A66C" strokeWidth="2.4" strokeLinecap="round">
        <path d="M4 80C40 52 128 52 164 80M18 84C50 64 118 64 150 84M22 66C56 40 112 40 146 66" opacity=".65" />
        <path d="M84 46V18M84 30c-9 0-15-5-15-13 9 0 15 5 15 13Zm0-7c8 0 13-4 13-11-8 0-13 4-13 11Z" stroke="#245D40" />
      </svg>
      <h2 className="text-xl font-semibold">{title}</h2>
      {children && <p className="max-w-[50ch] text-muted-foreground">{children}</p>}
      {actions && <Actions className="mt-1.5 justify-center">{actions}</Actions>}
    </div>
  );
}

export function Skeleton() {
  return (
    <div role="status" className="grid animate-pulse gap-3.5">
      <span className="sr-only">Đang tải dữ liệu</span>
      <i className="block h-9 w-1/2 rounded-xl bg-[#e6eae0]" />
      {[0, 1, 2].map((i) => (
        <i key={i} className="block h-21 rounded-xl bg-[#e6eae0]" />
      ))}
    </div>
  );
}

/* ---- danh sách ---- */
const AVATAR = ["#245D40", "#7A4E00", "#1F5673", "#8A3B2A", "#4E5F2B", "#5A4478", "#2F6B6B"];
export function Avatar({ name }: { name: string }) {
  const words = name.trim().split(" ");
  const hash = [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0);
  return (
    <span aria-hidden className="flex size-[46px] shrink-0 items-center justify-center rounded-full text-[15px] font-semibold text-white" style={{ background: AVATAR[hash % AVATAR.length] }}>
      {((words.at(-2)?.[0] ?? "") + (words.at(-1)?.[0] ?? "")).toUpperCase()}
    </span>
  );
}

export function List({ children, ...box }: BoxProps) {
  return (
    <Box {...box}>
      <ul className="flex flex-col divide-y">{children}</ul>
    </Box>
  );
}

type RowProps = {
  title: React.ReactNode; sub?: React.ReactNode; icon?: LucideIcon; iconTone?: Tone; avatar?: string; thumb?: React.ReactNode;
  chips?: React.ReactNode; value?: React.ReactNode; actions?: React.ReactNode; href?: string; onClick?: () => void;
};
export function Row({ title, sub, icon: Icon, iconTone, avatar, thumb, chips, value, actions, href, onClick }: RowProps) {
  const body = (
    <>
      {avatar && <Avatar name={avatar} />}
      {Icon && (
        <span className={cn("flex size-[46px] shrink-0 items-center justify-center rounded-[13px] bg-secondary text-primary", iconTone === "wa" && "bg-sun-soft text-warn", iconTone === "bad" && "bg-destructive-soft text-destructive")}>
          <Icon aria-hidden className="size-5" />
        </span>
      )}
      {thumb && <span className="h-[60px] w-[76px] shrink-0 overflow-hidden rounded-[11px]">{thumb}</span>}
      <span className="flex min-w-0 flex-1 flex-col gap-[3px] text-left">
        <span className="leading-snug font-semibold wrap-anywhere group-hover:text-primary">{title}</span>
        {sub && <span className="text-[15px] leading-snug wrap-anywhere text-muted-foreground">{sub}</span>}
        {chips && <span className="flex flex-wrap gap-1.5">{chips}</span>}
      </span>
    </>
  );
  const main = "flex min-h-11 min-w-0 flex-1 basis-full items-center gap-3.5 @min-[640px]/app:basis-0";
  return (
    <li className="flex flex-wrap items-center gap-x-3.5 gap-y-2 py-3 first:pt-0.5 last:pb-0.5">
      {href ? (
        <Link href={href} className={cn(main, "group")}>{body}</Link>
      ) : onClick ? (
        <button type="button" onClick={onClick} className={cn(main, "group")}>{body}</button>
      ) : (
        <div className={main}>{body}</div>
      )}
      {(value || actions) && (
        <div className="flex w-full flex-wrap items-center gap-2 pl-[60px] @min-[640px]/app:w-auto @min-[640px]/app:justify-end @min-[640px]/app:pl-0">
          {value && <span className="font-semibold tabular-nums">{value}</span>}
          {actions}
        </div>
      )}
    </li>
  );
}

/* ---- các khối dữ liệu ---- */
export function KV({ title, items, actions }: { title?: string; items: (readonly [string, React.ReactNode] | false | null | undefined | "")[]; actions?: React.ReactNode }) {
  return (
    <Box title={title}>
      <dl className="grid grid-cols-[minmax(110px,36%)_1fr]">
        {items.filter((x): x is readonly [string, React.ReactNode] => !!x).map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="border-t py-2 pr-3 text-[15px] text-muted-foreground [div:first-child>&]:border-t-0">{k}</dt>
            <dd className="border-t py-2 font-medium wrap-anywhere [div:first-child>&]:border-t-0">{v}</dd>
          </div>
        ))}
      </dl>
      {actions && <Actions>{actions}</Actions>}
    </Box>
  );
}

export function Timeline({ title, items }: { title?: string; items: { t: string; s?: string; tone?: Tone }[] }) {
  return (
    <Box title={title}>
      <ol>
        {items.map((x, i) => (
          <li key={i} className="relative pb-[18px] pl-[30px] last:pb-0 [&:last-child>i]:hidden">
            <span aria-hidden className={cn("absolute top-[7px] left-[5px] size-3 rounded-full border-[3px] border-[#aab7aa] bg-card", x.tone === "ok" && "border-primary bg-primary", x.tone === "wa" && "border-[#b97f17]", x.tone === "bad" && "rounded-[3px] border-destructive")} />
            <i aria-hidden className="absolute top-[22px] -bottom-1 left-2.5 w-0.5 bg-border" />
            <b className="block leading-snug font-semibold">{x.t}</b>
            {x.s && <span className="block text-[15px] text-muted-foreground">{x.s}</span>}
          </li>
        ))}
      </ol>
    </Box>
  );
}

export type CheckItem = { label: string; sub?: string; on: boolean; disabled?: boolean; onToggle?: () => void };
export function Checklist({ title, items, actions }: { title?: string; items: CheckItem[]; actions?: React.ReactNode }) {
  return (
    <Box title={title}>
      <ul className="divide-y">
        {items.map((x) => (
          <li key={x.label}>
            <button type="button" role="checkbox" aria-checked={x.on} disabled={x.disabled} onClick={x.onToggle} className="flex min-h-[54px] w-full items-center gap-2 text-left disabled:cursor-default">
              <span aria-hidden className="flex size-11 shrink-0 items-center justify-center">
                <span className={cn("flex size-6 items-center justify-center rounded-[7px] border-2 border-[#8b998f] text-white", x.on && "border-primary bg-primary")}>
                  {x.on && <Check className="size-4" strokeWidth={3} />}
                </span>
              </span>
              <span className={cn("min-w-0", x.on && "text-muted-foreground")}>
                {x.label}
                {x.sub && <small className="block text-sm text-muted-foreground">{x.sub}</small>}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {actions && <Actions>{actions}</Actions>}
    </Box>
  );
}

export function Cost({ items = [], total, note, actions }: { items?: [string, string][]; total: [string, string]; note?: string; actions?: React.ReactNode }) {
  return (
    <Box>
      <ul>
        {items.map(([l, v]) => (
          <li key={l} className="flex justify-between gap-3 py-2">
            <span>{l}</span>
            <b className="font-medium whitespace-nowrap tabular-nums">{v}</b>
          </li>
        ))}
        <li className={cn("flex justify-between gap-3 py-2 text-[19px] font-bold", items.length > 0 && "border-t-2 border-foreground")}>
          <span>
            {total[0]}
            {note && <small className="block text-sm font-normal text-muted-foreground">{note}</small>}
          </span>
          <b className="whitespace-nowrap tabular-nums">{total[1]}</b>
        </li>
      </ul>
      {actions && <Actions>{actions}</Actions>}
    </Box>
  );
}

/** Mỗi ô là một người cần: đội, người lẻ, điều phối giới thiệu (ĐP) hoặc còn trống. */
export function Heads({ need, slots }: { need: number; slots: Slot[] }) {
  const cells = slots.flatMap((a) => Array<Slot["k"]>(a.n).fill(a.k));
  const got = cells.length;
  const count = (k: Slot["k"]) => cells.filter((c) => c === k).length;
  return (
    <Box>
      <div role="img" aria-label={`Đã có ${got} trên ${need} người`} className="grid max-w-[640px] grid-cols-[repeat(auto-fit,minmax(44px,1fr))] gap-2">
        {Array.from({ length: Math.max(need, got) }, (_, i) => {
          const k = cells[i];
          return (
            <i key={i} className={cn("flex h-[52px] items-center justify-center rounded-xl text-sm font-semibold not-italic", k === "team" && "bg-primary text-white", k === "ind" && "bg-[#cfe0cc] text-primary-hover", k === "dis" && "bg-sun text-foreground", !k && "border-2 border-dashed border-[#a9b8a7] text-muted-foreground")}>
              {k === "team" ? "Đội" : k === "ind" ? "Lẻ" : k === "dis" ? "ĐP" : "Trống"}
            </i>
          );
        })}
      </div>
      <Chips>
        <Chip tone="ok" dot>Đã có {got}/{need}</Chip>
        <Chip tone={need > got ? "wa" : "ok"} dot>{need > got ? `Còn thiếu ${need - got}` : "Đủ người"}</Chip>
        {count("team") > 0 && <Chip>Đi theo đội {count("team")}</Chip>}
        {count("ind") > 0 && <Chip>Người lẻ {count("ind")}</Chip>}
        {count("dis") > 0 && <Chip>ĐP: điều phối giới thiệu {count("dis")}</Chip>}
      </Chips>
    </Box>
  );
}
