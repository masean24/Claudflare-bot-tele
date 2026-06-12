import { createZone } from '../cloudflare/zones.js';
import { upsertMX } from '../cloudflare/records.js';
import { commandArgs, usage } from '../utils/parser.js';
import { UserError } from '../utils/errors.js';
import { validatePriority } from '../utils/validator.js';
import { auditLog } from '../utils/logger.js';
import { formatNameservers } from '../utils/format.js';
import { backupDomainRecords } from './backup.js';

export const registerSetupDomainCommand = (bot, config) => {
  bot.command('setupdomain', async (ctx) => {
    const [accountAlias, domain, mxTarget = config.defaultMxTarget, priorityInput] = commandArgs(ctx);
    if (!accountAlias || !domain || !mxTarget) {
      throw new UserError(usage('/setupdomain main domainbaru.com mail.avorix.id 10'));
    }
    const priority = validatePriority(priorityInput, config.defaultMxPriority);
    let zone;
    let partial = false;

    try {
      const result = await createZone(accountAlias, domain);
      zone = result.zone;

      try {
        await backupDomainRecords({ ctx, accountAlias, domain: zone.name, reason: 'before setupdomain mx' });
      } catch (backupError) {
        console.error(backupError);
      }

      try {
        await upsertMX(accountAlias, zone.name, mxTarget, priority);
      } catch (mxError) {
        partial = true;
        await auditLog({
          telegramUserId: ctx.from.id,
          accountAlias,
          domain: zone.name,
          action: 'setupdomain',
          success: false,
          message: `zone ready but MX failed: ${mxError.message}`
        });
        await ctx.reply(
          `⚠️ Partial success\n\nDomain: ${zone.name}\nStatus: ${zone.status || '-'}\nMX gagal: ${mxError.message}\n\n` +
          `Ganti nameserver domain ke:\n\n${formatNameservers(zone.name_servers)}`
        );
        return;
      }

      await auditLog({
        telegramUserId: ctx.from.id,
        accountAlias,
        domain: zone.name,
        action: 'setupdomain',
        success: true,
        message: `setup complete MX ${mxTarget} priority ${priority}`
      });
      await ctx.reply(
        `✅ Setup domain selesai\n\n` +
        `Domain: ${zone.name}\n` +
        `MX: ${mxTarget}\n` +
        `Priority: ${priority}\n` +
        `Status: ${zone.status || '-'}\n\n` +
        `Ganti nameserver domain ke:\n\n${formatNameservers(zone.name_servers)}\n\n` +
        `Catatan:\nNameserver tetap harus diganti manual di registrar.`
      );
    } catch (error) {
      if (!partial) {
        await auditLog({
          telegramUserId: ctx.from.id,
          accountAlias,
          domain,
          action: 'setupdomain',
          success: false,
          message: error.message
        });
      }
      throw error;
    }
  });
};
