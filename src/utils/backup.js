import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const backupsDir = fileURLToPath(new URL('../../data/backups', import.meta.url));

export const ensureDataDirs = async () => {
  await mkdir(backupsDir, { recursive: true });
};

const safeFilePart = (value) => value.replace(/[^a-z0-9.-]/gi, '_');

export const writeRecordsBackup = async ({ accountAlias, domain, records, reason }) => {
  await ensureDataDirs();
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const fileName = `${safeFilePart(domain)}-${timestamp}.json`;
  const filePath = join(backupsDir, fileName);
  const payload = {
    timestamp: new Date().toISOString(),
    accountAlias,
    domain,
    reason,
    records
  };
  await writeFile(filePath, JSON.stringify(payload, null, 2));
  return filePath;
};
