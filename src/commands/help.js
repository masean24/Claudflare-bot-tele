export const helpText = `Command tersedia:
/start
/menu
/help
/accounts
/zones <accountAlias>
/addzone <accountAlias> <domain>
/zonestatus <accountAlias> <domain>
/setupdomain <accountAlias> <domain> <mxTarget> [priority]
/records <accountAlias> <domain>
/mx <accountAlias> <domain> <mxTarget> [priority]
/add <accountAlias> <domain> <type> <name> <content> [priority]
/delete <accountAlias> <domain> <type> <name>
/backup <accountAlias> <domain>

Contoh:
/accounts
/zones main
/addzone main domainbaru.com
/zonestatus main domainbaru.com
/setupdomain main domainbaru.com mail.avorix.id 10
/records main domainbaru.com
/mx main hubify.store mail.avorix.id 10
/add main avorix.id TXT _dmarc "v=DMARC1; p=none;"
/delete main avorix.id TXT _dmarc
/backup main avorix.id

Tips:
Gunakan /menu untuk tombol interaktif.`;

export const registerHelpCommand = (bot) => {
  bot.help(async (ctx) => {
    await ctx.reply(helpText);
  });
};
