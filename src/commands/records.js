import { requireZoneByName } from '../cloudflare/zones.js';
import { listRecords } from '../cloudflare/records.js';
import { commandArgs, usage } from '../utils/parser.js';
import { UserError } from '../utils/errors.js';
import { formatRecordsForTelegram } from '../utils/format.js';

export const registerRecordsCommand = (bot) => {
  bot.command('records', async (ctx) => {
    const [accountAlias, domain] = commandArgs(ctx);
    if (!accountAlias || !domain) throw new UserError(usage('/records main domain.com'));

    const zone = await requireZoneByName(accountAlias, domain);
    const records = await listRecords(accountAlias, zone.id);
    await ctx.reply(`DNS records ${zone.name}:\n\n${formatRecordsForTelegram(records)}`);
  });
};
