import test from 'node:test';
import assert from 'node:assert/strict';
import { applicationSchema } from './validation.js';

const validApplication = {
  personalFileNumber: 'PF-123',
  employeeFullName: 'SAMPLE EMPLOYEE',
  employeeInitialsName: 'S. EMPLOYEE',
  gender: 'Female',
  civilStatus: 'Married',
  nicNumber: '123456789V',
  dateOfBirth: '1990-05-23',
  email: 'employee@example.com',
  whatsappNumber: '+94771234567',
  bankAccountNumber: '1234567890',
  bankName: 'Example Bank',
  plan: '03',
  declaration: true,
};

test('accepts a complete application without dependants', () => {
  const result = applicationSchema.safeParse(validApplication);
  assert.equal(result.success, true);
  if (result.success) assert.deepEqual(result.data.dependants, []);
});

test('rejects an invalid date and more than five dependants', () => {
  const invalidDate = applicationSchema.safeParse({ ...validApplication, dateOfBirth: '2025-02-30' });
  assert.equal(invalidDate.success, false);

  const tooManyDependants = applicationSchema.safeParse({
    ...validApplication,
    dependants: Array.from({ length: 6 }, () => ({})),
  });
  assert.equal(tooManyDependants.success, false);
});

test('requires the declaration and validates dependant dates', () => {
  const missingDeclaration = applicationSchema.safeParse({ ...validApplication, declaration: false });
  assert.equal(missingDeclaration.success, false);

  const invalidDependantDate = applicationSchema.safeParse({
    ...validApplication,
    dependants: [{ dateOfBirth: '2025-02-30' }],
  });
  assert.equal(invalidDependantDate.success, false);
});
