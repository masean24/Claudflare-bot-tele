import { getZoneStatus } from '../cloudflare/zones.js';
import { commandArgs, usage } from '../utils/parser.js';
import { UserError } from '../utils/errors.js';
import { formatNameservers, maskId } from '../utils/format.js';

export const registerZoneStatusCommand = (bot) => {
  bot.command('zonestatus', async (ctx) => {
    const [accountAlias, domain] = commandArgs(ctx);
    if (!accountAlias || !domain) throw new UserError(usage('/zonestatus main domainbaru.com'));

    const zone = await getZoneStatus(accountAlias, domain);
    await ctx.reply(
      `Domain: ${zone.name}\n` +
      `Zone ID: ${maskId(zone.id)}\n` +
      `Status: ${zone.status || '-'}\n\n` +
      `Nameserver Cloudflare:\n${formatNameservers(zone.name_servers)}\n\n` +
      `Original nameserver:\n${formatNameservers(zone.original_name_servers)}`
    );
  });
};
