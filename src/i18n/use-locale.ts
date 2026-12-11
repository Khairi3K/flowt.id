"use client";

import { useSyncExternalStore } from "react";

function subscribeLocale(callback: () => void) {
  window.addEventListener("flowt:locale-change", callback);
  return () => window.removeEventListener("flowt:locale-change", callback);
}

function getLocaleSnapshot(): "id" | "en" {
  return document.documentElement.lang === "en" ? "en" : "id";
}

export function useLocale(): "id" | "en" {
  return useSyncExternalStore(subscribeLocale, getLocaleSnapshot, () => "id");
}
