"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { registerSchema } from "@/domain/schemas";
import { translate } from "@/i18n/use-t";
import type { RegisterInput } from "@/data/auth/types";
import { AuthClientError } from "@/data/auth/types";
import { useRegister } from "../hooks";
import { AuthPanel } from "./auth-panel";

const t = (key: Parameters<typeof translate>[1]) => translate("id", key);
const apiMode = process.env.NEXT_PUBLIC_REPOSITORY_MODE === "api";

export function RegisterForm() {
  const router = useRouter();
  const registerAccount = useRegister();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const form = useForm<RegisterInput>({ resolver: zodResolver(registerSchema), shouldFocusError: true });

  async function onSubmit(values: RegisterInput) {
    form.clearErrors("root");
    try {
      await registerAccount.mutateAsync(values);
      router.replace("/home");
    } catch (error) {
      form.setError("root.server", { message: error instanceof AuthClientError && error.code === "email_in_use" ? t("authEmailInUse") : t("authGenericError") });
    }
  }

  return (
    <AuthPanel title={t("authRegisterTitle")} description={apiMode ? t("authApiNotice") : t("authMockNotice")}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-4">
        <Input label={t("authFullName")} autoComplete="name" placeholder={t("authFullNamePlaceholder")} error={form.formState.errors.name?.message} {...form.register("name")} />
        <Input label={t("authEmail")} type="email" autoComplete="email" inputMode="email" spellCheck={false} placeholder={t("authEmailPlaceholder")} error={form.formState.errors.email?.message} {...form.register("email")} />
        <Input
          label={t("authPassword")}
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder={t("authPasswordPlaceholder")}
          helperText={t("authPasswordHint")}
          error={form.formState.errors.password?.message}
          {...form.register("password")}
          endAccessory={<IconButton label={showPassword ? t("authHidePassword") : t("authShowPassword")} className="border-0" onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? <EyeOff className="size-icon-md" aria-hidden="true" /> : <Eye className="size-icon-md" aria-hidden="true" />}</IconButton>}
        />
        <Input
          label={t("authConfirmPassword")}
          type={showConfirmation ? "text" : "password"}
          autoComplete="new-password"
          placeholder={t("authConfirmPassword")}
          error={form.formState.errors.confirmPassword?.message}
          {...form.register("confirmPassword")}
          endAccessory={<IconButton label={showConfirmation ? t("authHidePassword") : t("authShowPassword")} className="border-0" onClick={() => setShowConfirmation((visible) => !visible)}>{showConfirmation ? <EyeOff className="size-icon-md" aria-hidden="true" /> : <Eye className="size-icon-md" aria-hidden="true" />}</IconButton>}
        />
        {form.formState.errors.root?.server?.message && <p role="alert" aria-live="polite" className="text-body-sm text-danger">{form.formState.errors.root.server.message}</p>}
        <Button type="submit" size="lg" loading={registerAccount.isPending} fullWidth>{t("authRegisterAction")}</Button>
      </form>
      <p className="text-body-sm text-muted text-center">{t("authHaveAccount")} <Link href="/masuk" className="text-primary font-title underline-offset-4 hover:underline">{t("authLoginAction")}</Link></p>
    </AuthPanel>
  );
}
