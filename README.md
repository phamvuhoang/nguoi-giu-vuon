# Người Giữ Vườn

Next.js (App Router) · React · TypeScript · Tailwind CSS 4 · shadcn/ui · Supabase · Vercel.
Khởi tạo từ template [with-supabase](https://vercel.com/templates/next.js/supabase).

## Chạy local

Cần Node 26, pnpm, Docker.

```bash
pnpm install
pnpm exec supabase start          # in ra API URL và publishable key
cp .env.example .env.local        # điền 2 giá trị ở trên
pnpm dev                          # http://localhost:3000
```

Studio: http://127.0.0.1:54323 · Hộp thư test: http://127.0.0.1:54324

## Lệnh

| Lệnh | Việc |
|---|---|
| `pnpm lint` / `pnpm typecheck` / `pnpm test` / `pnpm build` | Kiểm tra |
| `pnpm exec supabase migration new <tên>` | Tạo migration |
| `pnpm exec supabase db reset` | Chạy lại migration (xoá dữ liệu local) |
| `pnpm db:types` | Sinh lại `lib/supabase/database.types.ts` |
| `pnpm dlx shadcn@latest add <component>` | Thêm component |

Bảng mới trong schema `public` phải bật Row Level Security và có policy.

## Deploy

```bash
vercel link
vercel integration add supabase   # tạo Supabase project, tự gắn env vars
pnpm exec supabase link && pnpm exec supabase db push
vercel deploy
```

Sau đó, trong Supabase Dashboard → Authentication → URL Configuration, đặt Site URL và Redirect URLs theo domain Vercel.

## Ghi chú phiên bản

ESLint giữ ở 9 và TypeScript ở 6.0 vì plugin lint của Next.js chưa hỗ trợ ESLint 10 / TypeScript 7.
