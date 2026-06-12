import { createZone } from '../cloudflare/zones.js';
import { commandArgs, usage } from '../utils/parser.js';
import { UserError } from '../utils/errors.js';
import { addZoneReply } from '../utils/format.js';
import { auditLog } from '../utils/logger.js';

export const registerAddZoneCommand = (bot) => {
  bot.command('addzone', async (ctx) => {
    const [accountAlias, domain] = commandArgs(ctx);
    if (!accountAlias || !domain) throw new UserError(usage('/addzone main domainbaru.com'));

    try {
      const { zone, created } = await createZone(accountAlias, domain);
      await auditLog({
        telegramUserId: ctx.from.id,
        accountAlias,
        domain: zone.name,
        action: 'addzone',
        success: true,
        message: created ? 'zone created' : 'zone already exists'
      });
      await ctx.reply(addZoneReply(zone, accountAlias, created));
    } catch (error) {
      await auditLog({
        telegramUserId: ctx.from.id,
        accountAlias,
        domain,
        action: 'addzone',
        success: false,
        message: error.message
      });
      throw error;
    }
  });
};
