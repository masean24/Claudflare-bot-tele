import { UserError } from './errors.js';

export const tokenize = (input) => {
  const tokens = [];
  let current = '';
  let quote = null;
  let escaping = false;

  for (const char of input.trim()) {
    if (escaping) {
      current += char;
      escaping = false;
      continue;
    }
    if (char === '\\') {
      escaping = true;
      continue;
    }
    if ((char === '"' || char === "'") && !quote) {
      quote = char;
      continue;
    }
    if (char === quote) {
      quote = null;
      continue;
    }
    if (/\s/.test(char) && !quote) {
      if (current !== '') {
        tokens.push(current);
        current = '';
      }
      continue;
    }
    current += char;
  }

  if (quote) {
    throw new UserError('Quote belum ditutup. Pastikan TXT/content memakai tanda kutip lengkap.');
  }
  if (current !== '') tokens.push(current);
  return tokens;
};

export const commandArgs = (ctx) => {
  const text = ctx.message?.text || '';
  const withoutCommand = text.replace(/^\/[^\s]+(?:@\w+)?\s*/, '');
  return tokenize(withoutCommand);
};

export const usage = (example) => `Format salah.\nContoh:\n${example}`;
