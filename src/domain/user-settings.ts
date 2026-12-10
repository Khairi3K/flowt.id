import { z } from "zod";

export const userSettingsSchema = z.object({
  locale: z.enum(["id", "en"]).default("id"),
  defaultCurrency: z.enum(["IDR", "USD", "SGD", "MYR"]).default("IDR"),
  billReminders: z.boolean().default(true),
  weeklyRecapReminder: z.boolean().default(true),
});
export type UserSettings = z.infer<typeof userSettingsSchema>;
export const defaultUserSettings: UserSettings = userSettingsSchema.parse({});
