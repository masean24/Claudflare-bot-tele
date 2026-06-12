export const ensureFreePlan = async (zone) => {
  // Cloudflare creates zones on the default/free flow for API token accounts.
  // This helper intentionally never upgrades or selects a paid plan.
  return zone;
};
