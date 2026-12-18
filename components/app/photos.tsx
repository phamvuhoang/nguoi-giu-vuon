"use client";
/* eslint-disable @next/next/no-img-element -- ảnh là data URL nén ngay trên máy */
import { Camera, X } from "lucide-react";
import { useState } from "react";
import { Box } from "./ui";

// Tài liệu yêu cầu dưới 500 KB; bản thử lưu trong localStorage nên nén nhỏ hơn nữa.
const MAX_CHARS = 200_000;

/** Thu nhỏ và nén ảnh trên máy trước khi gửi. */
async function compress(file: File) {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  for (let side = 1280; side >= 320; side = Math.round(side * 0.75)) {
    const k = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.round(bitmap.width * k);
    canvas.height = Math.round(bitmap.height * k);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL("image/jpeg", 0.7);
    if (url.length <= MAX_CHARS) return url;
  }
  throw new Error("Ảnh quá lớn");
}

type Photo = { src: string; title: string; sub?: string };
export function Photos({ title, photos, addLabel = "Thêm ảnh", onAdd, onRemove }: { title: string; photos: Photo[]; addLabel?: string; onAdd?: (src: string) => void; onRemove?: (i: number) => void }) {
  const [state, setState] = useState<"idle" | "busy" | File>("idle");
  const add = async (file: File) => {
    setState("busy");
    try {
      onAdd!(await compress(file));
      setState("idle");
    } catch {
      setState(file);
    }
  };
  return (
    <Box title={title}>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(150px,46%),1fr))] gap-3">
        {photos.map((p, i) => (
          <figure key={i} className="relative flex flex-col overflow-hidden rounded-[14px] border bg-card">
            <img src={p.src} alt={p.title} className="aspect-[4/3] w-full object-cover" />
            <figcaption className="px-2.5 py-2 text-sm text-muted-foreground">
              <b className="block font-semibold text-foreground">{p.title}</b>
              {p.sub}
            </figcaption>
            {onRemove && (
              <button type="button" aria-label={`Bỏ ${p.title}`} onClick={() => onRemove(i)} className="absolute top-1.5 right-1.5 flex size-11 items-center justify-center rounded-lg bg-card/90">
                <X aria-hidden className="size-5" />
              </button>
            )}
          </figure>
        ))}
        {onAdd && (
          <label className="flex min-h-[140px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[14px] border-2 border-dashed border-[#a9b8a7] p-2.5 text-center font-semibold text-primary focus-within:outline-3 focus-within:outline-ring hover:bg-secondary">
            <Camera aria-hidden className="size-6" />
            {state === "busy" ? "Đang nén ảnh…" : addLabel}
            <small className="text-[13.5px] font-normal text-muted-foreground">Tự nén trước khi gửi</small>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              disabled={state === "busy"}
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) add(f);
              }}
            />
          </label>
        )}
      </div>
      {state instanceof File && (
        <p role="alert" className="flex flex-wrap items-center gap-2 text-destructive">
          Không đọc được ảnh này.
          <button type="button" className="min-h-11 font-semibold underline" onClick={() => add(state)}>Thử lại</button>
        </p>
      )}
    </Box>
  );
}
