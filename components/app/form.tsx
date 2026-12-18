"use client";
import { Mic } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/lib/store";
import { num } from "@/lib/domain/rules";
import { Actions, Box } from "./ui";

/** Giá trị biểu mẫu và lỗi theo từng ô. Lỗi gửi thì giữ nguyên nội dung đã nhập. */
export function useForm<T extends Record<string, unknown>>(initial: T) {
  const [v, setV] = useState(initial);
  const [err, setErr] = useState<Partial<Record<keyof T, string>>>({});
  return {
    v,
    err,
    set<K extends keyof T>(k: K, value: T[K]) {
      setV((old) => ({ ...old, [k]: value }));
      setErr((old) => ({ ...old, [k]: undefined }));
    },
    fail: (e: Partial<Record<keyof T, string>>) => setErr(e),
    reset: () => setV(initial),
    /** true nếu mọi ô bắt buộc đã điền. */
    require(...keys: (keyof T)[]) {
      const bad = keys.filter((k) => !v[k] || (typeof v[k] === "string" && !(v[k] as string).trim()));
      setErr(Object.fromEntries(bad.map((k) => [k, "Vui lòng điền mục này."])) as Partial<Record<keyof T, string>>);
      if (bad.length) toast(`Còn ${bad.length} mục cần điền.`, true);
      return bad.length === 0;
    },
  };
}

export function Form({ title, tone, note, actions, plain, onSubmit, children }: { title?: string; tone?: "em"; note?: React.ReactNode; actions?: React.ReactNode; plain?: boolean; onSubmit?: () => void; children: React.ReactNode }) {
  return (
    <Box title={title} tone={tone} plain={plain}>
      <form
        noValidate
        className="flex flex-col gap-3.5"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit?.();
        }}
      >
        <div className="grid grid-cols-12 gap-x-3.5 gap-y-[18px]">{children}</div>
        {note && <p className="text-[15px] text-muted-foreground">{note}</p>}
        {actions && <Actions>{actions}</Actions>}
      </form>
    </Box>
  );
}

type FieldProps = { label?: React.ReactNode; hint?: React.ReactNode; error?: string; half?: boolean };
function Field({ label, hint, error, half, id, group, children }: FieldProps & { id: string; group?: boolean; children: React.ReactNode }) {
  const Label = group ? "span" : "label";
  return (
    <div className={cn("col-span-12 flex min-w-0 flex-col gap-1.5", half && "@min-[640px]/app:col-span-6")}>
      {label && (
        <Label id={`${id}-l`} htmlFor={group ? undefined : id} className="text-[15.5px] font-semibold">
          {label}
        </Label>
      )}
      {hint && <span className="text-[14.5px] text-muted-foreground">{hint}</span>}
      {children}
      {error && <span role="alert" className="text-[14.5px] font-medium text-destructive">{error}</span>}
    </div>
  );
}

type TextProps = FieldProps & Omit<React.ComponentProps<"input">, "onChange" | "value"> & { value: string; onChange: (v: string) => void };
export function TextField({ label, hint, error, half, value, onChange, ...input }: TextProps) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error} half={half}>
      <Input id={id} value={value} aria-invalid={!!error} onChange={(e) => onChange(e.target.value)} {...input} />
    </Field>
  );
}

/** Số nguyên có dấu chấm hàng nghìn. 0 hiện là ô trống. */
export function NumberField({ value, onChange, ...p }: FieldProps & { value: number; onChange: (v: number) => void; placeholder?: string }) {
  return <TextField {...p} inputMode="numeric" value={value ? num(value) : ""} onChange={(s) => onChange(Number(s.replace(/\D/g, "").slice(0, 10)))} />;
}

type Speech = { lang: string; onresult: (e: { results: { 0: { transcript: string } }[] }) => void; onend: () => void; onerror: () => void; start: () => void };
const speechCtor = () =>
  typeof window === "undefined"
    ? undefined
    : ((window as unknown as Record<string, unknown>).SpeechRecognition ?? (window as unknown as Record<string, unknown>).webkitSpeechRecognition) as (new () => Speech) | undefined;

export function AreaField({ label, hint, error, value, onChange, placeholder }: FieldProps & { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const id = useId();
  const [listening, setListening] = useState(false);
  const Recognition = speechCtor();
  const listen = () => {
    const r = new Recognition!();
    r.lang = "vi-VN";
    r.onresult = (e) => onChange(`${value} ${e.results[0][0].transcript}`.trim());
    r.onend = () => setListening(false);
    r.onerror = () => toast("Chưa nghe được. Thử nói lại hoặc gõ.", true);
    setListening(true);
    r.start();
  };
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <Textarea id={id} value={value} placeholder={placeholder} aria-invalid={!!error} onChange={(e) => onChange(e.target.value)} />
      {Recognition && (
        <Button variant="secondary" size="sm" className="self-start" disabled={listening} onClick={listen}>
          <Mic aria-hidden />
          {listening ? "Đang nghe…" : "Nói thay vì gõ"}
        </Button>
      )}
    </Field>
  );
}

export type Option<V extends string = string> = V | { value: V; label: string; sub?: string };
/** Chọn một (hoặc nhiều, khi value là mảng) bằng nút lớn. */
export function Choices<V extends string>({ label, error, options, value, onChange, cards }: FieldProps & { options: readonly Option<V>[]; value: V | V[] | ""; onChange: (v: V) => void; cards?: boolean }) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} group>
      <div role="group" aria-labelledby={`${id}-l`} className={cards ? "grid grid-cols-[repeat(auto-fill,minmax(min(220px,100%),1fr))] gap-2" : "flex flex-wrap gap-2"}>
        {options.map((o) => {
          const x = typeof o === "string" ? { value: o, label: o, sub: undefined } : o;
          const on = Array.isArray(value) ? value.includes(x.value) : value === x.value;
          return (
            <button key={x.value} type="button" aria-pressed={on} onClick={() => onChange(x.value)} className={cn("flex min-h-[46px] items-center gap-2 rounded-lg border-[1.5px] border-input bg-card px-3.5 py-2 text-left text-[15.5px] font-medium", cards && "items-start py-3", on && "border-primary bg-secondary font-semibold text-primary-hover")}>
              {on && <span aria-hidden className="font-bold">✓</span>}
              <span>
                {x.label}
                {x.sub && <small className="block text-[14.5px] leading-snug font-normal text-muted-foreground">{x.sub}</small>}
              </span>
            </button>
          );
        })}
      </div>
    </Field>
  );
}

export function Stepper({ label, value, onChange, min = 1, max, unit }: { label: string; value: number; onChange: (v: number) => void; min?: number; max: number; unit: string }) {
  const id = useId();
  const step = "size-12 rounded-lg border-[1.5px] border-input bg-card text-[22px] disabled:opacity-50";
  return (
    <Field id={id} label={label} group>
      <div role="group" aria-labelledby={`${id}-l`} className="flex items-center gap-1.5">
        <button type="button" aria-label="Giảm" className={step} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
        <output className="min-w-16 text-center text-xl font-bold">{value}</output>
        <button type="button" aria-label="Tăng" className={step} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
        <span className="text-[14.5px] text-muted-foreground">{unit}</span>
      </div>
    </Field>
  );
}

export function Toggle({ label, sub, checked, onChange, error }: { label: string; sub?: string; checked: boolean; onChange: (v: boolean) => void; error?: string }) {
  const id = useId();
  return (
    <Field id={id} error={error}>
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex min-h-11 w-full items-start gap-3 py-1 text-left">
        <span aria-hidden className={cn("relative mt-px h-7 w-12 shrink-0 rounded-full bg-[#a9b4a9]", checked && "bg-primary")}>
          <span className={cn("absolute top-[3px] left-[3px] size-[22px] rounded-full bg-white transition-[left]", checked && "left-[23px]")} />
        </span>
        <span>
          <b className="block text-[15.5px] font-semibold">{label}</b>
          {sub && <small className="block text-[14.5px] leading-snug text-muted-foreground">{sub}</small>}
        </span>
        <em className="ml-auto pl-2 text-sm whitespace-nowrap text-muted-foreground not-italic">{checked ? "Bật" : "Tắt"}</em>
      </button>
    </Field>
  );
}

export function SelectField({ label, value, onChange, options, half }: FieldProps & { value: string; onChange: (v: string) => void; options: [string, string][] }) {
  const id = useId();
  return (
    <Field id={id} label={label} half={half}>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="min-h-12 w-full rounded-lg border-[1.5px] border-input bg-card px-3 text-base">
        {options.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
    </Field>
  );
}
