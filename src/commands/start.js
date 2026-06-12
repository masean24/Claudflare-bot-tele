import { sendHomeMenu } from './menu.js';

export const registerStartCommand = (bot) => {
  bot.start(async (ctx) => {
    await ctx.reply(
      'Cloudflare DNS Telegram Bot aktif.\n\nPakai tombol menu di bawah, atau /help untuk command manual.'
    );
    await sendHomeMenu(ctx);
  });
};
