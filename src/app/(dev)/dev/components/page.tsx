import { notFound } from "next/navigation";
import { ComponentGallery } from "@/components/dev/component-gallery";
import { createDemoData } from "@/data/seed/demo";
import { institutions } from "@/data/seed/institutions";
import { jakartaDate } from "@/lib/dates";
import { BusinessComponentShowcase } from "@/features/business/components/business-component-showcase";

export const dynamic = "force-dynamic";

export default function ComponentGalleryPage() {
  if (process.env.NODE_ENV === "production") notFound();
  const today = jakartaDate();
  return (
    <main id="main-content" className="min-h-dvh bg-canvas px-4 py-6 text-ink sm:px-8">
      <a href="#gallery" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:inline-flex focus:min-h-11 focus:min-w-11 focus:items-center focus:justify-center focus:rounded-control focus:bg-surface focus:px-4 focus:py-3 focus:outline-2 focus:outline-focus">
        Lewati ke galeri komponen
      </a>
      <div className="mx-auto grid max-w-page gap-6">
        <header className="grid gap-2">
          <p className="text-caption font-caption text-muted">Flowt · Fase 3</p>
          <h1 className="text-h1 font-h1">Galeri komponen</h1>
          <p className="text-body-sm text-muted">Pratinjau UI dasar dan pola komposisi untuk pengembangan.</p>
        </header>
        <div id="gallery">
          <ComponentGallery data={createDemoData(today)} today={today} institutions={institutions}/>
        </div>
        <BusinessComponentShowcase />
      </div>
    </main>
  );
}
