"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";

function readLocale(): "id" | "en" {
  return document.cookie.split("; ").some((cookie) => cookie === "flowt-locale=en") ? "en" : "id";
}

export function LocaleHydrator({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<"id" | "en">("id");

  useEffect(() => {
    const sync = () => {
      const next = readLocale();
      document.documentElement.lang = next;
      setLocale(next);
    };
    sync();
    window.addEventListener("flowt:locale-change", sync);
    return () => window.removeEventListener("flowt:locale-change", sync);
  }, []);

  return <Fragment key={locale}>{children}</Fragment>;
}
