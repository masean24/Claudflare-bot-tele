import { Markup } from 'telegraf';
import { listAccounts } from '../cloudflare/accounts.js';
import { listZones, getZoneStatus } from '../cloudflare/zones.js';
import { listRecords, upsertMX } from '../cloudflare/records.js';
import { writeRecordsBackup } from '../utils/backup.js';
import { auditLog } from '../utils/logger.js';
import { formatAccounts, formatNameservers, formatRecordsForTelegram, maskId } from '../utils/format.js';

const short = (value, max = 28) => (value.length > max ? `${value.slice(0, max - 1)}...` : value);

const safeEdit = async (ctx, text, keyboard) => {
  try {
    await ctx.editMessageText(text, keyboard);
  } catch {
    await ctx.reply(text, keyboard);
  }
};

const homeKeyboard = () =>
  Markup.inlineKeyboard([
    [Markup.button.callback('Accounts', 'menu:accounts'), Markup.button.callback('Help', 'menu:help')],
    [Markup.button.callback('Add domain guide', 'menu:addzone'), Markup.button.callback('Manual commands', 'menu:commands')]
  ]);

const accountKeyboard = () => {
  const rows = listAccounts().map((account) => [
    Markup.button.callback(`${account.alias} - ${account.name}`, `acct:${account.alias}`)
  ]);
  rows.push([Markup.button.callback('Back', 'menu:home')]);
  return Markup.inlineKeyboard(rows);
};

const zoneKeyboard = (accountAlias, zones) => {
  const rows = zones.slice(0, 20).map((zone) => [
    Markup.button.callback(`${zone.name} (${zone.status || '-'})`, `zone:${accountAlias}:${zone.name}`)
  ]);
  rows.push([
    Markup.button.callback('Refresh', `acct:${accountAlias}`),
    Markup.button.callback('Back', 'menu:accounts')
  ]);
  return Markup.inlineKeyboard(rows);
};

const domainKeyboard = (accountAlias, domain) =>
  Markup.inlineKeyboard([
    [
      Markup.button.callback('Status', `status:${accountAlias}:${domain}`),
      Markup.button.callback('Records', `records:${accountAlias}:${domain}`)
    ],
    [
      Markup.button.callback('Backup', `backup:${accountAlias}:${domain}`),
      Markup.button.callback('MX default', `mxconfirm:${accountAlias}:${domain}`)
    ],
    [Markup.button.callback('Back to zones', `acct:${accountAlias}`), Markup.button.callback('Home', 'menu:home')]
  ]);

const confirmMxKeyboard = (accountAlias, domain) =>
  Markup.inlineKeyboard([
    [Markup.button.callback('Confirm update MX', `mxdo:${accountAlias}:${domain}`)],
    [Markup.button.callback('Cancel', `zone:${accountAlias}:${domain}`)]
  ]);

export const menuText =
  'Cloudflare DNS Bot\n\n' +
  'Pilih menu di bawah. Untuk add/delete record yang butuh input detail, tetap bisa pakai command manual.';

export const sendHomeMenu = async (ctx) => {
  await ctx.reply(menuText, homeKeyboard());
};

export const registerMenuCommand = (bot, config) => {
  bot.command('menu', sendHomeMenu);

  bot.action('menu:home', async (ctx) => {
    await ctx.answerCbQuery();
    await safeEdit(ctx, menuText, homeKeyboard());
  });

  bot.action('menu:help', async (ctx) => {
    await ctx.answerCbQuery();
    await safeEdit(
      ctx,
      'Menu cepat:\n\nAccounts -> pilih akun Cloudflare.\nPilih domain -> cek status, records, backup, atau update MX default.\n\nCommand manual tetap tersedia untuk add zone, add record, dan delete record.',
      homeKeyboard()
    );
  });

  bot.action('menu:commands', async (ctx) => {
    await ctx.answerCbQuery();
    await safeEdit(
      ctx,
      'Command manual utama:\n\n/accounts\n/zones main\n/addzone main domain.com\n/records main domain.com\n/mx main domain.com mail.avorix.id 10\n/add main domain.com TXT test "hello world"\n/delete main domain.com TXT test\n/backup main domain.com',
      homeKeyboard()
    );
  });

  bot.action('menu:addzone', async (ctx) => {
    await ctx.answerCbQuery();
    await safeEdit(
      ctx,
      'Tambah domain baru:\n\n/addzone main domainbaru.com\n\nAtau setup domain + MX:\n\n/setupdomain main domainbaru.com mail.avorix.id 10\n\nNameserver tetap diganti manual di registrar.',
      homeKeyboard()
    );
  });

  bot.action('menu:accounts', async (ctx) => {
    await ctx.answerCbQuery();
    await safeEdit(ctx, formatAccounts(listAccounts()), accountKeyboard());
  });

  bot.action(/^acct:([^:]+)$/, async (ctx) => {
    const accountAlias = ctx.match[1];
    await ctx.answerCbQuery('Loading zones...');
    const zones = await listZones(accountAlias);
    if (!zones.length) {
      await safeEdit(ctx, `Belum ada domain di account ${accountAlias}.`, accountKeyboard());
      return;
    }
    await safeEdit(ctx, `Zones ${accountAlias}:\n\nPilih domain:`, zoneKeyboard(accountAlias, zones));
  });

  bot.action(/^zone:([^:]+):(.+)$/, async (ctx) => {
    const [, accountAlias, domain] = ctx.match;
    await ctx.answerCbQuery();
    await safeEdit(
      ctx,
      `Domain: ${domain}\nAccount: ${accountAlias}\n\nPilih aksi:`,
      domainKeyboard(accountAlias, domain)
    );
  });

  bot.action(/^status:([^:]+):(.+)$/, async (ctx) => {
    const [, accountAlias, domain] = ctx.match;
    await ctx.answerCbQuery('Checking status...');
    const zone = await getZoneStatus(accountAlias, domain);
    await safeEdit(
      ctx,
      `Domain: ${zone.name}\n` +
        `Zone ID: ${maskId(zone.id)}\n` +
        `Status: ${zone.status || '-'}\n\n` +
        `Nameserver Cloudflare:\n${formatNameservers(zone.name_servers)}\n\n` +
        `Original nameserver:\n${formatNameservers(zone.original_name_servers)}`,
      domainKeyboard(accountAlias, zone.name)
    );
  });

  bot.action(/^records:([^:]+):(.+)$/, async (ctx) => {
    const [, accountAlias, domain] = ctx.match;
    await ctx.answerCbQuery('Loading records...');
    const zone = await getZoneStatus(accountAlias, domain);
    const records = await listRecords(accountAlias, zone.id);
    await safeEdit(
      ctx,
      `DNS records ${zone.name}:\n\n${formatRecordsForTelegram(records, 25)}`,
      domainKeyboard(accountAlias, zone.name)
    );
  });

  bot.action(/^backup:([^:]+):(.+)$/, async (ctx) => {
    const [, accountAlias, domain] = ctx.match;
    await ctx.answerCbQuery('Creating backup...');
    const zone = await getZoneStatus(accountAlias, domain);
    const records = await listRecords(accountAlias, zone.id);
    const filePath = await writeRecordsBackup({
      accountAlias,
      domain: zone.name,
      records,
      reason: 'interactive backup'
    });
    await auditLog({
      telegramUserId: ctx.from.id,
      accountAlias,
      domain: zone.name,
      action: 'backup',
      success: true,
      message: `interactive backup created with ${records.length} records`
    });
    await safeEdit(
      ctx,
      `Backup selesai\n\nDomain: ${zone.name}\nRecords: ${records.length}\nFile: ${filePath}`,
      domainKeyboard(accountAlias, zone.name)
    );
  });

  bot.action(/^mxconfirm:([^:]+):(.+)$/, async (ctx) => {
    const [, accountAlias, domain] = ctx.match;
    await ctx.answerCbQuery();
    await safeEdit(
      ctx,
      `Update MX root domain?\n\nDomain: ${domain}\nTarget: ${config.defaultMxTarget}\nPriority: ${config.defaultMxPriority}\n\nBot akan backup DNS dulu sebelum update.`,
      confirmMxKeyboard(accountAlias, domain)
    );
  });

  bot.action(/^mxdo:([^:]+):(.+)$/, async (ctx) => {
    const [, accountAlias, domain] = ctx.match;
    await ctx.answerCbQuery('Updating MX...');
    const zone = await getZoneStatus(accountAlias, domain);
    const records = await listRecords(accountAlias, zone.id);
    await writeRecordsBackup({
      accountAlias,
      domain: zone.name,
      records,
      reason: 'before interactive mx upsert'
    });
    const { record, action } = await upsertMX(
      accountAlias,
      zone.name,
      config.defaultMxTarget,
      config.defaultMxPriority
    );
    await auditLog({
      telegramUserId: ctx.from.id,
      accountAlias,
      domain: zone.name,
      action: 'mx',
      success: true,
      message: `interactive ${action.toLowerCase()} MX ${record.name}`
    });
    await safeEdit(
      ctx,
      `${action} MX\n\nDomain: ${zone.name}\nTarget: ${config.defaultMxTarget}\nPriority: ${config.defaultMxPriority}`,
      domainKeyboard(accountAlias, zone.name)
    );
  });
};
