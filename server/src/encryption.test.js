import test from 'node:test';
import assert from 'node:assert/strict';
import { createDecipheriv } from 'node:crypto';
import { encryptApplication } from './encryption.js';

process.env.ENCRYPTION_KEY = 'a'.repeat(64);

test('encrypts application data and can authenticate and decrypt it', () => {
  const application = { employeeFullName: 'SAMPLE EMPLOYEE', bankAccountNumber: '1234567890' };
  const encrypted = encryptApplication(application);
  const key = Buffer.from(process.env.ENCRYPTION_KEY, 'hex');
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(encrypted.iv, 'base64'));
  decipher.setAuthTag(Buffer.from(encrypted.authTag, 'base64'));
  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(encrypted.ciphertext, 'base64')),
    decipher.final(),
  ]).toString('utf8');

  assert.equal(plaintext, JSON.stringify(application));
  assert.equal(JSON.stringify(encrypted).includes('SAMPLE EMPLOYEE'), false);
});

test('uses a new initialization vector for each submission', () => {
  const first = encryptApplication({ personalFileNumber: 'PF-1' });
  const second = encryptApplication({ personalFileNumber: 'PF-1' });

  assert.notEqual(first.iv, second.iv);
  assert.notEqual(first.ciphertext, second.ciphertext);
});
