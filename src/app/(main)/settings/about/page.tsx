
import { localizedText } from "@/i18n/inline";import { Card } from "@/components/ui/card";

export default function Page() {
  return <main className="flowt-page"><h1 className="text-h1 font-h1">{localizedText("Tentang Flowt" )}</h1><Card className="mt-4 grid gap-2"><p>flowt.id · versi 0.1.0</p><p className="text-body-sm text-muted">{localizedText("Dibuat untuk membantu mencatat dan memahami keuangan sehari-hari." )}</p><h2 className="mt-3 text-title font-title">{localizedText("Kredit" )}</h2><p className="text-body-sm text-muted">{localizedText("Flowt menggunakan perangkat lunak sumber terbuka. Informasi lisensi tersedia di README proyek." )}</p></Card></main>;
}
