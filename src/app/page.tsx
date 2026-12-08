"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useRepository } from "@/data/repositories/provider";
export default function RootPage() {
  const router = useRouter();
  const repository = useRepository();
  useEffect(() => {
    void repository
      .getData()
      .then((data) =>
        router.replace(data.profile.onboardedAt ? "/home" : "/welcome"),
      );
  }, [repository, router]);
  return (
    <main className="text-muted text-body-sm grid min-h-dvh place-items-center">
      Menyiapkan Flowt…
    </main>
  );
}
