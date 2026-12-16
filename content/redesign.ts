/** Public paths preserve existing CMS identifiers. */
export const servicePaths: Record<string, string> = {
  "trading-cashbacks": "/cashbacks",
  "competitions-rewards": "/competitions",
  "market-analysis": "/market-analysis",
  "community-of-traders": "/community",
  "trading-utilities": "/utilities",
};
/** Commercial proposal only. Never render as a live offer. */
export const cashbackDraft = {
  status: "draft",
  cashbackPercent: 19,
  monthlyNotionalUSD: 5000,
  minimumDepositImposedByCommunity: false,
  requires: [
    "broker approval",
    "jurisdictions",
    "eligible instruments",
    "calculation rules",
    "payout terms",
  ],
} as const;
