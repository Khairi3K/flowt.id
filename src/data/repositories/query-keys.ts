export const queryKeys = {
  all: ["flowt"] as const,
  profile: () => [...queryKeys.all, "profile"] as const,
  data: () => [...queryKeys.all, "data"] as const,
  transactions: (filters: unknown) => [...queryKeys.all, "transactions", filters] as const,
  transaction: (id: string) => [...queryKeys.all, "transaction", id] as const,
};
