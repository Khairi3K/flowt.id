import Link from "next/link";
import { PageStub } from "@/components/layout/page-stub";
export default function NewAccountPage() {
  return (
    <>
      <Link
        href="/accounts"
        className="rounded-control bg-surface absolute top-4 left-4 z-10 grid min-h-11 min-w-11 place-items-center"
      >
        Kembali
      </Link>
      <PageStub title="Tambah akun" phase={6} />
    </>
  );
}
