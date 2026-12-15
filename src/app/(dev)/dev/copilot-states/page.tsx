import { notFound } from "next/navigation";
import { CopilotStatesGallery } from "@/features/business/copilot/copilot-ui";

export default function CopilotStatesPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <CopilotStatesGallery />;
}
