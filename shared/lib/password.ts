type PasswordRule = {
  label: string;
  test: (value: string) => boolean;
};

const PASSWORD_RULES: PasswordRule[] = [
  {
    label: 'between 8 and 64 characters',
    test: (v) => v.length >= 8 && v.length <= 64,
  },
  {
    label: 'an uppercase and a lowercase letter',
    test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v),
  },
  { label: 'a number', test: (v) => /[0-9]/.test(v) },
  { label: 'a symbol', test: (v) => /[^A-Za-z0-9\s]/.test(v) },
  { label: 'no spaces', test: (v) => !/\s/.test(v) },
];

function unmetRules(value: string): PasswordRule[] {
  return PASSWORD_RULES.filter((rule) => !rule.test(value));
}

export function passwordError(value: string): string | null {
  const [first] = unmetRules(value);
  return first ? `Password needs ${first.label}.` : null;
}

const STRENGTH = ['Weak', 'Fair', 'Good', 'Strong'] as const;

type PasswordState = {
  strength: string;
  complete: boolean;
};

export function passwordState(value: string): PasswordState {
  if (value.length === 0) return { strength: '', complete: false };

  const unmet = unmetRules(value);
  if (unmet.length === 0) return { strength: 'Strong', complete: true };

  const met = PASSWORD_RULES.length - unmet.length;
  const index = Math.min(
    STRENGTH.length - 2,
    Math.floor((met / PASSWORD_RULES.length) * STRENGTH.length),
  );

  return { strength: STRENGTH[index], complete: false };
}
