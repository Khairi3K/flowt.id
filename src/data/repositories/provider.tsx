"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { LocalRepository } from "./local";
import type { Repository } from "./types";

const RepositoryContext = createContext<Repository | null>(null);
export function RepositoryProvider({ children }: { children: ReactNode }) {
  const repository = useMemo(() => new LocalRepository(), []);
  return <RepositoryContext value={repository}>{children}</RepositoryContext>;
}
export function useRepository(): Repository {
  const repository = useContext(RepositoryContext);
  if (!repository) throw new Error("RepositoryProvider belum dipasang.");
  return repository;
}
