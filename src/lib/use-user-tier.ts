"use client";

import { useDietFit } from "@/components/providers/dietfit-provider";
import { PAYWALL_ENABLED } from "@/lib/billing-flags";
import {
  canAccess,
  resolveUserTier,
  type GatedFeature,
  type UserTier,
} from "@/lib/user-tier";

type UseUserTierResult = {
  tier: UserTier;
  canAccess: (feature: GatedFeature) => boolean;
};

/**
 * Current user's effective tier. The 7-day store trial grants `pro` via
 * Qonversion for its window and revokes it on day 8, so the hook just reads
 * the active entitlement through the provider; no clock of our own.
 *
 * While PAYWALL_ENABLED is false the whole gating system is disabled and
 * every caller sees "elite", so no feature appears locked during the Play
 * review posture. Flip the flag in billing-flags.ts to turn gating on.
 */
export function useUserTier(): UseUserTierResult {
  const { state } = useDietFit();

  if (!PAYWALL_ENABLED) {
    return { tier: "elite", canAccess: () => true };
  }

  const paidTier =
    state.subscriptionTier && state.paywallCompleted ? state.subscriptionTier : null;
  const tier = resolveUserTier(paidTier);

  return { tier, canAccess: (feature) => canAccess(tier, feature) };
}
