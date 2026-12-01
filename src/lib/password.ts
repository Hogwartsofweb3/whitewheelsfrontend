/**
 * Password guidance shown while people type. The API only enforces length
 * (15–128, no composition rules, per NIST 800-63B). The other checks here are
 * advice that pushes people towards stronger passwords; they never block submit.
 */
export const PASSWORD_MIN_LENGTH = 15;
export const PASSWORD_MAX_LENGTH = 128;

export interface PasswordCheck {
  id: string;
  label: string;
  met: boolean;
  /** Required checks must pass before the form can be submitted. */
  required: boolean;
}

export type StrengthLevel = 0 | 1 | 2 | 3 | 4;

export interface PasswordAssessment {
  checks: PasswordCheck[];
  /** 0 = empty, 1 = weak, 2 = fair, 3 = good, 4 = strong. */
  level: StrengthLevel;
  label: string;
  meetsRequirements: boolean;
}

const COMMON_FRAGMENTS = [
  'password', 'passw0rd', 'qwerty', 'asdfgh', 'zxcvbn', 'letmein', 'welcome',
  'admin', 'iloveyou', 'monkey', 'dragon', 'football', 'whitewheels', 'abc123',
  '123456', '654321', '111111', '000000',
];

/** Runs of 4+ of the same character, or 4+ consecutive letters/digits (abcd, 1234, 4321). */
function hasObviousPattern(pw: string): boolean {
  const lower = pw.toLowerCase();
  if (/(.)\1{3,}/.test(lower)) return true;
  if (COMMON_FRAGMENTS.some((f) => lower.includes(f))) return true;
  let up = 1;
  let down = 1;
  for (let i = 1; i < lower.length; i++) {
    const diff = lower.charCodeAt(i) - lower.charCodeAt(i - 1);
    up = diff === 1 ? up + 1 : 1;
    down = diff === -1 ? down + 1 : 1;
    if (up >= 4 || down >= 4) return true;
  }
  return false;
}

/** Name parts and the email's local part, 3+ characters, lower-cased. */
function personalTokens(personal: (string | undefined)[]): string[] {
  return personal
    .flatMap((value) => {
      if (!value) return [];
      const v = value.toLowerCase().trim();
      return v.includes('@') ? [v.split('@')[0]] : v.split(/\s+/);
    })
    .flatMap((t) => t.split(/[^a-z0-9]+/))
    .filter((t) => t.length >= 3);
}

export function assessPassword(
  password: string,
  personal: (string | undefined)[] = [],
): PasswordAssessment {
  const pw = password ?? '';
  const lower = pw.toLowerCase();
  const hasLower = /[a-z]/.test(pw);
  const hasUpper = /[A-Z]/.test(pw);
  const hasDigit = /\d/.test(pw);
  const hasSymbol = /[^A-Za-z0-9]/.test(pw);
  const variety = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;
  const tokens = personalTokens(personal);
  const containsPersonal = tokens.some((t) => lower.includes(t));
  const pattern = hasObviousPattern(pw);
  const longEnough = pw.length >= PASSWORD_MIN_LENGTH;
  const notTooLong = pw.length <= PASSWORD_MAX_LENGTH;

  const checks: PasswordCheck[] = [
    {
      id: 'length',
      label: `At least ${PASSWORD_MIN_LENGTH} characters (${pw.length}/${PASSWORD_MIN_LENGTH})`,
      met: longEnough,
      required: true,
    },
    ...(notTooLong
      ? []
      : [{ id: 'max', label: `No more than ${PASSWORD_MAX_LENGTH} characters`, met: false, required: true }]),
    {
      id: 'mix',
      label: 'Mix of upper & lower case letters, numbers or symbols',
      met: variety >= 3,
      required: false,
    },
    {
      id: 'personal',
      label: "Doesn't contain your name or email",
      met: pw.length > 0 && !containsPersonal,
      required: false,
    },
    {
      id: 'pattern',
      label: 'No common words or patterns (password, 1234, aaaa, qwerty)',
      met: pw.length > 0 && !pattern,
      required: false,
    },
  ];

  const meetsRequirements = checks.filter((c) => c.required).every((c) => c.met);

  let level: StrengthLevel = 0;
  if (pw.length > 0) {
    if (!meetsRequirements) {
      level = 1;
    } else {
      // Length is the main driver; variety helps; personal info / patterns cap it.
      let score = 2;
      if (pw.length >= 20) score++;
      if (variety >= 3) score++;
      if (pw.length >= 24 && variety >= 2) score++;
      if (containsPersonal || pattern) score = Math.min(score, 2) - 1;
      level = Math.max(1, Math.min(4, score)) as StrengthLevel;
    }
  }

  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  return { checks, level, label: labels[level], meetsRequirements };
}
