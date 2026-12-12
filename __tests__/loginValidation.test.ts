import {
  validateIdentifier,
  validateLoginForm,
  validatePassword,
} from '@/features/auth/validation/loginValidation';

describe('loginValidation', () => {
  it('requires an identifier and password', () => {
    expect(validateLoginForm({ identifier: '  ', password: '' })).toEqual({
      identifier: 'Please enter your email or username.',
      password: 'Please enter your password.',
    });
  });

  it('accepts valid usernames and emails', () => {
    expect(validateIdentifier('emilys')).toBeUndefined();
    expect(validateIdentifier('emily.johnson@x.dummyjson.com')).toBeUndefined();
  });

  it('rejects malformed emails and usernames', () => {
    expect(validateIdentifier('emily@')).toBe('Please enter a valid email address.');
    expect(validateIdentifier('em')).toMatch(/at least 3 characters/);
    expect(validateIdentifier('emily s')).toMatch(/can only contain/);
  });

  it('only checks password presence (no strength policy at login)', () => {
    expect(validatePassword('abc')).toBeUndefined();
  });
});
