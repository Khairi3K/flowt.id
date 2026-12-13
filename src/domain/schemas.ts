import { z } from "zod";

export const currencySchema = z.enum(["IDR", "USD", "SGD", "MYR"]);
export const transactionSchema = z.object({
  id: z.string().min(1),
  accountId: z.string().min(1),
  type: z.enum(["income", "expense", "transfer"]),
  amountMinor: z.number().int().positive().refine(Number.isSafeInteger),
  currency: currencySchema,
  date: z.iso.date(),
  createdAt: z.iso.datetime({ offset: true }),
  merchant: z.string().max(100),
  categoryId: z.string().nullable(),
  note: z.string().max(500),
  fromAccountId: z.string().optional(),
  toAccountId: z.string().optional(),
      billId: z.string().optional(),
      billDueDate: z.iso.date().optional(),
  relatedTransactionId: z.string().optional(),
  ownerFlow: z.enum(["contribution", "withdrawal"]).optional(),
  ownerFlowId: z.string().optional(),
  movedToWorkspaceId: z.string().optional(),
  source: z.enum(["manual", "assistant", "upload"]).optional(),
  importBatchId: z.string().optional(),
});
export const accountSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  institutionId: z.string(),
  type: z.enum(["bank", "ewallet", "cash", "investment", "credit", "other"]),
  currency: currencySchema,
  openingBalanceMinor: z.number().int().refine(Number.isSafeInteger),
  color: z.string(),
});
export const budgetSchema = z.object({
  id: z.string(),
  categoryId: z.string().nullable(),
  month: z.string().regex(/^[0-9]{4}-(0[1-9]|1[0-2])$/),
  limitMinor: z.number().int().nonnegative().refine(Number.isSafeInteger),
  currency: currencySchema,
});

const transactionFormBase = {
  amountMinor: z.number().int().positive("Nominal harus lebih dari nol.").refine(Number.isSafeInteger, "Nominal melebihi batas bilangan aman."),
  date: z.iso.date("Masukkan tanggal yang valid."),
  note: z.string().trim().max(500, "Catatan maksimal 500 karakter."),
};

export const manualTransactionSchema = z
  .discriminatedUnion("type", [
    z.object({
      ...transactionFormBase,
      type: z.literal("expense"),
      accountId: z.string().min(1, "Pilih akun."),
      categoryId: z.string().min(1, "Pilih kategori."),
      merchant: z.string().trim().max(100, "Nama merchant maksimal 100 karakter."),
      billId: z.string().optional(),
      billDueDate: z.iso.date().optional(),
    }),
    z.object({
      ...transactionFormBase,
      type: z.literal("income"),
      accountId: z.string().min(1, "Pilih akun."),
      categoryId: z.string().min(1, "Pilih kategori."),
      merchant: z.string().trim().max(100, "Nama sumber maksimal 100 karakter."),
    }),
    z.object({
      ...transactionFormBase,
      type: z.literal("transfer"),
      fromAccountId: z.string().min(1, "Pilih akun asal."),
      toAccountId: z.string().min(1, "Pilih akun tujuan."),
      feeAmountMinor: z.number().int().nonnegative("Biaya admin tidak boleh negatif.").refine(Number.isSafeInteger, "Biaya admin melebihi batas bilangan aman."),
    }),
  ])
  .superRefine((value, context) => {
    if (value.type === "transfer" && value.fromAccountId === value.toAccountId) {
      context.addIssue({
        code: "custom",
        path: ["toAccountId"],
        message: "Akun tujuan harus berbeda dari akun asal.",
      });
    }
  });

export const accountFormSchema = z.object({
  name: z.string().trim().min(1, "Nama akun wajib diisi.").max(60, "Nama maksimal 60 karakter."),
  institutionId: z.string().min(1, "Pilih institusi."),
  type: z.enum(["bank", "ewallet", "cash", "investment", "credit", "other"]),
  currency: currencySchema,
  openingBalanceMinor: z.number().int().refine(Number.isSafeInteger, "Saldo awal melebihi batas bilangan aman."),
  color: z.enum(["blue", "navy", "green", "cyan", "gray"]),
});

export const billFormSchema = z.object({
  name: z.string().trim().min(1, "Nama tagihan wajib diisi.").max(80, "Nama maksimal 80 karakter."),
  amountMinor: z.number().int().positive("Nominal harus lebih dari nol.").refine(Number.isSafeInteger, "Nominal melebihi batas bilangan aman."),
  currency: currencySchema,
  dueDate: z.iso.date("Masukkan tanggal jatuh tempo yang valid."),
  recurrence: z.enum(["once", "weekly", "monthly", "yearly"]),
  categoryId: z.string().min(1, "Pilih kategori."),
  accountId: z.string().min(1, "Pilih akun."),
  reminderDaysBefore: z.number().int().min(0).max(30),
});

export const goalFormSchema = z.object({
  name: z.string().trim().min(1, "Nama target wajib diisi.").max(80, "Nama maksimal 80 karakter."),
  targetAmountMinor: z.number().int().positive("Target harus lebih dari nol.").refine(Number.isSafeInteger, "Target melebihi batas bilangan aman."),
  currency: currencySchema,
  dueDate: z.union([z.iso.date(), z.literal("")]).optional(),
  accountId: z.string().optional(),
});

export const goalContributionSchema = z.object({
  goalId: z.string().min(1),
  date: z.iso.date("Masukkan tanggal yang valid."),
  amountMinor: z.number().int().positive("Setoran harus lebih dari nol.").refine(Number.isSafeInteger, "Setoran melebihi batas bilangan aman."),
  currency: currencySchema,
  note: z.string().trim().max(500, "Catatan maksimal 500 karakter."),
});

export type ManualTransactionForm = z.infer<typeof manualTransactionSchema>;
export type AccountFormValues = z.infer<typeof accountFormSchema>;
export type BillFormValues = z.infer<typeof billFormSchema>;
export type GoalFormValues = z.infer<typeof goalFormSchema>;
export type GoalContributionForm = z.infer<typeof goalContributionSchema>;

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
