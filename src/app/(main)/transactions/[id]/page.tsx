import { TransactionDetailPage } from "@/features/transactions/components/transaction-detail-page";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TransactionDetailPage transactionId={id} />;
}
