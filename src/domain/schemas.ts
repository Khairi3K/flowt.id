import { z } from "zod";

export const currencySchema = z.enum(["IDR", "USD", "SGD", "MYR"]);
export const transactionSchema = z.object({
  id: z.string().min(1),
  accountId: z.string().min(1),
  type: z.enum(["income", "expense", "transfer"]),
  amountMinor: z.number().int().nonnegative(),
  currency: currencySchema,
  date: z.iso.date(),
  createdAt: z.iso.datetime(),
  merchant: z.string(),
  categoryId: z.string().nullable(),
  note: z.string(),
  fromAccountId: z.string().optional(),
  toAccountId: z.string().optional(),
  billId: z.string().optional(),
});
export const accountSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  institutionId: z.string(),
  type: z.enum(["bank", "ewallet", "cash", "investment", "credit", "other"]),
  currency: currencySchema,
  openingBalanceMinor: z.number().int(),
  color: z.string(),
});
export const budgetSchema = z.object({
  id: z.string(),
  categoryId: z.string().nullable(),
  month: z.regex(/^\d{4}-\d{2}$/),
  limitMinor: z.number().int().nonnegative(),
  currency: currencySchema,
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(60, "Nama maksimal 60 karakter."),
    email: z.string().trim().email("Masukkan alamat email yang valid.").max(254, "Email terlalu panjang."),
    password: z.string().min(8, "Kata sandi minimal 8 karakter.").max(128, "Kata sandi maksimal 128 karakter."),
    confirmPassword: z.string().min(1, "Ulangi kata sandi.").max(128, "Kata sandi maksimal 128 karakter."),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Kata sandi belum sama.",
  });

export const loginSchema = z.object({
  email: z.string().trim().email("Masukkan alamat email yang valid.").max(254, "Email terlalu panjang."),
  password: z.string().min(1, "Masukkan kata sandi."),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Masukkan alamat email yang valid.").max(254, "Email terlalu panjang."),
});

export const authUserSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  email: z.string().email(),
});

export const authSessionSchema = z.object({
  id: z.string().min(16),
  user: authUserSchema,
  createdAt: z.iso.datetime(),
});

export const storedAuthSchema = z.object({
  profile: authUserSchema.nullable(),
  session: authSessionSchema.nullable(),
});
