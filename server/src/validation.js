import { z } from 'zod';

const requiredText = (max) => z.string().trim().min(1).max(max);
const optionalText = (max) => z.string().trim().max(max).default('');
const dateField = z
  .string()
  .refine((value) => {
    if (!value) return true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, 'Enter a valid date.');
const requiredDate = dateField.refine((value) => value.length > 0, 'Enter a date.');

const dependantSchema = z.object({
  fullName: optionalText(120),
  initialsName: optionalText(120),
  relationship: optionalText(80),
  dateOfBirth: dateField.default(''),
  nicNumber: optionalText(24),
});

export const applicationSchema = z.object({
  personalFileNumber: requiredText(50),
  employeeFullName: requiredText(120),
  employeeInitialsName: requiredText(120),
  gender: z.enum(['Male', 'Female']),
  civilStatus: z.enum(['Single', 'Married']),
  nicNumber: requiredText(24),
  dateOfBirth: requiredDate,
  email: z.string().trim().email().max(254),
  whatsappNumber: z.string().trim().min(7).max(30).regex(/^[+\d\s().-]+$/),
  bankAccountNumber: requiredText(40),
  bankName: requiredText(100),
  plan: z.enum(['01', '02', '03', '04', '05', '06', '07', '08']),
  dependants: z.array(dependantSchema).max(5).default([]),
  declaration: z.literal(true),
});
