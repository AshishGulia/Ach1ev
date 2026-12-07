import type { OwnerFriendEntry, UserSubscriptionRecord } from '../types';

export type AchievPlanId = 'free' | 'scholar-pro' | 'master-ultimate';

export const OWNER_EMAIL = 'ashishjames23@gmail.com';
const INTERNAL_OWNER_EMAILS = new Set<string>([
  'ashishjames23@gmail.com',
  'moni27.chauhan@gmail.com',
]);
export const SUBSCRIPTION_STORAGE_KEY = 'achiev_user_subscription_v1';
export const ACTIVE_USER_EMAIL_KEY = 'achiev_active_user_email';
export const OWNER_FRIENDS_STORAGE_KEY = 'achiev_owner_friends_v1';
export const FRIEND_GRANTED_STORAGE_KEY = 'achiev_friend_subscription_grant_v1';
export const OWNER_FRIENDS_UPDATED_EVENT = 'achiev_owner_friends_updated';

const FRIEND_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

export interface PlanLimits {
  planId: AchievPlanId;
  maxNotes: number;
  maxDocuments: number;
  maxAlmirahs: number;
  maxPeaceSounds: number; // 1 for free (sound index 0 = 'rain'), Infinity for ₹100/₹300
  maxLeisureFavourites: number; // 5 for free & ₹100, Infinity for ₹300
  canAccessClub: boolean;
  canUseGemini: boolean;
  canRecordVoiceNotes: boolean;
}

export const OWNER_UNLIMITED_LIMITS: PlanLimits = {
  planId: 'master-ultimate',
  maxNotes: Infinity,
  maxDocuments: Infinity,
  maxAlmirahs: Infinity,
  maxPeaceSounds: Infinity,
  maxLeisureFavourites: Infinity,
  canAccessClub: true,
  canUseGemini: true,
  canRecordVoiceNotes: true,
};

export const PLAN_LIMITS_MAP: Record<AchievPlanId, PlanLimits> = {
  free: {
    planId: 'free',
    maxNotes: 10,
    maxDocuments: Infinity,
    maxAlmirahs: 1,
    maxPeaceSounds: 1,
    maxLeisureFavourites: 5,
    canAccessClub: false,
    canUseGemini: false,
    canRecordVoiceNotes: false,
  },
  'scholar-pro': {
    planId: 'scholar-pro',
    maxNotes: Infinity,
    maxDocuments: Infinity,
    maxAlmirahs: 3,
    maxPeaceSounds: Infinity,
    maxLeisureFavourites: 5,
    canAccessClub: true,
    canUseGemini: false,
    canRecordVoiceNotes: false,
  },
  'master-ultimate': {
    planId: 'master-ultimate',
    maxNotes: Infinity,
    maxDocuments: Infinity,
    maxAlmirahs: 5,
    maxPeaceSounds: Infinity,
    maxLeisureFavourites: Infinity,
    canAccessClub: true,
    canUseGemini: true,
    canRecordVoiceNotes: true,
  },
};

export function normalizeEmail(email?: string | null): string {
  return String(email || '').trim().toLowerCase();
}

export function isValidFriendEmail(email?: string | null): boolean {
  return FRIEND_EMAIL_PATTERN.test(normalizeEmail(email));
}

export function isOwnerEmail(email?: string | null): boolean {
  return INTERNAL_OWNER_EMAILS.has(normalizeEmail(email));
}

export function syncActiveUserEmail(email?: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    const clean = normalizeEmail(email);
    if (clean) {
      localStorage.setItem(ACTIVE_USER_EMAIL_KEY, clean);
    } else {
      localStorage.removeItem(ACTIVE_USER_EMAIL_KEY);
    }
  } catch {}
}

export function readActiveUserEmail(): string {
  if (typeof window === 'undefined') return '';
  try {
    const direct = normalizeEmail(localStorage.getItem(ACTIVE_USER_EMAIL_KEY));
    if (direct) return direct;

    const rawProfile = localStorage.getItem('medden_user_profile');
    if (rawProfile) {
      const parsed = JSON.parse(rawProfile);
      if (parsed?.email) return normalizeEmail(parsed.email);
    }

    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith('sb-') && k.endsWith('-auth-token')) {
        const raw = localStorage.getItem(k);
        if (raw) {
          const parsed = JSON.parse(raw);
          const mail =
            parsed?.user?.email ||
            parsed?.currentSession?.user?.email ||
            parsed?.session?.user?.email;
          if (mail) return normalizeEmail(mail);
        }
      }
    }
  } catch {}
  return '';
}

export function sanitizeOwnerFriends(rawList: unknown): OwnerFriendEntry[] {
  if (!Array.isArray(rawList)) return [];
  const seen = new Set<string>();
  const today = new Date().toISOString().split('T')[0];
  const result: OwnerFriendEntry[] = [];
  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Partial<OwnerFriendEntry>;
    const email = normalizeEmail(rec.email).slice(0, 160);
    if (!email || !FRIEND_EMAIL_PATTERN.test(email) || seen.has(email)) continue;
    seen.add(email);
    const rawDate = String(rec.date || '').trim();
    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : today;
    const rawName = String(rec.name || '').trim().slice(0, 120);
    const rawId = String(rec.id || '').trim() || `fr_${Date.now().toString(36)}_${result.length}`;
    result.push({
      id: rawId,
      name: rawName || email.split('@')[0],
      date: validDate,
      email,
      updatedAt: rec.updatedAt || new Date().toISOString(),
    });
  }
  return result;
}

export function readOwnerFriends(): OwnerFriendEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(OWNER_FRIENDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return sanitizeOwnerFriends(Array.isArray(parsed) ? parsed : parsed?.friends);
  } catch {
    return [];
  }
}

export function saveOwnerFriendsLocal(
  friends: OwnerFriendEntry[],
  options?: { dispatchEvent?: boolean }
): OwnerFriendEntry[] {
  const sanitized = sanitizeOwnerFriends(friends);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(OWNER_FRIENDS_STORAGE_KEY, JSON.stringify(sanitized));
    } catch {}
    if (options?.dispatchEvent !== false) {
      window.dispatchEvent(
        new CustomEvent(OWNER_FRIENDS_UPDATED_EVENT, { detail: { friends: sanitized } })
      );
      window.dispatchEvent(
        new CustomEvent('achiev_tier_updated', {
          detail: { tierId: getActivePlanId() },
        })
      );
    }
  }
  return sanitized;
}

export function isFriendAccessEmail(explicitEmail?: string | null): OwnerFriendEntry | null {
  const targetEmail = normalizeEmail(explicitEmail) || readActiveUserEmail();
  if (!targetEmail || isOwnerEmail(targetEmail)) return null;

  const localFriends = readOwnerFriends();
  const localMatch = localFriends.find((f) => normalizeEmail(f.email) === targetEmail);
  if (localMatch) return localMatch;

  if (typeof window !== 'undefined') {
    try {
      const rawGrant = localStorage.getItem(FRIEND_GRANTED_STORAGE_KEY);
      if (rawGrant) {
        const parsed = JSON.parse(rawGrant) as { email?: string; entry?: OwnerFriendEntry };
        if (normalizeEmail(parsed?.email) === targetEmail && parsed?.entry?.email) {
          return parsed.entry;
        }
      }
    } catch {}
  }

  return null;
}

export function getFriendSubscriptionRecord(
  email?: string | null,
  friendEntry?: OwnerFriendEntry | null
): UserSubscriptionRecord {
  const activeEmail = normalizeEmail(email) || normalizeEmail(friendEntry?.email) || readActiveUserEmail() || undefined;
  const activatedIso =
    friendEntry?.date && /^\d{4}-\d{2}-\d{2}$/.test(friendEntry.date)
      ? `${friendEntry.date}T00:00:00.000Z`
      : new Date().toISOString();
  return {
    planId: 'master-ultimate',
    planName: 'Ultimate (Full Access)',
    badge: 'FRIEND PASS',
    billingCycle: 'annual',
    durationDays: null,
    status: 'active',
    amountInr: 0,
    activatedAt: activatedIso,
    expiresAt: null,
    paymentMethod: 'Owner Friends Access',
    transactionId: `FRIEND-${(friendEntry?.id || 'PASS').toUpperCase()}`,
    attachedEmail: activeEmail,
    attachedName: friendEntry?.name || undefined,
  };
}

export async function refreshFriendAccessStatus(
  explicitEmail?: string | null
): Promise<OwnerFriendEntry | null> {
  if (typeof window === 'undefined') return null;
  const targetEmail = normalizeEmail(explicitEmail) || readActiveUserEmail();
  if (!targetEmail || isOwnerEmail(targetEmail) || !FRIEND_EMAIL_PATTERN.test(targetEmail)) {
    return null;
  }

  try {
    const resp = await fetch('/api/subscription/friend-status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: targetEmail }),
    });
    if (!resp.ok) return isFriendAccessEmail(targetEmail);
    const data = (await resp.json()) as { isFriend?: boolean; entry?: OwnerFriendEntry | null };
    if (data?.isFriend && data?.entry) {
      localStorage.setItem(
        FRIEND_GRANTED_STORAGE_KEY,
        JSON.stringify({ email: targetEmail, entry: data.entry })
      );
      window.dispatchEvent(
        new CustomEvent('achiev_tier_updated', {
          detail: {
            tierId: 'master-ultimate',
            subscription: getFriendSubscriptionRecord(targetEmail, data.entry),
          },
        })
      );
      return data.entry;
    }

    // Clear stale server grant if email is no longer on the friends list
    const prevGrantRaw = localStorage.getItem(FRIEND_GRANTED_STORAGE_KEY);
    if (prevGrantRaw) {
      localStorage.removeItem(FRIEND_GRANTED_STORAGE_KEY);
      if (!readOwnerFriends().some((f) => normalizeEmail(f.email) === targetEmail)) {
        window.dispatchEvent(
          new CustomEvent('achiev_tier_updated', { detail: { tierId: getActivePlanId(targetEmail) } })
        );
      }
    }
  } catch {
    // Offline fallback uses cached status cleanly
  }
  return isFriendAccessEmail(targetEmail);
}

export async function fetchOwnerFriendsFromServer(
  accessToken?: string | null
): Promise<{ friends: OwnerFriendEntry[] | null; synced: boolean }> {
  if (
    !accessToken ||
    accessToken.startsWith('google_fallback_token_') ||
    accessToken.startsWith('local_fallback_token_')
  ) {
    return { friends: null, synced: false };
  }
  try {
    const resp = await fetch('/api/owner/friends', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!resp.ok) return { friends: null, synced: false };
    const data = (await resp.json()) as { friends?: OwnerFriendEntry[] };
    const remote = sanitizeOwnerFriends(data?.friends || []);
    const local = readOwnerFriends();
    // Preserve local entries if server store is empty on first sync, or merge cleanly
    if (remote.length === 0 && local.length > 0) {
      return { friends: local, synced: true };
    }
    saveOwnerFriendsLocal(remote);
    return { friends: remote, synced: true };
  } catch {
    return { friends: null, synced: false };
  }
}

export async function syncOwnerFriendsToServer(
  friends: OwnerFriendEntry[],
  accessToken?: string | null
): Promise<{ friends: OwnerFriendEntry[]; synced: boolean; error?: string }> {
  const savedLocal = saveOwnerFriendsLocal(friends);
  if (
    !accessToken ||
    accessToken.startsWith('google_fallback_token_') ||
    accessToken.startsWith('local_fallback_token_')
  ) {
    return { friends: savedLocal, synced: false };
  }
  try {
    const resp = await fetch('/api/owner/friends', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ friends: savedLocal }),
    });
    if (!resp.ok) {
      const errJson = (await resp.json().catch(() => ({}))) as { error?: string };
      return { friends: savedLocal, synced: false, error: errJson.error || 'Server sync failed.' };
    }
    const data = (await resp.json()) as { friends?: OwnerFriendEntry[] };
    const finalFriends = saveOwnerFriendsLocal(data?.friends || savedLocal);
    return { friends: finalFriends, synced: true };
  } catch {
    return { friends: savedLocal, synced: false };
  }
}

export function isCurrentUserOwner(explicitEmail?: string | null): boolean {
  if (explicitEmail && isOwnerEmail(explicitEmail)) return true;
  return isOwnerEmail(readActiveUserEmail());
}

export function getOwnerSubscriptionRecord(email?: string | null): UserSubscriptionRecord {
  const activeEmail = normalizeEmail(email) || readActiveUserEmail() || undefined;
  return {
    planId: 'master-ultimate',
    planName: 'Owner Unrestricted Access',
    badge: 'OWNER',
    billingCycle: 'owner',
    durationDays: null,
    status: 'owner',
    amountInr: 0,
    activatedAt: new Date().toISOString(),
    expiresAt: null,
    paymentMethod: 'Owner Account',
    transactionId: 'OWNER-UNRESTRICTED',
    attachedEmail: activeEmail,
  };
}

export function getStoredSubscription(explicitEmail?: string | null): UserSubscriptionRecord | null {
  if (typeof window === 'undefined') return null;
  if (isCurrentUserOwner(explicitEmail)) {
    return getOwnerSubscriptionRecord(explicitEmail);
  }
  const friendMatch = isFriendAccessEmail(explicitEmail);
  if (friendMatch) {
    return getFriendSubscriptionRecord(explicitEmail, friendMatch);
  }
  try {
    let record: UserSubscriptionRecord | null = null;
    const raw = localStorage.getItem(SUBSCRIPTION_STORAGE_KEY);
    if (raw) {
      record = JSON.parse(raw) as UserSubscriptionRecord;
    } else {
      const rawProfile = localStorage.getItem('medden_user_profile');
      if (rawProfile) {
        const parsedProfile = JSON.parse(rawProfile);
        if (parsedProfile?.subscription?.planId) {
          record = parsedProfile.subscription as UserSubscriptionRecord;
        }
      }
    }
    if (!record || !record.planId) return null;
    if (record.transactionId?.startsWith('FRIEND-')) {
      return null;
    }
    if (record.expiresAt && record.planId !== 'free') {
      const expMs = new Date(record.expiresAt).getTime();
      if (Number.isFinite(expMs) && expMs < Date.now()) {
        record = { ...record, status: 'expired' };
      }
    }
    const normalizedPlanName =
      record.planId === 'free'
        ? 'Basic'
        : record.planId === 'scholar-pro'
        ? 'Pro'
        : record.planId === 'master-ultimate'
        ? 'Ultimate'
        : record.planName;
    return { ...record, planName: normalizedPlanName };
  } catch {
    return null;
  }
}

export function buildSubscriptionRecord(params: {
  planId: AchievPlanId | string;
  planName: string;
  badge?: string;
  billingCycle: 'monthly' | 'annual' | 'free';
  amountInr: number;
  paymentMethod: string;
  transactionId: string;
  attachedEmail?: string;
  attachedName?: string;
  activatedAt?: string;
  expiresAt?: string | null;
}): UserSubscriptionRecord {
  const activatedIso = params.activatedAt || new Date().toISOString();
  const isFree = params.planId === 'free' || params.billingCycle === 'free' || params.amountInr <= 0;
  const durationDays = isFree ? null : params.billingCycle === 'annual' ? 365 : 30;
  let expiresAt: string | null = params.expiresAt !== undefined ? params.expiresAt : null;
  if (!isFree && expiresAt === null && durationDays) {
    const baseMs = new Date(activatedIso).getTime() || Date.now();
    expiresAt = new Date(baseMs + durationDays * 86_400_000).toISOString();
  }

  return {
    planId: params.planId,
    planName: params.planName,
    badge: params.badge,
    billingCycle: isFree ? 'free' : params.billingCycle,
    durationDays,
    status: 'active',
    amountInr: isFree ? 0 : params.amountInr,
    activatedAt: activatedIso,
    expiresAt,
    paymentMethod: params.paymentMethod,
    transactionId: params.transactionId,
    attachedEmail: params.attachedEmail,
    attachedName: params.attachedName,
  };
}

export function saveUserSubscription(
  record: UserSubscriptionRecord,
  options?: { dispatchEvent?: boolean }
): void {
  if (typeof window === 'undefined') return;
  const effectivePlanId = record.status === 'expired' ? 'free' : record.planId;
  try {
    localStorage.setItem(SUBSCRIPTION_STORAGE_KEY, JSON.stringify(record));
    localStorage.setItem('medden_user_tier', effectivePlanId);
    const rawProfile = localStorage.getItem('medden_user_profile');
    if (rawProfile) {
      const parsed = JSON.parse(rawProfile);
      localStorage.setItem(
        'medden_user_profile',
        JSON.stringify({ ...parsed, subscription: record })
      );
    }
  } catch {}
  if (options?.dispatchEvent !== false) {
    window.dispatchEvent(
      new CustomEvent('achiev_tier_updated', {
        detail: { tierId: effectivePlanId, subscription: record },
      })
    );
  }
}

export function getActivePlanId(explicitEmail?: string | null): AchievPlanId {
  if (isCurrentUserOwner(explicitEmail)) return 'master-ultimate';
  if (isFriendAccessEmail(explicitEmail)) return 'master-ultimate';
  if (typeof window === 'undefined') return 'free';

  const sub = getStoredSubscription(explicitEmail);
  if (sub) {
    if (sub.status === 'expired') return 'free';
    if (sub.planId === 'scholar-pro' || sub.planId === 'master-ultimate') return sub.planId;
    if (sub.planId === 'free') return 'free';
  }

  const stored = (localStorage.getItem('medden_user_tier') || 'free').trim();
  if (stored === 'scholar-pro' || stored === 'master-ultimate') return stored;
  return 'free';
}

export function getPlanLimits(planId?: AchievPlanId, explicitEmail?: string | null): PlanLimits {
  if (!planId && isCurrentUserOwner(explicitEmail)) {
    return OWNER_UNLIMITED_LIMITS;
  }
  const active = planId || getActivePlanId(explicitEmail);
  return PLAN_LIMITS_MAP[active] || PLAN_LIMITS_MAP.free;
}

export interface UpgradeBannerDetail {
  title: string;
  message: string;
  requiredPlanId: AchievPlanId;
  featureKey?: string;
}

export function openSubscriptionUpgradeModal(detail: UpgradeBannerDetail): void {
  if (typeof window === 'undefined') return;
  if (isCurrentUserOwner() || isFriendAccessEmail()) return;
  try {
    sessionStorage.setItem('achiev_upgrade_banner_v1', JSON.stringify(detail));
  } catch {}
  window.dispatchEvent(new CustomEvent('achiev_open_subscription', { detail }));
}

export function getRequiredPlanLabel(planId: AchievPlanId): string {
  if (planId === 'master-ultimate') return '₹300/mo Ultimate Plan';
  if (planId === 'scholar-pro') return '₹100/mo Pro Plan';
  return 'Basic Plan';
}

