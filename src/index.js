import { createBot } from './bot.js';
import { config } from './config.js';
import { ensureDataDirs } from './utils/backup.js';
import { ensureAuditLog } from './utils/logger.js';

await ensureDataDirs();
await ensureAuditLog();

const bot = createBot(config);

await bot.launch();
console.log('Cloudflare DNS Telegram Bot is running with long polling.');

const shutdown = async (signal) => {
  console.log(`Received ${signal}. Stopping bot...`);
  bot.stop(signal);
  process.exit(0);
};

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
