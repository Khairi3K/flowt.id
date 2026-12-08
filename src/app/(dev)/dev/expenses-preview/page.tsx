import { notFound } from "next/navigation";
import { ExpenseStatePreview } from "@/features/expenses/components/expenses-dashboard";

type Props = { searchParams: Promise<{ state?: string }> };

export default async function ExpensesPreviewPage({ searchParams }: Props) {
  if (process.env.NODE_ENV === "production") notFound();
  const { state } = await searchParams;
  const allowed = ["loading", "error", "empty"] as const;
  const previewState = allowed.find((item) => item === state) ?? "empty";
  return <ExpenseStatePreview state={previewState} />;
}
