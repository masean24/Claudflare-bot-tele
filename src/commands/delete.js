import { deleteDnsRecordByTypeName } from '../cloudflare/records.js';
import { commandArgs, usage } from '../utils/parser.js';
import { UserError } from '../utils/errors.js';
import { auditLog } from '../utils/logger.js';
import { backupDomainRecords } from './backup.js';

export const registerDeleteCommand = (bot) => {
  bot.command('delete', async (ctx) => {
    const [accountAlias, domain, type, name] = commandArgs(ctx);
    if (!accountAlias || !domain || !type || !name) {
      throw new UserError(usage('/delete main avorix.id TXT _dmarc'));
    }

    try {
      await backupDomainRecords({ ctx, accountAlias, domain, reason: 'before delete record' });
      const { zone, record } = await deleteDnsRecordByTypeName(accountAlias, domain, type, name);
      await auditLog({
        telegramUserId: ctx.from.id,
        accountAlias,
        domain: zone.name,
        action: 'delete_record',
        success: true,
        message: `deleted ${record.type} ${record.name}`
      });
      await ctx.reply(`✅ Deleted ${record.type} ${record.name} -> ${record.content}`);
    } catch (error) {
      await auditLog({
        telegramUserId: ctx.from.id,
        accountAlias,
        domain,
        action: 'delete_record',
        success: false,
        message: error.message
      });
      throw error;
    }
  });
};
