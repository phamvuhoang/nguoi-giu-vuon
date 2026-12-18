# Người Giữ Vườn

Next.js (App Router) · React · TypeScript · Tailwind CSS 4 · shadcn/ui · Supabase · Vercel.
Khởi tạo từ template [with-supabase](https://vercel.com/templates/next.js/supabase).

## Bản thử giao diện (MVP)

28 màn hình R01–R28 dưới `/r`, chạy được **không cần Supabase**: dữ liệu nằm trong trình duyệt (localStorage), chưa có máy chủ.

```bash
pnpm install
pnpm dev                          # http://localhost:3000
```

- Đăng nhập: chọn tài khoản thử ở `/r/dang-nhap`, hoặc nhập số mới với mã `246810` để đăng ký.
- **Công cụ thử** (thanh trên cùng): đổi tài khoản, sang ngày kế, đặt lại dữ liệu.
- Hai tab có thể đăng nhập hai vai khác nhau và thấy thay đổi của nhau.

> Phân quyền hiện chỉ làm ở giao diện. Trước khi có người dùng thật phải chuyển các thao tác trong `lib/domain/actions.ts` lên máy chủ, bật RLS, và bỏ tài khoản thử. Không nhập số điện thoại hay ảnh giấy tờ thật vào bản thử.

| Chỗ | Nội dung |
|---|---|
| `lib/domain/` | Kiểu dữ liệu, quy tắc, thao tác, hàng việc điều phối (có test) |
| `lib/store.tsx` | Lớp lưu dữ liệu thử; nối Supabase thì thay tệp này |
| `lib/demo/seed.ts` | Tài khoản và dữ liệu thử |
| `components/app/` | Khung ứng dụng và các khối giao diện dùng chung |
| `app/r/` | Mỗi màn hình một `page.tsx` |

## Chạy Supabase local

Cần Node 26, pnpm, Docker. Giao diện chưa dùng tới.

```bash
pnpm exec supabase start          # in ra API URL và publishable key
cp .env.example .env.local        # điền 2 giá trị ở trên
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

## Ghi chú phiên bản

ESLint giữ ở 9 và TypeScript ở 6.0 vì plugin lint của Next.js chưa hỗ trợ ESLint 10 / TypeScript 7.
