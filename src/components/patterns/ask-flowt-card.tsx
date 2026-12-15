import Link from "next/link";
import { Robot } from "@/components/illustrations/robot";
import { localizedText } from "@/i18n/inline";

export function AskFlowtCard({ href = "/assistant", business = false }: { href?: string; business?: boolean }) {
  return (
    <Link href={href} className="ask-flowt-card">
      <span className="ask-flowt-card__copy">
        <strong>{localizedText("Tanya Flowt AI")}</strong>
        <span>{localizedText("Catat, cek, dan ringkas lewat obrolan.")}</span>
        <span className="ask-flowt-card__prompt">{localizedText(business ? "Ringkas arus kas" : "Ringkas pengeluaran")}</span>
      </span>
      <Robot variant="bust" size={112} />
    </Link>
  );
}
