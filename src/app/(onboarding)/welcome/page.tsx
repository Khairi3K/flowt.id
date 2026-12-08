"use client";
import { useRouter } from "next/navigation";
import { useRepository } from "@/data/repositories/provider";
export default function WelcomePage() {
  const router = useRouter();
  const repository = useRepository();
  async function startDemo() {
    const data = await repository.loadDemo();
    data.profile.onboardedAt = new Date().toISOString();
    await repository.saveData(data);
    router.push("/home");
  }
  return (
    <main className="bg-canvas grid min-h-dvh place-items-center p-6">
      <section className="rounded-card bg-surface shadow-card w-full max-w-sm p-7">
        <p translate="no" className="text-primary text-title font-title mb-8">
          flowt<span className="text-ink">.id</span>
        </p>
        <h1 className="text-h1 font-h1 text-ink">Selamat datang di Flowt</h1>
        <p className="text-muted text-body-sm mt-3 leading-5">
          Atur keuangan harianmu dalam satu tempat.
        </p>
        <button
          onClick={() => void startDemo()}
          className="rounded-control bg-primary mt-8 min-h-12 w-full px-4 font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Mulai dengan data demo
        </button>
        <a
          href="/login"
          className="text-primary text-body-sm mt-4 block min-h-11 content-center text-center"
        >
          Saya sudah punya akun
        </a>
      </section>
    </main>
  );
}
