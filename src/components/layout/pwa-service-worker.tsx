"use client";

import { useEffect, useState } from "react";
import { translate } from "@/i18n/use-t";

const t = (key: Parameters<typeof translate>[1]) => translate("id", key);

export function PwaServiceWorker() {
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV !== "production") {
      void navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          if (new URL(registration.scope).origin === window.location.origin) {
            void registration.unregister();
          }
        }
        void caches.keys().then((keys) =>
          Promise.all(keys.filter((key) => key.startsWith("flowt-shell-")).map((key) => caches.delete(key))),
        );
      });
      return;
    }

    const hadController = Boolean(navigator.serviceWorker.controller);
    let active = true;
    let registration: ServiceWorkerRegistration | undefined;
    const observe = () => {
      if (active && registration?.waiting && navigator.serviceWorker.controller) {
        setWaitingWorker(registration.waiting);
      }
    };
    const onControllerChange = () => window.location.reload();

    void navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((result) => {
        if (!active) return;
        registration = result;
        observe();
        result.addEventListener("updatefound", () => {
          result.installing?.addEventListener("statechange", observe);
        });
        void result.update();
        if (hadController) {
          navigator.serviceWorker.addEventListener("controllerchange", onControllerChange, { once: true });
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
    };
  }, []);

  if (!waitingWorker) return null;

  return (
    <div className="pwa-update-notice" role="status" aria-live="polite">
      <span>{t("pwaUpdateAvailable")}</span>
      <button
        className="pwa-update-notice__action"
        type="button"
        onClick={() => waitingWorker.postMessage("SKIP_WAITING")}
      >
        {t("pwaReload")}
      </button>
      <button className="pwa-update-notice__dismiss" type="button" aria-label={t("commonDismiss")} onClick={() => setWaitingWorker(null)}>
        {t("commonDismiss")}
      </button>
    </div>
  );
}
