import { cfRequest } from './client.js';
import { requireAccountId } from './accounts.js';
import { ensureFreePlan } from './subscriptions.js';
import { UserError } from '../utils/errors.js';
import { normalizeDomain } from '../utils/validator.js';

export const listZones = async (accountAlias) => {
  const account = requireAccountId(accountAlias);
  return cfRequest(account.alias, `/zones?account.id=${encodeURIComponent(account.accountId)}&per_page=100`);
};

export const getZoneByName = async (accountAlias, domain) => {
  const account = requireAccountId(accountAlias);
  const name = normalizeDomain(domain);
  const zones = await cfRequest(
    account.alias,
    `/zones?name=${encodeURIComponent(name)}&account.id=${encodeURIComponent(account.accountId)}&per_page=1`
  );
  return zones[0] || null;
};

export const requireZoneByName = async (accountAlias, domain) => {
  const zone = await getZoneByName(accountAlias, domain);
  if (!zone) {
    throw new UserError(`Domain ${normalizeDomain(domain)} belum ada di Cloudflare.`);
  }
  return zone;
};

export const createZone = async (accountAlias, domain) => {
  const account = requireAccountId(accountAlias);
  const name = normalizeDomain(domain);
  const existing = await getZoneByName(account.alias, name);
  if (existing) {
    return { zone: existing, created: false };
  }

  const zone = await cfRequest(account.alias, '/zones', {
    method: 'POST',
    body: {
      name,
      account: { id: account.accountId },
      type: 'full'
    }
  });

  return { zone: await ensureFreePlan(zone), created: true };
};

export const getZoneStatus = async (accountAlias, domain) => {
  const zone = await requireZoneByName(accountAlias, domain);
  return zone;
};
