import { createHash } from 'node:crypto';

const now = new Date();
export default {
  year: now.getFullYear(),
  iso: now.toISOString(),
  hash: createHash('sha1').update(String(now.getTime())).digest('hex').slice(0, 8),
};
