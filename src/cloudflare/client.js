import { getAccount } from './accounts.js';
import { CloudflareError, cloudflareErrorMessage } from '../utils/errors.js';

const baseUrl = 'https://api.cloudflare.com/client/v4';

const sanitizeMessage = (message, token) => String(message || '').replaceAll(token, '[redacted]');

export const cfRequest = async (accountAlias, path, { method = 'GET', body } = {}) => {
  const account = getAccount(accountAlias);
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${account.token}`,
      'Content-Type': 'application/json'
    },
    body: body ? JSON.stringify(body) : undefined
  });

  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = {};
  }

  if (!response.ok || payload.success === false) {
    const apiMessage = payload.errors?.[0]?.message || response.statusText;
    throw new CloudflareError(
      sanitizeMessage(cloudflareErrorMessage(response.status, apiMessage), account.token),
      { status: response.status, code: payload.errors?.[0]?.code }
    );
  }

  return payload.result;
};
