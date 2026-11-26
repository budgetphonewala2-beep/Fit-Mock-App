import type { SubscriptionTier } from "@/lib/types";

/**
 * What access a user has right now. `SubscriptionTier` lists the three paid
 * tiers sold through the stores via Qonversion; `UserTier` adds "free" for
 * the default gating state every feature reads.
 *
 * The 7-day trial a yearly subscriber gets on day 1 is a *store* trial: the
 * store grants the `pro` entitlement for the trial window, so trialing users
 * resolve to `pro` here with no special state. On day 8 the store either
 * auto-charges (user stays `pro`) or revokes the entitlement and the user
 * drops to `free`.
 */
export type UserTier = "free" | SubscriptionTier;

/**
 * Features the UI and API routes gate on. Add one entry per gated surface
 * (not per button) so the table stays short and copy stays in one place.
 */
export type GatedFeature =
  | "diet.text"
  | "diet.photo"
  | "workouts.plan"
  | "workouts.home"
  | "aiDietPlan"
  | "coach.basic"
  | "coach.adaptive"
  | "challenges"
  | "trainerCall";

/**
 * Minimum tier that unlocks a feature. "free" means every user gets it.
 */
export const FEATURE_REQUIREMENTS: Record<GatedFeature, UserTier> = {
  "diet.text": "free",
  "diet.photo": "pro",
  "workouts.plan": "starter",
  "workouts.home": "pro",
  "aiDietPlan": "pro",
  "coach.basic": "starter",
  "coach.adaptive": "pro",
  "challenges": "starter",
  "trainerCall": "elite",
};

const TIER_RANK: Record<UserTier, number> = {
  free: 0,
  starter: 1,
  pro: 2,
  elite: 3,
};

export function canAccess(tier: UserTier, feature: GatedFeature): boolean {
  return TIER_RANK[tier] >= TIER_RANK[FEATURE_REQUIREMENTS[feature]];
}

/**
 * Collapse "no active entitlement" to `free`, otherwise pass the entitlement
 * through. The Qonversion listener in the provider already resolves to the
 * highest active tier via `activeTierFromEntitlements`.
 */
export function resolveUserTier(paidTier: SubscriptionTier | null): UserTier {
  return paidTier ?? "free";
}

/**
 * Which paid tier the upgrade sheet should target for a given gated tap.
 * Starter opens workouts / challenges / basic coach; Pro opens photo + AI
 * meal plan + adaptive coach + home workouts; Elite is the trainer call.
 */
export function upgradeTargetFor(feature: GatedFeature): SubscriptionTier {
  const required = FEATURE_REQUIREMENTS[feature];
  return required === "free" ? "starter" : required;
}
