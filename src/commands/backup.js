import { requireZoneByName } from '../cloudflare/zones.js';
import { listRecords } from '../cloudflare/records.js';
import { commandArgs, usage } from '../utils/parser.js';
import { UserError } from '../utils/errors.js';
import { writeRecordsBackup } from '../utils/backup.js';
import { auditLog } from '../utils/logger.js';

export const backupDomainRecords = async ({ ctx, accountAlias, domain, reason }) => {
  const zone = await requireZoneByName(accountAlias, domain);
  const records = await listRecords(accountAlias, zone.id);
  const filePath = await writeRecordsBackup({
    accountAlias,
    domain: zone.name,
    records,
    reason
  });
  return { zone, records, filePath };
};

export const registerBackupCommand = (bot) => {
  bot.command('backup', async (ctx) => {
    const [accountAlias, domain] = commandArgs(ctx);
    if (!accountAlias || !domain) throw new UserError(usage('/backup main domain.com'));

    try {
      const { zone, records, filePath } = await backupDomainRecords({
        ctx,
        accountAlias,
        domain,
        reason: 'manual backup'
      });
      await auditLog({
        telegramUserId: ctx.from.id,
        accountAlias,
        domain: zone.name,
        action: 'backup',
        success: true,
        message: `backup created with ${records.length} records`
      });
      await ctx.reply(`✅ Backup selesai\n\nDomain: ${zone.name}\nRecords: ${records.length}\nFile: ${filePath}`);
    } catch (error) {
      await auditLog({
        telegramUserId: ctx.from.id,
        accountAlias,
        domain,
        action: 'backup',
        success: false,
        message: error.message
      });
      throw error;
    }
  });
};
