import { listAccounts } from '../cloudflare/accounts.js';
import { formatAccounts } from '../utils/format.js';

export const registerAccountsCommand = (bot) => {
  bot.command('accounts', async (ctx) => {
    await ctx.reply(formatAccounts(listAccounts()));
  });
};
