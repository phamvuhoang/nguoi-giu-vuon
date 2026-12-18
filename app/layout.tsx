import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

export const metadata: Metadata = {
  title: "Người Giữ Vườn",
  description: "Trông vườn và tìm người hái cà phê ở Tân Hà, Phúc Thọ (Lâm Hà).",
};
export const viewport: Viewport = { themeColor: "#245D40", viewportFit: "cover" };

const font = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin", "vietnamese"],
  display: "swap",
});

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body className={`${font.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
