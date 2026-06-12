import { cfRequest } from './client.js';
import { requireZoneByName } from './zones.js';
import { UserError } from '../utils/errors.js';
import {
  normalizeRecordName,
  validateBasicConflicts,
  validatePriority,
  validateRecordType
} from '../utils/validator.js';

export const listRecords = async (accountAlias, zoneId) =>
  cfRequest(accountAlias, `/zones/${zoneId}/dns_records?per_page=100`);

export const findRecordByTypeName = async (accountAlias, zoneId, type, name) => {
  const records = await listRecords(accountAlias, zoneId);
  return records.filter(
    (record) => record.type === type.toUpperCase() && record.name.toLowerCase() === name.toLowerCase()
  );
};

export const createRecord = async (accountAlias, zoneId, record) =>
  cfRequest(accountAlias, `/zones/${zoneId}/dns_records`, {
    method: 'POST',
    body: record
  });

export const updateRecord = async (accountAlias, zoneId, recordId, record) =>
  cfRequest(accountAlias, `/zones/${zoneId}/dns_records/${recordId}`, {
    method: 'PUT',
    body: record
  });

export const deleteRecord = async (accountAlias, zoneId, recordId) =>
  cfRequest(accountAlias, `/zones/${zoneId}/dns_records/${recordId}`, {
    method: 'DELETE'
  });

export const buildRecordPayload = ({ domain, type, name, content, priority }) => {
  const normalizedType = validateRecordType(type);
  const normalizedName = normalizeRecordName(name, domain);
  const payload = {
    type: normalizedType,
    name: normalizedName,
    content,
    ttl: 1
  };

  if (normalizedType === 'MX') {
    payload.priority = validatePriority(priority, 10);
  }
  if (['A', 'AAAA', 'CNAME'].includes(normalizedType)) {
    payload.proxied = false;
  }

  return payload;
};

export const addDnsRecord = async (accountAlias, domain, input) => {
  const zone = await requireZoneByName(accountAlias, domain);
  const payload = buildRecordPayload({ domain: zone.name, ...input });
  const records = await listRecords(accountAlias, zone.id);

  validateBasicConflicts(records, payload.type, payload.name);
  const duplicate = records.find(
    (record) => record.type === payload.type && record.name.toLowerCase() === payload.name.toLowerCase()
  );
  if (duplicate) {
    throw new UserError('Record dengan type + name yang sama sudah ada. Hapus dulu atau gunakan command update khusus.');
  }

  const created = await createRecord(accountAlias, zone.id, payload);
  return { zone, record: created };
};

export const deleteDnsRecordByTypeName = async (accountAlias, domain, type, name) => {
  const zone = await requireZoneByName(accountAlias, domain);
  const normalizedType = validateRecordType(type);
  const normalizedName = normalizeRecordName(name, zone.name);
  const matches = await findRecordByTypeName(accountAlias, zone.id, normalizedType, normalizedName);

  if (matches.length === 0) {
    throw new UserError(`Record ${normalizedType} ${normalizedName} tidak ditemukan.`);
  }
  if (matches.length > 1) {
    const list = matches.map((record) => `- ${record.id.slice(0, 8)}... ${record.content}`).join('\n');
    throw new UserError(`Ada beberapa record cocok. MVP tidak delete ambigu:\n${list}`);
  }

  await deleteRecord(accountAlias, zone.id, matches[0].id);
  return { zone, record: matches[0] };
};

export const upsertMX = async (accountAlias, domain, mxTarget, priority = 10) => {
  const zone = await requireZoneByName(accountAlias, domain);
  const name = normalizeRecordName('@', zone.name);
  const records = await listRecords(accountAlias, zone.id);
  const existing = records.find((record) => record.type === 'MX' && record.name.toLowerCase() === name.toLowerCase());
  const payload = {
    type: 'MX',
    name,
    content: mxTarget,
    priority: validatePriority(priority, 10),
    ttl: 1
  };

  if (existing) {
    const updated = await updateRecord(accountAlias, zone.id, existing.id, payload);
    return { zone, record: updated, action: 'Updated' };
  }

  const created = await createRecord(accountAlias, zone.id, payload);
  return { zone, record: created, action: 'Created' };
};
