import { appendFile, mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const auditPath = fileURLToPath(new URL('../../data/audit.log', import.meta.url));

export const ensureAuditLog = async () => {
  await mkdir(dirname(auditPath), { recursive: true });
  try {
    await appendFile(auditPath, '');
  } catch {
    await writeFile(auditPath, '');
  }
};

export const auditLog = async ({
  telegramUserId,
  accountAlias,
  domain,
  action,
  success,
  message
}) => {
  await ensureAuditLog();
  const entry = {
    timestamp: new Date().toISOString(),
    telegramUserId: telegramUserId?.toString(),
    accountAlias,
    domain,
    action,
    success: Boolean(success),
    message
  };
  await appendFile(auditPath, `${JSON.stringify(entry)}\n`);
};
