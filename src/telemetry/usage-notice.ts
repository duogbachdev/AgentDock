// AgentDock has no telemetry sender. Keep the upstream consent types for IPC compatibility.
export const USAGE_ANALYTICS_AVAILABLE: boolean = false;
export const USAGE_PRIVACY_URL = "https://github.com/duogbachdev/AgentDock#privacy-and-updates";
export const USAGE_CONSENT_ASKED: boolean = false;
export const USAGE_ANALYTICS_MANDATORY: boolean = false;

export interface UsageNoticeConditions {
  /** True only where the telemetry host answers — the Electron host. */
  readonly electronHost: boolean;
  /** Main-owned consent phase, as `consent-store.ts` reports it. */
  readonly consent: string;
  /** Defaults to the constant; a parameter so the tests can drive both. */
  readonly enabled?: boolean;
}

/**
 * Pure, so the decision is testable without mounting anything — the
 * `shouldShowNotice` precedent. The case that matters most — a host that
 * cannot do analytics -> false, whatever consent claims — is exactly the one
 * a rendering test would be worst at proving.
 */
export function shouldShowUsageNotice(conditions: UsageNoticeConditions): boolean {
  const enabled = conditions.enabled ?? USAGE_ANALYTICS_AVAILABLE;
  // `USAGE_CONSENT_ASKED` short-circuits everything below it. The rest of the
  // predicate is kept intact rather than deleted: it is the condition the
  // dialog would come back under, and the tests still drive it through the
  // `enabled` parameter.
  return (
    USAGE_CONSENT_ASKED && enabled && conditions.electronHost && conditions.consent === "unanswered"
  );
}
