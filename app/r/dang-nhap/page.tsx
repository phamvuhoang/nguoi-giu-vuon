"use client";
// R02 Đăng nhập
import { Phone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CallButton } from "@/components/app/actions";
import { DEMO_CODE, DemoAccounts } from "@/components/app/demo-tools";
import { Form, TextField, useForm } from "@/components/app/form";
import { Screen } from "@/components/app/screen";
import { Box, List, Row } from "@/components/app/ui";
import { Button } from "@/components/ui/button";
import { coordinator } from "@/lib/domain/rules";
import { appOf, login, toast, useApp, useStore } from "@/lib/store";

export default function Page() {
  const { db } = useApp();
  const snap = useStore()!;
  const router = useRouter();
  const [sent, setSent] = useState(false);
  const f = useForm({ phone: "", code: "" });
  const coord = coordinator(db);

  const submit = () => {
    const phone = f.v.phone.replace(/\D/g, "");
    if (phone.length !== 10) return f.fail({ phone: "Số điện thoại cần đủ 10 số." });
    if (!sent) return setSent(true);
    if (f.v.code !== DEMO_CODE) return f.fail({ code: "Mã chưa đúng. Xem lại tin nhắn giúp." });
    const user = db.users.find((u) => u.phone === phone);
    if (!user) {
      sessionStorage.setItem("ngv-phone", phone);
      return router.push("/r/bat-dau");
    }
    login(user.id);
    router.push(appOf({ ...snap, me: user.id }).home);
  };

  return (
    <Screen title="Đăng nhập" sub="Chỉ cần số điện thoại, không cần mật khẩu." crumbs={[["Giới thiệu", "/r"]]} slim>
      <Form
        onSubmit={submit}
        actions={
          <>
            <Button type="submit">{sent ? "Vào" : "Gửi mã"}</Button>
            {sent && <Button variant="outline" onClick={() => toast("Đã gửi lại mã (bản thử không nhắn thật).")}>Gửi lại mã</Button>}
          </>
        }
      >
        <TextField label="Số điện thoại" type="tel" inputMode="numeric" autoComplete="tel" value={f.v.phone} error={f.err.phone} onChange={(v) => f.set("phone", v)} />
        {sent && <TextField label="Mã 6 số vừa gửi" inputMode="numeric" autoComplete="one-time-code" maxLength={6} hint={`Bản thử không gửi tin nhắn. Mã thử: ${DEMO_CODE}.`} value={f.v.code} error={f.err.code} onChange={(v) => f.set("code", v)} />}
      </Form>
      {coord && (
        <List>
          <Row title="Không nhận được mã?" sub="Điều phối viên đăng ký giúp qua điện thoại" icon={Phone} actions={<CallButton user={coord.id} />} />
        </List>
      )}
      <Box title="Tài khoản thử" sub="Chỉ có trong bản thử, không cần mã. Số mới bất kỳ thì vào bước đăng ký.">
        <DemoAccounts />
      </Box>
    </Screen>
  );
}
