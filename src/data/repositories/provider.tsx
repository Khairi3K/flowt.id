"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { LocalRepository } from "./local";
import { ApiRepository } from "./api";
import type { Repository } from "./types";

const RepositoryContext = createContext<Repository | null>(null);
export function RepositoryProvider({ children }: { children: ReactNode }) {
  const repository = useMemo(() => process.env.NEXT_PUBLIC_REPOSITORY_MODE === "api" ? new ApiRepository() : new LocalRepository(), []);
  return <RepositoryContext value={repository}>{children}</RepositoryContext>;
}
export function useRepository(): Repository {
  const repository = useContext(RepositoryContext);
  if (!repository) throw new Error("RepositoryProvider belum dipasang.");
  return repository;
}
