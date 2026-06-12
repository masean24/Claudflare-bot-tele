import { upsertMX } from '../cloudflare/records.js';
import { commandArgs, usage } from '../utils/parser.js';
import { UserError } from '../utils/errors.js';
import { validatePriority } from '../utils/validator.js';
import { auditLog } from '../utils/logger.js';
import { backupDomainRecords } from './backup.js';

export const registerMxCommand = (bot, config) => {
  bot.command('mx', async (ctx) => {
    const [accountAlias, domain, mxTarget = config.defaultMxTarget, priorityInput] = commandArgs(ctx);
    if (!accountAlias || !domain || !mxTarget) {
      throw new UserError(usage('/mx main domain.com mail.avorix.id 10'));
    }
    const priority = validatePriority(priorityInput, config.defaultMxPriority);

    try {
      await backupDomainRecords({ ctx, accountAlias, domain, reason: 'before mx upsert' });
      const { zone, record, action } = await upsertMX(accountAlias, domain, mxTarget, priority);
      await auditLog({
        telegramUserId: ctx.from.id,
        accountAlias,
        domain: zone.name,
        action: 'mx',
        success: true,
        message: `${action.toLowerCase()} MX ${record.name} to ${mxTarget} priority ${priority}`
      });
      await ctx.reply(`✅ ${action} MX ${zone.name} -> ${mxTarget} priority ${priority}`);
    } catch (error) {
      await auditLog({
        telegramUserId: ctx.from.id,
        accountAlias,
        domain,
        action: 'mx',
        success: false,
        message: error.message
      });
      throw error;
    }
  });
};
