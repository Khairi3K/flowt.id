import Link from "next/link";
import { Card } from "@/components/ui/card";
import { translate } from "@/i18n/use-t";
const t = (key: Parameters<typeof translate>[1]) => translate("id", key);
export default function Page() {
  return <section className="mx-auto grid w-full max-w-2xl gap-4 px-4 py-8 sm:px-6">
    <h1 className="text-h1 font-h1 text-ink">Pusat bantuan</h1>
    <Card id="shortcuts" className="grid gap-3"><h2 className="text-h2 font-h2">{t("helpShortcutsTitle")}</h2><p className="text-body-sm text-muted">{t("helpShortcutsBody")}</p></Card>
    <Link href="/home" className="min-h-11 text-primary underline">{t("helpBack")}</Link>
  </section>;
}
