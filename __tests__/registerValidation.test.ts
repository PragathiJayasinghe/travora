import {
  validateConfirmPassword,
  validateFullName,
  validateRegisterForm,
  validateRegisterPassword,
  validateRegisterUsername,
} from '@/features/auth/validation/registerValidation';

describe('registerValidation', () => {
  it('requires all four registration fields', () => {
    expect(
      validateRegisterForm({
        fullName: '  ',
        username: '',
        password: '',
        confirmPassword: '',
      }),
    ).toEqual({
      fullName: 'Please enter your full name.',
      username: 'Please choose a username.',
      password: 'Please create a password.',
      confirmPassword: 'Please re-enter your password.',
    });
  });

  it('validates full name length', () => {
    expect(validateFullName('A')).toMatch(/at least 2 characters/);
    expect(validateFullName('Alex Perera')).toBeUndefined();
  });

  it('validates username length and allowed characters', () => {
    expect(validateRegisterUsername('ab')).toMatch(/at least 3 characters/);
    expect(validateRegisterUsername('bad user')).toMatch(/can only contain/);
    expect(validateRegisterUsername('alex.perera_99')).toBeUndefined();
  });

  it('enforces minimum 8-character password and confirm-password match', () => {
    expect(validateRegisterPassword('short7!')).toMatch(/at least 8 characters/);
    expect(validateRegisterPassword('travel2026')).toBeUndefined();
    expect(validateConfirmPassword('travel2026', 'different')).toBe(
      'Passwords do not match.',
    );
    expect(validateConfirmPassword('travel2026', 'travel2026')).toBeUndefined();
  });
});
