import { BudgetDetail } from "@/features/budget/components/budget-detail";
export default async function Page({ params }: { params: Promise<{ budgetId: string }> }) {
  const { budgetId } = await params;
  return <BudgetDetail budgetId={budgetId} />;
}
