// Cool deterministic username generator & display-name resolver tied to each user's name

const GENERIC_NAMES = new Set([
  'user',
  'student',
  'guest',
  'scholar',
  'active profile',
  'achiev scholar',
]);

const TITLE_STOPWORDS = new Set([
  'dr',
  'mr',
  'mrs',
  'ms',
  'miss',
  'prof',
  'professor',
  'sir',
  'madam',
  'md',
  'mbbs',
  'msd',
  'do',
  'phd',
  'bds',
  'bams',
  'bhms',
  'rn',
]);

const COOL_TAGS = ['nova', 'apex', 'pulse', 'aura', 'zen', 'prime', 'arc', 'rx'] as const;

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function extractNameTokens(name?: string | null, email?: string | null): string[] {
  const rawName = String(name || '').trim();
  const normalizedLower = rawName.toLowerCase();

  if (rawName && !GENERIC_NAMES.has(normalizedLower)) {
    const rawTokens = normalizedLower
      .replace(/[^a-z0-9\s._-]/g, ' ')
      .split(/[\s._-]+/)
      .map((t) => t.replace(/[^a-z0-9]/g, ''))
      .filter(Boolean);

    const nonTitleTokens = rawTokens.filter((t) => !TITLE_STOPWORDS.has(t));
    const usable = nonTitleTokens.length > 0 ? nonTitleTokens : rawTokens;
    if (usable.length > 0) {
      return usable;
    }
  }

  const cleanEmail = String(email || '').trim().toLowerCase();
  if (cleanEmail.includes('@')) {
    const local = cleanEmail.split('@')[0] || '';
    const emailTokens = local
      .replace(/\d+$/g, '') // trim trailing numeric clutter like 23 if prefix has letters
      .split(/[._-]+/)
      .map((t) => t.replace(/[^a-z0-9]/g, ''))
      .filter(Boolean);
    if (emailTokens.length > 0) {
      return emailTokens;
    }
    const fallbackLocal = local.replace(/[^a-z0-9]/g, '');
    if (fallbackLocal) return [fallbackLocal];
  }

  return [];
}

export function isDefaultOrEmptyUsername(username?: string | null): boolean {
  const clean = String(username || '').trim().toLowerCase();
  return !clean || clean === 'scholar' || clean === 'your_username' || clean === 'user';
}

export function generateCoolUsername(
  name?: string | null,
  email?: string | null,
  variantOffset = 0
): string {
  const tokens = extractNameTokens(name, email);
  if (tokens.length === 0) {
    const tag = COOL_TAGS[Math.abs(variantOffset) % COOL_TAGS.length];
    return `achiev.${tag}`;
  }

  const baseSeed = hashString(`${tokens.join('.')}:${email || ''}`) + Math.max(0, variantOffset);
  const tag = COOL_TAGS[baseSeed % COOL_TAGS.length];

  if (tokens.length >= 2) {
    const first = tokens[0].slice(0, 10);
    const last = tokens[tokens.length - 1].slice(0, 10);
    if (first && last && first !== last) {
      const compactLast = first.length + last.length <= 13 ? last : last.slice(0, 4);
      return `${first}.${compactLast}.${tag}`.toLowerCase().replace(/[^a-z0-9_.]/g, '');
    }
  }

  const single = tokens[0].slice(0, 13);
  return `${single}.${tag}`.toLowerCase().replace(/[^a-z0-9_.]/g, '');
}

export function resolveInitialDisplayName(params: {
  profileName?: string | null;
  googleName?: string | null;
  supaMeta?: Record<string, any> | null;
  phoneDisplayName?: string | null;
  email?: string | null;
}): string {
  const existing = String(params.profileName || '').trim();
  if (existing && !GENERIC_NAMES.has(existing.toLowerCase())) {
    return existing;
  }

  const candidates = [
    params.googleName,
    params.supaMeta?.full_name,
    params.supaMeta?.name,
    params.supaMeta?.user_name,
    params.phoneDisplayName && !/^\+?\d[\d\s-]+$/.test(params.phoneDisplayName.trim())
      ? params.phoneDisplayName
      : undefined,
  ];

  for (const c of candidates) {
    const trimmed = String(c || '').trim();
    if (trimmed && !GENERIC_NAMES.has(trimmed.toLowerCase())) {
      return trimmed;
    }
  }

  const emailStr = String(params.email || '').trim();
  if (emailStr.includes('@')) {
    const local = emailStr.split('@')[0].replace(/\d+$/g, '') || emailStr.split('@')[0];
    const parts = local
      .split(/[._-]+/)
      .map((p) => p.replace(/[^a-zA-Z0-9]/g, ''))
      .filter(Boolean);
    if (parts.length > 0) {
      return parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
    }
  }

  return existing || 'User';
}
