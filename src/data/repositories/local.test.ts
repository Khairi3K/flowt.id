// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { LocalRepository } from "./local";

describe("local repository", () => {
  beforeEach(() => localStorage.clear());
  it("persists demo data and clears it", async () => {
    const repository = new LocalRepository(localStorage);
    const data = await repository.loadDemo();
    expect(data.profile.onboardedAt).not.toBeNull();
    expect((await repository.getData()).transactions).toHaveLength(
      data.transactions.length,
    );
    await repository.clearAll();
    expect((await repository.getData()).accounts).toHaveLength(0);
  });
});
