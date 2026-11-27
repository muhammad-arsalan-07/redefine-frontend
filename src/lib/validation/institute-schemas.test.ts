import { describe, expect, it } from 'vitest';
import { instituteChangePasswordSchema } from './schemas';

const validValues = {
  currentPassword: 'CurrentPass123',
  newPassword: 'NewPass1234',
  confirmPassword: 'NewPass1234',
};

describe('instituteChangePasswordSchema', () => {
  it('accepts the backend 8–128 character password rule', () => {
    expect(instituteChangePasswordSchema.safeParse(validValues).success).toBe(true);
  });

  it('rejects passwords shorter than 8 characters', () => {
    const result = instituteChangePasswordSchema.safeParse({
      ...validValues,
      newPassword: 'short',
      confirmPassword: 'short',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toMatch(/at least 8 characters/i);
    }
  });

  it('rejects a new password that matches the current one', () => {
    const result = instituteChangePasswordSchema.safeParse({
      ...validValues,
      newPassword: validValues.currentPassword,
      confirmPassword: validValues.currentPassword,
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.message)).toContain(
        'New password must differ from current password.',
      );
    }
  });

  it('rejects a mismatched confirmation', () => {
    const result = instituteChangePasswordSchema.safeParse({
      ...validValues,
      confirmPassword: 'Different123',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.message)).toContain('Passwords do not match.');
    }
  });
});
