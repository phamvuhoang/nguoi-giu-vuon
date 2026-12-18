import type { MetadataRoute } from "next";

// Để bà con thêm trang ra màn hình chính (iPhone chỉ cho bật thông báo sau bước này).
export default function manifest(): MetadataRoute.Manifest {
  return { name: "Người Giữ Vườn", short_name: "Giữ Vườn", lang: "vi", start_url: "/r", display: "standalone", background_color: "#F7F7F0", theme_color: "#245D40", icons: [{ src: "/favicon.ico", sizes: "any" }] };
}
