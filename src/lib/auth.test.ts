import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from './auth';

describe('auth password hashing', () => {
  it('hashes and verifies matching password', () => {
    const hash = hashPassword('SecretPass2026');
    expect(hash).toContain(':');
    expect(verifyPassword('SecretPass2026', hash)).toBe(true);
  });

  it('rejects wrong password or malformed hash', () => {
    const hash = hashPassword('SecretPass2026');
    expect(verifyPassword('WrongPass', hash)).toBe(false);
    expect(verifyPassword('SecretPass2026', 'invalid-hash')).toBe(false);
  });
});
