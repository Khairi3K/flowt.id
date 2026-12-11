"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { loginSchema } from "@/domain/schemas";
import { translate } from "@/i18n/use-t";
import type { LoginInput } from "@/data/auth/types";
import { AuthClientError } from "@/data/auth/types";
import { useDemoLogin, useLogin } from "../hooks";
import { AuthPanel } from "./auth-panel";

const t = (key: Parameters<typeof translate>[1]) => translate("id", key);
const apiMode = process.env.NEXT_PUBLIC_REPOSITORY_MODE === "api";

export function LoginForm() {
  const router = useRouter();
  const login = useLogin();
  const demoLogin = useDemoLogin();
  const [showPassword, setShowPassword] = useState(false);
  const form = useForm<LoginInput>({ resolver: zodResolver(loginSchema), shouldFocusError: true });

  async function signIn(values: LoginInput) {
    form.clearErrors("root");
    try {
      await login.mutateAsync(values);
      router.replace("/home");
    } catch (error) {
      form.setError("root.server", { message: error instanceof AuthClientError && error.code === "invalid_credentials" ? t("authInvalidCredentials") : t("authGenericError") });
    }
  }

  async function signInDemo() {
    form.clearErrors("root");
    try {
      await demoLogin.mutateAsync();
      router.replace("/home");
    } catch {
      form.setError("root.server", { message: t("authGenericError") });
    }
  }

  return (
    <AuthPanel title={t("authLoginTitle")} description={apiMode ? t("authApiNotice") : t("authMockNotice")}>
      <form onSubmit={form.handleSubmit(signIn)} noValidate className="grid gap-4">
        <Input label={t("authEmail")} type="email" autoComplete="email" inputMode="email" spellCheck={false} placeholder={t("authEmailPlaceholder")} error={form.formState.errors.email?.message} {...form.register("email")} />
        <Input
          label={t("authPassword")}
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          placeholder={t("authPasswordPlaceholder")}
          error={form.formState.errors.password?.message}
          {...form.register("password")}
          endAccessory={<IconButton label={showPassword ? t("authHidePassword") : t("authShowPassword")} className="border-0" onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? <EyeOff className="size-icon-md" aria-hidden="true" /> : <Eye className="size-icon-md" aria-hidden="true" />}</IconButton>}
        />
        <div className="flex min-h-control-sm items-center justify-end">
          <Link href="/lupa-password" className="text-body-sm font-title text-primary focus-visible:outline-focus inline-flex min-h-control-sm items-center rounded-row underline-offset-4 hover:underline focus-visible:outline-2">{t("authForgotLink")}</Link>
        </div>
        {form.formState.errors.root?.server?.message && <p role="alert" aria-live="polite" className="text-body-sm text-danger">{form.formState.errors.root.server.message}</p>}
        <Button type="submit" size="lg" loading={login.isPending} fullWidth>{t("authLoginAction")}</Button>
      </form>

      <div className="grid gap-3 border-t border-line pt-4">
        <h2 className="text-body-sm font-title text-ink">{t("authSocialTitle")}</h2>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" disabled fullWidth>Google</Button>
          <Button variant="outline" disabled fullWidth>Apple</Button>
        </div>
        <p className="text-caption text-muted">{t("authGoogleUnavailable")}. {t("authAppleUnavailable")}.</p>
      </div>

      {!apiMode && <Card tone="tint" padding="sm" className="grid gap-2">
        <p className="text-body-sm font-title text-ink">{t("authDemoNote")}</p>
        <Button type="button" variant="outline" loading={demoLogin.isPending} onClick={() => void signInDemo()} fullWidth>{t("authTryDemo")}</Button>
      </Card>}
      <p className="text-body-sm text-muted text-center">{t("authNoAccount")} <Link href="/daftar" className="text-primary font-title underline-offset-4 hover:underline">{t("authRegisterAction")}</Link></p>
    </AuthPanel>
  );
}
