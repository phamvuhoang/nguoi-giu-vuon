import { SiteHeader } from "@/components/site-header";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl p-5">
        <h1 className="text-2xl font-bold">Người Giữ Vườn</h1>
      </main>
    </>
  );
}
