import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getStoreHost } from "@/lib/paywall-store-host-server";
import { PAYWALL_ENABLED } from "@/lib/billing-flags";
import PaywallClient from "./paywall-client";

// Server component so the first paint has the right {store} wording for the
// renewal line. The client reads `useSearchParams()` so it must sit under a
// Suspense boundary — the boundary belongs here, not inside the client, or
// the page fails to prerender at build time.
//
// When PAYWALL_ENABLED is false (Qonversion billing not wired) every path
// into /paywall — the layout gate, onboarding's "Unlock my plan", and the
// in-app Upgrade CTAs — bounces straight into the app instead.
export default async function PaywallPage() {
  if (!PAYWALL_ENABLED) {
    redirect("/workout");
  }
  const storeHost = await getStoreHost();
  return (
    <Suspense fallback={null}>
      <PaywallClient storeHost={storeHost} />
    </Suspense>
  );
}
