import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

async function UserDetails() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    redirect("/auth/login");
  }

  return (
    <pre className="overflow-auto rounded border p-3 font-mono text-xs">
      {JSON.stringify(data.claims, null, 2)}
    </pre>
  );
}

export default function ProtectedPage() {
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Your user details</h1>
      <Suspense>
        <UserDetails />
      </Suspense>
    </>
  );
}
