import { UserError } from './errors.js';

const supportedTypes = new Set(['A', 'AAAA', 'CNAME', 'TXT', 'MX']);

export const normalizeDomain = (domain) => domain.trim().replace(/\.$/, '').toLowerCase();

export const normalizeRecordName = (name, domain) => {
  const cleanDomain = normalizeDomain(domain);
  const clean = name.trim().replace(/\.$/, '').toLowerCase();
  if (clean === '@' || clean === cleanDomain) return cleanDomain;
  if (clean.endsWith(`.${cleanDomain}`)) return clean;
  return `${clean}.${cleanDomain}`;
};

export const validateRecordType = (type) => {
  const normalized = type.toUpperCase();
  if (!supportedTypes.has(normalized)) {
    throw new UserError('Type DNS tidak didukung. Gunakan: A, AAAA, CNAME, TXT, MX.');
  }
  return normalized;
};

export const validatePriority = (value, fallback = 10) => {
  const priority = value === undefined ? fallback : Number.parseInt(value, 10);
  if (!Number.isInteger(priority) || priority < 0 || priority > 65535) {
    throw new UserError('Priority harus angka antara 0 sampai 65535.');
  }
  return priority;
};

export const validateBasicConflicts = (existingRecords, type, name) => {
  const sameName = existingRecords.filter((record) => record.name.toLowerCase() === name.toLowerCase());
  if (type === 'CNAME' && sameName.some((record) => ['A', 'AAAA'].includes(record.type))) {
    throw new UserError('Konflik DNS: CNAME tidak boleh satu name dengan A/AAAA.');
  }
  if (['A', 'AAAA'].includes(type) && sameName.some((record) => record.type === 'CNAME')) {
    throw new UserError('Konflik DNS: A/AAAA tidak boleh satu name dengan CNAME.');
  }
  if (type === 'CNAME' && sameName.length > 0) {
    throw new UserError('Konflik DNS: CNAME tidak boleh satu name dengan record lain.');
  }
};
