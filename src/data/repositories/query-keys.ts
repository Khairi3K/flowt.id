export const queryKeys = {
  all: ["flowt"] as const,
  profile: () => [...queryKeys.all, "profile"] as const,
  data: () => [...queryKeys.all, "data"] as const,
};
