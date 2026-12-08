import { notFound } from "next/navigation";
import { TransactionListPreview, type TransactionPreviewState } from "@/features/transactions/components/transaction-list-preview";

export default async function TransactionPreviewPage({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { state } = await searchParams;
  const allowed: TransactionPreviewState[] = ["loading", "error", "empty", "no-results"];
  return <TransactionListPreview state={allowed.find((item) => item === state) ?? "loading"} />;
}
