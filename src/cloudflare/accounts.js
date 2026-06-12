import { config, publicAccountList } from '../config.js';
import { UserError } from '../utils/errors.js';

export const listAccounts = () => publicAccountList();

export const getAccount = (alias) => {
  const normalized = alias?.toLowerCase();
  const account = config.accounts.get(normalized);
  if (!account) {
    const aliases = [...config.accounts.keys()].join(', ');
    throw new UserError(`Account alias tidak dikenal: ${alias}. Alias valid: ${aliases}`);
  }
  if (!account.token) {
    throw new UserError(`Token Cloudflare untuk account ${normalized} belum diisi di .env.`);
  }
  return account;
};

export const requireAccountId = (alias) => {
  const account = getAccount(alias);
  if (!account.accountId) {
    throw new UserError(`Account ID untuk ${account.alias} belum diisi di .env.`);
  }
  return account;
};
