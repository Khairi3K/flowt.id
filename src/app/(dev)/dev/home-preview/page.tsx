import { notFound } from "next/navigation";
import { createDemoData } from "@/data/seed/demo";
import { demoUser } from "@/data/seed/demo-user";
import { jakartaDate } from "@/lib/dates";
import { HomePreview } from "@/features/home/components/home-preview";

type Props = {
  searchParams: Promise<{ state?: string }>;
};

export default async function HomePreviewPage({ searchParams }: Props) {
  if (process.env.NODE_ENV === "production") notFound();
  const { state } = await searchParams;
  const allowed = ["filled", "loading", "error", "empty"] as const;
  const previewState = allowed.find((item) => item === state) ?? "filled";
  const data = createDemoData(jakartaDate());
  if (previewState === "empty") {
    data.accounts = [];
    data.transactions = [];
    data.budgets = [];
    data.bills = [];
  }
  return (
    <HomePreview
      initialState={previewState}
      data={data}
      user={demoUser}
      today={jakartaDate()}
    />
  );
}
