import { describe, expect, it } from "vitest";
import { canUseFlowtModel, flowtModels, resolveFlowtModel } from "./models";

describe("Flowt model registry", () => {
  it("maps every service tier to a server model environment variable", () => {
    expect(flowtModels.map((model) => model.geminiModelEnv)).toEqual([
      "GEMINI_MODEL_FLOWT_4_5", "GEMINI_MODEL_FLOWT_5_0", "GEMINI_MODEL_FLOWT_5_1",
    ]);
  });
  it("gates premium tiers and migrates unknown conversation models to the free model", () => {
    expect(canUseFlowtModel("free", "flowt-4-5")).toBe(true);
    expect(canUseFlowtModel("free", "flowt-5-0")).toBe(false);
    expect(canUseFlowtModel("premium", "flowt-5-1")).toBe(true);
    expect(resolveFlowtModel("legacy-model").id).toBe("flowt-4-5");
  });
});
