"use client";

import Link from "next/link";
import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { forgotPasswordSchema } from "@/domain/schemas";
import { translate } from "@/i18n/use-t";
import { useRequestPasswordReset } from "../hooks";

const t = (key: Parameters<typeof translate>[1]) => translate("id", key);
type ForgotPasswordInput = { email: string };

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const reset = useRequestPasswordReset();
  const form = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema), shouldFocusError: true });
  if (sent) {
    return <main id="main-content" className="bg-canvas grid min-h-dvh place-items-center px-4 py-8"><section role="status" aria-live="polite" className="rounded-panel border-line bg-surface grid w-full max-w-md gap-4 border p-6"><h1 className="text-h1 font-h1 text-ink">{t("authSentTitle")}</h1><p className="text-body-sm text-muted">{t("authSentBody")}</p><Button asChild variant="outline" fullWidth><Link href="/masuk">{t("authBackToLogin")}</Link></Button></section></main>;
  }
  return (
    <main id="main-content" className="bg-canvas grid min-h-dvh place-items-center px-4 py-8 sm:px-6">
      <section className="rounded-panel border-line bg-surface shadow-card grid w-full max-w-md gap-5 border p-5 sm:p-7">
        <Link href="/masuk" className="text-primary text-h2 font-h2 justify-self-center inline-flex min-h-control-sm items-center"><span translate="no">flowt.id</span></Link>
        <header className="grid gap-2"><h1 className="text-h1 font-h1 text-ink">{t("authForgotTitle")}</h1><p className="text-body-sm text-muted">{t("authForgotBody")}</p></header>
        <form onSubmit={form.handleSubmit(async ({ email }) => { try { await reset.mutateAsync(email); setSent(true); } catch { form.setError("root.server", { message: t("authGenericError") }); } })} noValidate className="grid gap-4">
          <Input label={t("authEmail")} type="email" autoComplete="email" inputMode="email" spellCheck={false} placeholder={t("authEmailPlaceholder")} error={form.formState.errors.email?.message} {...form.register("email")} />
          {form.formState.errors.root?.server?.message && <p role="alert" aria-live="polite" className="text-body-sm text-danger">{form.formState.errors.root.server.message}</p>}
          <Button type="submit" size="lg" loading={reset.isPending} fullWidth>{t("authSendLink")}</Button>
        </form>
        <Link href="/masuk" className="text-body-sm font-title text-primary inline-flex min-h-control-sm items-center justify-center text-center hover:underline">{t("authBackToLogin")}</Link>
      </section>
    </main>
  );
}
