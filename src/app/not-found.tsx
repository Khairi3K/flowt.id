import Link from "next/link";
export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <h1 className="text-h1 font-h1 text-ink">Halaman tidak ditemukan</h1>
        <Link className="text-primary mt-4 inline-grid min-h-control-sm place-items-center px-2 underline" href="/home">
          Kembali ke Home
        </Link>
      </div>
    </main>
  );
}
