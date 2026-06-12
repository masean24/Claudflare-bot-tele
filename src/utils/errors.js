export class UserError extends Error {
  constructor(message) {
    super(message);
    this.name = 'UserError';
  }
}

export class CloudflareError extends Error {
  constructor(message, { status, code } = {}) {
    super(message);
    this.name = 'CloudflareError';
    this.status = status;
    this.code = code;
  }
}

export const isUserSafeError = (error) =>
  error instanceof UserError || error instanceof CloudflareError;

export const cloudflareErrorMessage = (status, fallback = 'Cloudflare API error') => {
  if (status === 401 || status === 403) {
    return 'Token Cloudflare atau permission bermasalah. Cek API token dan izin akun.';
  }
  if (status === 404) {
    return 'Data tidak ditemukan di Cloudflare.';
  }
  if (status === 429) {
    return 'Cloudflare rate limit. Coba lagi beberapa saat lagi.';
  }
  return fallback;
};
