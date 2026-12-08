import { Card } from "@/components/ui/card";

export function PageStub({ title, phase }: { title: string; phase: number }) {
  return (
    <section className="mx-auto w-full max-w-[1200px] px-5 py-8 sm:px-8">
      <p className="text-muted text-caption font-caption mb-2">Fase {phase}</p>
      <h1 className="text-h1 font-h1 text-ink">{title}</h1>
      <Card className="mt-6 p-5">
        <p className="text-body-sm text-muted">
          Halaman {title} akan dibangun pada fase {phase}.
        </p>
      </Card>
    </section>
  );
}
