import { describe, expect, it } from "vitest";
import { canAccess, resolveUserTier, upgradeTargetFor } from "@/lib/user-tier";

describe("resolveUserTier", () => {
  it("collapses no active entitlement to free", () => {
    expect(resolveUserTier(null)).toBe("free");
  });

  it("passes each paid entitlement through", () => {
    expect(resolveUserTier("starter")).toBe("starter");
    expect(resolveUserTier("pro")).toBe("pro");
    expect(resolveUserTier("elite")).toBe("elite");
  });
});

describe("canAccess", () => {
  it("lets the free tier text-log meals and nothing else", () => {
    expect(canAccess("free", "diet.text")).toBe(true);
    expect(canAccess("free", "diet.photo")).toBe(false);
    expect(canAccess("free", "workouts.plan")).toBe(false);
    expect(canAccess("free", "aiDietPlan")).toBe(false);
    expect(canAccess("free", "trainerCall")).toBe(false);
  });

  it("Starter opens workouts and the basic coach, not Pro features", () => {
    expect(canAccess("starter", "workouts.plan")).toBe(true);
    expect(canAccess("starter", "challenges")).toBe(true);
    expect(canAccess("starter", "coach.basic")).toBe(true);
    expect(canAccess("starter", "diet.photo")).toBe(false);
    expect(canAccess("starter", "aiDietPlan")).toBe(false);
  });

  it("Pro opens everything except the trainer call", () => {
    expect(canAccess("pro", "diet.photo")).toBe(true);
    expect(canAccess("pro", "aiDietPlan")).toBe(true);
    expect(canAccess("pro", "coach.adaptive")).toBe(true);
    expect(canAccess("pro", "workouts.home")).toBe(true);
    expect(canAccess("pro", "trainerCall")).toBe(false);
  });

  it("Elite opens everything", () => {
    expect(canAccess("elite", "trainerCall")).toBe(true);
    expect(canAccess("elite", "diet.photo")).toBe(true);
  });
});

describe("upgradeTargetFor", () => {
  it("names the real purchasable tier for each gated tap", () => {
    expect(upgradeTargetFor("diet.photo")).toBe("pro");
    expect(upgradeTargetFor("aiDietPlan")).toBe("pro");
    expect(upgradeTargetFor("workouts.plan")).toBe("starter");
    expect(upgradeTargetFor("challenges")).toBe("starter");
    expect(upgradeTargetFor("trainerCall")).toBe("elite");
  });
});
