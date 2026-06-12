export const bullet = (items) => items.map((item) => `- ${item}`).join('\n');

export const maskId = (id) => (id ? `${id.slice(0, 8)}...` : '-');

export const formatAccounts = (accounts) => {
  if (accounts.length === 0) return 'Belum ada akun Cloudflare dikonfigurasi.';
  return `Accounts:\n\n${accounts.map((a) => `- ${a.alias}: ${a.name}`).join('\n')}`;
};

export const formatNameservers = (nameservers = []) => {
  if (!nameservers.length) return 'Nameserver belum tersedia dari Cloudflare.';
  return nameservers.map((ns, index) => `${index + 1}. ${ns}`).join('\n');
};

export const formatZoneSummary = (zone) =>
  [
    `Domain: ${zone.name}`,
    `Status: ${zone.status || '-'}`,
    `Plan: ${zone.plan?.name || zone.plan?.legacy_id || '-'}`
  ].join('\n');

export const formatRecordsForTelegram = (records, limit = 40) => {
  if (!records.length) return 'Tidak ada DNS record.';
  const visible = records.slice(0, limit);
  const lines = visible.map((record) => {
    const priority = record.priority !== undefined ? ` priority=${record.priority}` : '';
    const proxied = record.proxied !== undefined ? ` proxied=${record.proxied}` : '';
    return `${record.type} ${record.name} -> ${record.content}${priority} ttl=${record.ttl}${proxied}`;
  });
  if (records.length > limit) {
    lines.push(`...dan ${records.length - limit} record lain. Gunakan /backup untuk dump lengkap.`);
  }
  return lines.join('\n');
};

export const addZoneReply = (zone, accountAlias, created = true) =>
  `${created ? '✅ Domain berhasil ditambahkan ke Cloudflare' : 'ℹ️ Domain sudah ada di Cloudflare'}\n\n` +
  `${formatZoneSummary(zone)}\n\n` +
  `Ganti nameserver di registrar ke:\n\n${formatNameservers(zone.name_servers)}\n\n` +
  `Bot tidak bisa mengganti nameserver registrar. Setelah diganti, cek dengan:\n` +
  `/zonestatus ${accountAlias} ${zone.name}`;
