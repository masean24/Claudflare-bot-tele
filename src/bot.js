import { Telegraf } from 'telegraf';
import { requireAdmin } from './utils/auth.js';
import { isUserSafeError } from './utils/errors.js';
import { registerStartCommand } from './commands/start.js';
import { registerHelpCommand } from './commands/help.js';
import { registerAccountsCommand } from './commands/accounts.js';
import { registerZonesCommand } from './commands/zones.js';
import { registerAddZoneCommand } from './commands/addzone.js';
import { registerZoneStatusCommand } from './commands/zonestatus.js';
import { registerSetupDomainCommand } from './commands/setupdomain.js';
import { registerRecordsCommand } from './commands/records.js';
import { registerMxCommand } from './commands/mx.js';
import { registerAddCommand } from './commands/add.js';
import { registerDeleteCommand } from './commands/delete.js';
import { registerBackupCommand } from './commands/backup.js';
import { registerMenuCommand } from './commands/menu.js';

export const createBot = (config) => {
  const bot = new Telegraf(config.telegramBotToken);

  bot.use(requireAdmin(config.telegramAdminId));

  registerStartCommand(bot);
  registerMenuCommand(bot, config);
  registerHelpCommand(bot);
  registerAccountsCommand(bot);
  registerZonesCommand(bot);
  registerAddZoneCommand(bot);
  registerZoneStatusCommand(bot);
  registerSetupDomainCommand(bot, config);
  registerRecordsCommand(bot);
  registerMxCommand(bot, config);
  registerAddCommand(bot);
  registerDeleteCommand(bot);
  registerBackupCommand(bot);

  bot.catch(async (error, ctx) => {
    console.error(error);
    const message = isUserSafeError(error)
      ? error.message
      : 'Terjadi error internal. Cek log server untuk detail teknis.';
    try {
      await ctx.reply(message);
    } catch (replyError) {
      console.error(replyError);
    }
  });

  return bot;
};
