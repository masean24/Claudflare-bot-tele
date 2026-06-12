import { listZones } from '../cloudflare/zones.js';
import { commandArgs, usage } from '../utils/parser.js';
import { UserError } from '../utils/errors.js';

export const registerZonesCommand = (bot) => {
  bot.command('zones', async (ctx) => {
    const [accountAlias] = commandArgs(ctx);
    if (!accountAlias) throw new UserError(usage('/zones main'));

    const zones = await listZones(accountAlias);
    if (!zones.length) {
      await ctx.reply(`Tidak ada domain di account ${accountAlias}.`);
      return;
    }

    const lines = zones.map((zone) => `- ${zone.name}: ${zone.status || '-'}`);
    await ctx.reply(`Zones ${accountAlias}:\n\n${lines.join('\n')}`);
  });
};
