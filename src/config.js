import dotenv from 'dotenv';

dotenv.config();

const required = (name) => {
  const value = process.env[name];
  if (!value || value.trim() === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
};

const optional = (name, fallback = '') => {
  const value = process.env[name];
  return value && value.trim() !== '' ? value.trim() : fallback;
};

const parseAccounts = () => {
  const aliases = optional('CF_ACCOUNTS')
    .split(',')
    .map((alias) => alias.trim().toLowerCase())
    .filter(Boolean);

  const accounts = new Map();
  for (const alias of aliases) {
    const prefix = `CF_${alias.toUpperCase()}`;
    accounts.set(alias, {
      alias,
      name: optional(`${prefix}_NAME`, alias),
      token: optional(`${prefix}_TOKEN`),
      accountId: optional(`${prefix}_ACCOUNT_ID`)
    });
  }

  return accounts;
};

export const config = {
  telegramBotToken: required('TELEGRAM_BOT_TOKEN'),
  telegramAdminId: required('TELEGRAM_ADMIN_ID'),
  defaultMxTarget: optional('DEFAULT_MX_TARGET', 'mail.avorix.id'),
  defaultMxPriority: Number.parseInt(optional('DEFAULT_MX_PRIORITY', '10'), 10),
  accounts: parseAccounts()
};

if (config.accounts.size === 0) {
  throw new Error('No Cloudflare accounts configured. Set CF_ACCOUNTS in .env.');
}

export const publicAccountList = () =>
  [...config.accounts.values()].map(({ alias, name, accountId }) => ({
    alias,
    name,
    hasAccountId: Boolean(accountId)
  }));
