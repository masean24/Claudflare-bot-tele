import { addDnsRecord } from '../cloudflare/records.js';
import { commandArgs, usage } from '../utils/parser.js';
import { UserError } from '../utils/errors.js';
import { auditLog } from '../utils/logger.js';
import { backupDomainRecords } from './backup.js';

export const registerAddCommand = (bot) => {
  bot.command('add', async (ctx) => {
    const [accountAlias, domain, type, name, content, priority] = commandArgs(ctx);
    if (!accountAlias || !domain || !type || !name || !content) {
      throw new UserError(usage('/add main avorix.id TXT _dmarc "v=DMARC1; p=none;"'));
    }

    try {
      await backupDomainRecords({ ctx, accountAlias, domain, reason: 'before add record' });
      const { zone, record } = await addDnsRecord(accountAlias, domain, {
        type,
        name,
        content,
        priority
      });
      await auditLog({
        telegramUserId: ctx.from.id,
        accountAlias,
        domain: zone.name,
        action: 'add_record',
        success: true,
        message: `created ${record.type} ${record.name}`
      });
      await ctx.reply(`✅ Created ${record.type} ${record.name} -> ${record.content}`);
    } catch (error) {
      await auditLog({
        telegramUserId: ctx.from.id,
        accountAlias,
        domain,
        action: 'add_record',
        success: false,
        message: error.message
      });
      throw error;
    }
  });
};
