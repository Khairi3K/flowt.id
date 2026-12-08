import { institutions } from "@/data/seed/institutions";
import { AccountDetail } from "@/features/accounts/components/account-detail";

export default async function AccountDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AccountDetail accountId={id} institutions={institutions} />;
}
