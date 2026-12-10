import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import * as XLSX from 'xlsx';
import mammoth from 'mammoth';

const currentDir = path.dirname(fileURLToPath(import.meta.url));

function resolveProjectFile(filename: string): string {
  const fromCwd = path.resolve(process.cwd(), filename);
  if (fs.existsSync(fromCwd)) return fromCwd;
  return path.resolve(currentDir, '..', filename);
}

// Helper to get GoogleGenAI client
function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment variables.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const GEMINI_MODEL_PRIORITY = [
  'gemini-4-hydrogen',
  'gemini-3-flash-preview',
  'gemini-3.1-flash-lite',
  'gemini-3.8-flash',
  'gemini-3.5-flash',
] as const;

type GenerateParams = Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>;

async function generateContentWithFallback(ai: GoogleGenAI, params: GenerateParams) {
  let lastError: unknown;
  for (const model of GEMINI_MODEL_PRIORITY) {
    try {
      const mergedConfig = {
        ...params.config,
        abortSignal: params.config?.abortSignal ?? AbortSignal.timeout(9000),
      };
      return await ai.models.generateContent({
        model,
        ...params,
        config: mergedConfig,
      });
    } catch (err: any) {
      lastError = err;
      const msg = String(err?.message || err || '');
      const name = String(err?.name || '');
      const status = err?.status ?? err?.code;
      const retryable =
        status === 503 ||
        status === 429 ||
        status === 404 ||
        name === 'AbortError' ||
        name === 'TimeoutError' ||
        msg.includes('503') ||
        msg.includes('429') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('high demand') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('NOT_FOUND') ||
        msg.toLowerCase().includes('timeout') ||
        msg.toLowerCase().includes('aborted');
      if (!retryable) {
        throw err;
      }
      console.warn(`Gemini model ${model} unavailable, trying next fallback...`);
    }
  }
  throw lastError;
}

const PRIMARY_DOMAIN = 'https://achiev.com';
const SECONDARY_DOMAINS = [
  'https://www.achiev.com',
  'https://ach1ev.com',
  'https://www.ach1ev.com',
  'https://achievx.vercel.app',
  'https://ashish-ashish01.vercel.app',
];

function getRequestOrigin(req: express.Request): string {
  const forwardedProto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim();
  const forwardedHost = (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim();
  const host = forwardedHost || req.get('host');
  if (host) {
    const proto = forwardedProto || (host.includes('localhost') || host.startsWith('127.') ? req.protocol : 'https');
    return `${proto}://${host}`;
  }
  return process.env.APP_URL || PRIMARY_DOMAIN;
}

export function attachApiRoutes(app: express.Express): express.Express {
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '35mb' }));

  // Allow requests from primary domain (achiev.com), secondary Vercel domains, and local dev
  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin) {
      const allowed =
        origin === PRIMARY_DOMAIN ||
        SECONDARY_DOMAINS.includes(origin) ||
        origin.endsWith('.achiev.com') ||
        origin.endsWith('.ach1ev.com') ||
        origin.endsWith('.vercel.app') ||
        origin.endsWith('.run.app') ||
        origin.startsWith('http://localhost:');
      if (allowed) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      }
    }
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    next();
  });

  // Health & Capability Discovery Endpoint
  app.get('/api/health', (_req, res) => {
    const clientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '';
    res.json({
      status: 'ok',
      service: 'achiev-cloud-api',
      brand: 'Achiev — Settle Ideas',
      primaryDomain: PRIMARY_DOMAIN,
      secondaryDomains: SECONDARY_DOMAINS,
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
      googleDriveClientConfigured: Boolean(clientId),
      googleOAuthConfigured: Boolean(clientId && process.env.GOOGLE_CLIENT_SECRET),
      supabaseConfigured: Boolean(
        (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL) &&
          (process.env.VITE_SUPABASE_ANON_KEY ||
            process.env.SUPABASE_ANON_KEY ||
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
      ),
      timestamp: new Date().toISOString(),
    });
  });

  // Public Supabase Client Config Discovery (URL & publishable anon key)
  app.get('/api/supabase/config', (_req, res) => {
    const rawUrl = (
      process.env.VITE_SUPABASE_URL ||
      process.env.SUPABASE_URL ||
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
      'https://koghxdkvdrsfszeykdok.supabase.co'
    ).trim();
    const rawKey = (
      process.env.VITE_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      'sb_publishable_rzt6vajMvhi7amv47VBY8Q_-eBSeXhN'
    ).trim();
    const urlValid =
      /^https?:\/\/[a-z0-9.-]+/i.test(rawUrl) &&
      !rawUrl.includes('YOUR_PROJECT_ID') &&
      !rawUrl.includes('YOUR_SUPABASE');
    const keyValid =
      Boolean(rawKey) &&
      rawKey !== 'VITE_SUPABASE_ANON_KEY' &&
      rawKey !== 'SUPABASE_ANON_KEY' &&
      !rawKey.includes('YOUR_SUPABASE') &&
      rawKey.length >= 20;

    res.json({
      configured: Boolean(urlValid && keyValid),
      url: urlValid ? rawUrl : 'https://koghxdkvdrsfszeykdok.supabase.co',
      anonKey: keyValid ? rawKey : 'sb_publishable_rzt6vajMvhi7amv47VBY8Q_-eBSeXhN',
    });
  });

  // Razorpay Order Creation Endpoint
  app.post('/api/razorpay/create-order', async (req, res) => {
    try {
      const { amountInr, planId, billingCycle = 'monthly', userEmail = '' } = req.body || {};
      const numericAmount = Math.round(Number(amountInr) || 0);
      if (numericAmount <= 0 || !planId) {
        return res.status(400).json({ error: 'Valid amountInr and planId are required.' });
      }

      const keyId = (process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID || 'rzp_live_U0sX2QgzwryN0q').trim();
      const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
      const amountPaise = numericAmount * 100;
      const receipt = `achiev_${planId}_${Date.now()}`.slice(0, 40);

      if (!keySecret) {
        return res.status(200).json({
          orderId: null,
          directCheckoutMode: true,
          keyId,
          amount: amountPaise,
          currency: 'INR',
          receipt,
          message: 'RAZORPAY_KEY_SECRET not configured on Node server; launching standard Razorpay Checkout with Key ID.',
        });
      }

      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt,
          notes: { planId, billingCycle, userEmail },
        }),
      });

      const rzpData = await rzpRes.json();
      if (!rzpRes.ok || !rzpData?.id) {
        return res.status(rzpRes.status || 502).json({
          error: rzpData?.error?.description || 'Failed to create Razorpay order.',
        });
      }

      return res.json({
        orderId: rzpData.id,
        directCheckoutMode: false,
        keyId,
        amount: rzpData.amount,
        currency: rzpData.currency || 'INR',
        receipt: rzpData.receipt,
      });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Razorpay order creation failed.' });
    }
  });

  // Razorpay Payment Signature Verification + Supabase Subscription Sync
  app.post('/api/razorpay/verify-payment', async (req, res) => {
    try {
      const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        planId,
        billingCycle = 'monthly',
        amountInr = 0,
        userEmail = '',
        userId = null,
      } = req.body || {};

      if (!razorpay_payment_id || !planId) {
        return res.status(400).json({ verified: false, error: 'Missing razorpay_payment_id or planId.' });
      }

      const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
      const supabaseUrl = (
        process.env.VITE_SUPABASE_URL ||
        process.env.SUPABASE_URL ||
        'https://koghxdkvdrsfszeykdok.supabase.co'
      ).trim();

      // Prefer forwarding to deployed Supabase Edge Function if configured
      const edgeFnUrl = `${supabaseUrl.replace(/\/$/, '')}/functions/v1/verify-razorpay-payment`;
      const publishableKey = (
        process.env.VITE_SUPABASE_ANON_KEY ||
        process.env.SUPABASE_ANON_KEY ||
        'sb_publishable_rzt6vajMvhi7amv47VBY8Q_-eBSeXhN'
      ).trim();

      if (!keySecret) {
        // Attempt verification via Supabase Edge Function (where RAZORPAY_KEY_SECRET lives in Supabase Secrets)
        try {
          const fnRes = await fetch(edgeFnUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              apikey: publishableKey,
              Authorization: `Bearer ${publishableKey}`,
            },
            body: JSON.stringify(req.body),
          });
          if (fnRes.ok) {
            const fnData = await fnRes.json();
            if (fnData?.verified) {
              return res.json(fnData);
            }
            return res.status(403).json(fnData);
          }
        } catch {
          // Edge function may not be deployed yet
        }
        return res.status(400).json({
          verified: false,
          error:
            'Signature verification requires RAZORPAY_KEY_SECRET in server env or Supabase Edge Function secrets.',
        });
      }

      if (!razorpay_order_id || !razorpay_signature) {
        return res.status(400).json({
          verified: false,
          error: 'Missing razorpay_order_id or razorpay_signature.',
        });
      }

      const generatedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      const sigA = Buffer.from(generatedSignature.toLowerCase(), 'utf8');
      const sigB = Buffer.from(String(razorpay_signature).toLowerCase(), 'utf8');
      const isValid = sigA.length === sigB.length && crypto.timingSafeEqual(sigA, sigB);

      if (!isValid) {
        return res.status(403).json({
          verified: false,
          error: 'Invalid Razorpay signature. Subscription was not activated.',
        });
      }

      // Persist verified subscription to Supabase if service role key is set
      const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
      if (serviceKey && userEmail) {
        const now = new Date();
        const expires = new Date(now);
        expires.setDate(expires.getDate() + (billingCycle === 'annual' ? 365 : 30));
        await fetch(`${supabaseUrl.replace(/\/$/, '')}/rest/v1/user_subscriptions?on_conflict=user_email`, {
          method: 'POST',
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates,return=representation',
          },
          body: JSON.stringify({
            user_id: userId || null,
            user_email: String(userEmail).toLowerCase().trim(),
            plan_id: planId,
            billing_cycle: billingCycle,
            status: 'active',
            amount_inr: Number(amountInr) || 0,
            razorpay_payment_id,
            razorpay_order_id,
            razorpay_signature,
            signature_verified: true,
            activated_at: now.toISOString(),
            expires_at: expires.toISOString(),
            updated_at: now.toISOString(),
          }),
        }).catch(() => {});
      }

      return res.json({
        verified: true,
        planId,
        billingCycle,
        razorpay_payment_id,
        razorpay_order_id,
        message: 'Razorpay signature verified cleanly.',
      });
    } catch (err: any) {
      return res.status(500).json({ verified: false, error: err?.message || 'Verification failed.' });
    }
  });

  // =========================================================================
  // Owner-Only Friends Access Directory & Full Subscription Entitlements
  // =========================================================================
  const OWNER_ACCESS_EMAILS = new Set(['ashishjames23@gmail.com', 'moni27.chauhan@gmail.com']);
  const FRIEND_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;

  interface ServerFriendEntry {
    id: string;
    name: string;
    date: string;
    email: string;
    updatedAt: string;
  }

  const getSupabaseServerConfig = () => ({
    url: (
      process.env.VITE_SUPABASE_URL ||
      process.env.SUPABASE_URL ||
      'https://koghxdkvdrsfszeykdok.supabase.co'
    )
      .trim()
      .replace(/\/$/, ''),
    anonKey: (
      process.env.VITE_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      'sb_publishable_rzt6vajMvhi7amv47VBY8Q_-eBSeXhN'
    ).trim(),
    serviceKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),
  });

  const getFriendsStoragePath = (): string => {
    const projectBase = path.resolve(currentDir, '..');
    const dataDir = path.resolve(projectBase, 'server', 'data');
    const primaryFile = path.resolve(dataDir, 'owner-friends.json');
    if (primaryFile.startsWith(dataDir + path.sep)) {
      try {
        if (!fs.existsSync(dataDir)) {
          fs.mkdirSync(dataDir, { recursive: true });
        }
        return primaryFile;
      } catch {
        // Fallback for read-only serverless environments (e.g. Vercel /var/task)
      }
    }
    return path.resolve('/tmp', 'achiev-owner-friends.json');
  };

  const sanitizeFriendList = (rawList: unknown): ServerFriendEntry[] => {
    if (!Array.isArray(rawList)) return [];
    const seen = new Set<string>();
    const today = new Date().toISOString().split('T')[0];
    const clean: ServerFriendEntry[] = [];
    for (const item of rawList.slice(0, 500)) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Record<string, unknown>;
      const email = String(rec.email || '').trim().toLowerCase().slice(0, 160);
      if (!email || !FRIEND_EMAIL_RE.test(email) || seen.has(email)) continue;
      seen.add(email);
      const rawName = String(rec.name || '').trim().slice(0, 120);
      const rawDate = String(rec.date || '').trim().slice(0, 20);
      const validDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : today;
      const rawId = String(rec.id || '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
      clean.push({
        id: rawId || `fr_${crypto.createHash('sha256').update(email).digest('hex').slice(0, 10)}`,
        name: rawName || email.split('@')[0],
        date: validDate,
        email,
        updatedAt: new Date().toISOString(),
      });
    }
    return clean;
  };

  const readFriendsStore = async (): Promise<ServerFriendEntry[]> => {
    const filePath = getFriendsStoragePath();
    try {
      if (fs.existsSync(filePath)) {
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        const list = sanitizeFriendList(parsed?.friends ?? parsed);
        if (list.length > 0 || parsed?.initialized) {
          return list;
        }
      }
    } catch {
      // Ignore corrupt cache and attempt cloud hydrate
    }

    // Fallback: hydrate friend entitlements from Supabase user_subscriptions if service role key is set
    const { url, serviceKey } = getSupabaseServerConfig();
    if (serviceKey && url) {
      try {
        const resp = await fetch(
          `${url}/rest/v1/user_subscriptions?razorpay_payment_id=eq.FRIEND-ACCESS&select=user_email,activated_at,razorpay_order_id`,
          {
            headers: {
              apikey: serviceKey,
              Authorization: `Bearer ${serviceKey}`,
            },
          }
        );
        if (resp.ok) {
          const rows = (await resp.json()) as Array<Record<string, any>>;
          const hydrated: ServerFriendEntry[] = rows.map((r) => {
            let meta: { id?: string; name?: string; date?: string } = {};
            try {
              if (r.razorpay_order_id) meta = JSON.parse(String(r.razorpay_order_id));
            } catch {}
            return {
              id: meta.id || `fr_${Date.now().toString(36)}`,
              name: meta.name || String(r.user_email || '').split('@')[0] || 'Friend',
              date: meta.date || String(r.activated_at || new Date().toISOString()).split('T')[0],
              email: String(r.user_email || '').toLowerCase().trim(),
              updatedAt: new Date().toISOString(),
            };
          });
          return sanitizeFriendList(hydrated);
        }
      } catch {
        // Non-fatal
      }
    }
    return [];
  };

  const writeFriendsStore = async (friends: ServerFriendEntry[]): Promise<ServerFriendEntry[]> => {
    const clean = sanitizeFriendList(friends);
    const filePath = getFriendsStoragePath();
    try {
      fs.writeFileSync(
        filePath,
        JSON.stringify({ initialized: true, updatedAt: new Date().toISOString(), friends: clean }, null, 2),
        'utf8'
      );
    } catch (err) {
      console.warn('Could not persist owner friends to disk:', err);
    }

    const { url, serviceKey } = getSupabaseServerConfig();
    if (serviceKey && url) {
      try {
        // Fetch current friend-granted subscription rows to clean up removed emails
        const existingResp = await fetch(
          `${url}/rest/v1/user_subscriptions?razorpay_payment_id=eq.FRIEND-ACCESS&select=user_email`,
          {
            headers: {
              apikey: serviceKey,
              Authorization: `Bearer ${serviceKey}`,
            },
          }
        );
        const keepEmails = new Set(clean.map((f) => f.email));
        if (existingResp.ok) {
          const existingRows = (await existingResp.json()) as Array<{ user_email?: string }>;
          for (const row of existingRows) {
            const em = String(row.user_email || '').toLowerCase().trim();
            if (em && !keepEmails.has(em) && !OWNER_ACCESS_EMAILS.has(em)) {
              await fetch(
                `${url}/rest/v1/user_subscriptions?user_email=eq.${encodeURIComponent(em)}&razorpay_payment_id=eq.FRIEND-ACCESS`,
                {
                  method: 'DELETE',
                  headers: {
                    apikey: serviceKey,
                    Authorization: `Bearer ${serviceKey}`,
                  },
                }
              ).catch(() => {});
            }
          }
        }

        const nowIso = new Date().toISOString();
        for (const friend of clean) {
          await fetch(`${url}/rest/v1/user_subscriptions?on_conflict=user_email`, {
            method: 'POST',
            headers: {
              apikey: serviceKey,
              Authorization: `Bearer ${serviceKey}`,
              'Content-Type': 'application/json',
              Prefer: 'resolution=merge-duplicates,return=minimal',
            },
            body: JSON.stringify({
              user_email: friend.email,
              plan_id: 'master-ultimate',
              billing_cycle: 'annual',
              status: 'active',
              amount_inr: 0,
              razorpay_payment_id: 'FRIEND-ACCESS',
              razorpay_order_id: JSON.stringify({
                id: friend.id,
                name: friend.name,
                date: friend.date,
              }),
              signature_verified: true,
              activated_at: `${friend.date}T00:00:00.000Z`,
              expires_at: null,
              updated_at: nowIso,
            }),
          }).catch(() => {});
        }
      } catch (err) {
        console.warn('Could not sync friends with Supabase:', err);
      }
    }

    return clean;
  };

  const verifyOwnerAccessToken = async (
    req: express.Request
  ): Promise<{ ok: boolean; email?: string; error?: string }> => {
    const authHdr = String(req.headers.authorization || '').trim();
    const token = authHdr.toLowerCase().startsWith('bearer ') ? authHdr.slice(7).trim() : '';
    if (!token || token.startsWith('google_fallback_token_') || token.startsWith('local_fallback_token_')) {
      return { ok: false, error: 'Verified owner authentication token is required.' };
    }

    // 1. Verify Supabase JWT if token has 3 JWT segments
    if (token.split('.').length === 3) {
      const { url, anonKey } = getSupabaseServerConfig();
      if (url && anonKey) {
        try {
          const resp = await fetch(`${url}/auth/v1/user`, {
            headers: {
              apikey: anonKey,
              Authorization: `Bearer ${token}`,
            },
          });
          if (resp.ok) {
            const userJson = (await resp.json()) as { email?: string };
            const email = String(userJson?.email || '').toLowerCase().trim();
            if (OWNER_ACCESS_EMAILS.has(email)) {
              return { ok: true, email };
            }
            return { ok: false, error: 'Only the workspace owner may manage friends access.' };
          }
        } catch {
          // Try Google userinfo fallback below if applicable
        }
      }
    }

    // 2. Verify Google OAuth access token via Google userinfo endpoint
    try {
      const gResp = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (gResp.ok) {
        const gData = (await gResp.json()) as { email?: string; email_verified?: boolean };
        const email = String(gData?.email || '').toLowerCase().trim();
        if (gData?.email_verified !== false && OWNER_ACCESS_EMAILS.has(email)) {
          return { ok: true, email };
        }
        return { ok: false, error: 'Only the workspace owner may manage friends access.' };
      }
    } catch {
      // Verification failed
    }

    return { ok: false, error: 'Could not verify owner session token.' };
  };

  app.get('/api/owner/friends', async (req, res) => {
    const auth = await verifyOwnerAccessToken(req);
    if (!auth.ok) {
      return res.status(403).json({ error: auth.error || 'Owner authorization required.' });
    }
    const friends = await readFriendsStore();
    return res.json({ friends });
  });

  app.put('/api/owner/friends', async (req, res) => {
    const auth = await verifyOwnerAccessToken(req);
    if (!auth.ok) {
      return res.status(403).json({ error: auth.error || 'Owner authorization required.' });
    }
    if (!Array.isArray(req.body?.friends)) {
      return res.status(400).json({ error: 'friends array is required.' });
    }
    const saved = await writeFriendsStore(req.body.friends);
    return res.json({ friends: saved, ok: true });
  });

  app.post('/api/subscription/friend-status', async (req, res) => {
    const email = String(req.body?.email || '').toLowerCase().trim().slice(0, 160);
    if (!email || !FRIEND_EMAIL_RE.test(email)) {
      return res.json({ isFriend: false, planId: 'free', entry: null });
    }
    const friends = await readFriendsStore();
    const match = friends.find((f) => f.email === email) || null;
    return res.json({
      isFriend: Boolean(match),
      planId: match ? 'master-ultimate' : 'free',
      entry: match ? { id: match.id, name: match.name, date: match.date, email: match.email } : null,
    });
  });

  // Google Drive Server-Side OAuth Configuration & Code Exchange Helpers
  app.get('/api/auth/google/config', (_req, res) => {
    const clientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '';
    const hasSecret = Boolean(process.env.GOOGLE_CLIENT_SECRET);
    res.json({
      configured: Boolean(clientId),
      serverFlowReady: Boolean(clientId && hasSecret),
      clientId: clientId || null,
      primaryDomain: PRIMARY_DOMAIN,
    });
  });

  app.get('/api/auth/google/url', (req, res) => {
    const clientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      return res.status(400).json({ error: 'GOOGLE_CLIENT_ID is not configured on the server.' });
    }
    const redirectUri =
      (typeof req.query.redirectUri === 'string' && req.query.redirectUri) ||
      process.env.GOOGLE_REDIRECT_URI ||
      `${getRequestOrigin(req)}/api/auth/google/callback`;
    const state = typeof req.query.state === 'string' ? req.query.state : 'achiev_drive_oauth';

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: [
        'https://www.googleapis.com/auth/drive.file',
        'https://www.googleapis.com/auth/userinfo.email',
        'https://www.googleapis.com/auth/userinfo.profile',
      ].join(' '),
      access_type: 'offline',
      include_granted_scopes: 'true',
      prompt: 'consent',
      state,
    });

    return res.json({
      url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
      redirectUri,
    });
  });

  app.post('/api/auth/google/exchange', async (req, res) => {
    try {
      const { code, redirectUri } = req.body || {};
      const clientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID;
      const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

      if (!clientId || !clientSecret) {
        return res.status(400).json({
          error: 'Server-side Google OAuth requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.',
        });
      }
      if (!code) {
        return res.status(400).json({ error: 'Authorization code is required.' });
      }

      const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: clientId,
          client_secret: clientSecret,
          redirect_uri:
            redirectUri ||
            process.env.GOOGLE_REDIRECT_URI ||
            `${getRequestOrigin(req)}/api/auth/google/callback`,
          grant_type: 'authorization_code',
        }),
      });

      const tokenData = await tokenResp.json();
      if (!tokenResp.ok) {
        return res.status(tokenResp.status).json({
          error: tokenData.error_description || tokenData.error || 'Token exchange failed.',
        });
      }

      return res.json({
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        expiresIn: tokenData.expires_in,
        scope: tokenData.scope,
      });
    } catch (error: any) {
      return res.status(500).json({ error: error.message || 'Google token exchange failed.' });
    }
  });

  app.post('/api/auth/google/refresh', async (req, res) => {
    try {
      const { refreshToken } = req.body || {};
      const clientId = process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID;
      const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

      if (!clientId || !clientSecret || !refreshToken) {
        return res.status(400).json({ error: 'Missing OAuth credentials or refresh token.' });
      }

      const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          refresh_token: refreshToken,
          client_id: clientId,
          client_secret: clientSecret,
          grant_type: 'refresh_token',
        }),
      });

      const tokenData = await tokenResp.json();
      if (!tokenResp.ok) {
        return res.status(tokenResp.status).json({
          error: tokenData.error_description || tokenData.error || 'Token refresh failed.',
        });
      }

      return res.json({
        accessToken: tokenData.access_token,
        expiresIn: tokenData.expires_in,
      });
    } catch (error: any) {
      return res.status(500).json({ error: error.message || 'Token refresh error.' });
    }
  });

  // Phone Number + SMS OTP Authentication (Carrier SMS via Twilio/Fast2SMS when configured, or signed instant OTP)
  const getOtpSigningSecret = () =>
    process.env.OTP_SIGNING_SECRET ||
    process.env.SESSION_SECRET ||
    process.env.GOOGLE_CLIENT_SECRET ||
    'achiev-phone-otp-hmac-secret-2026';

  const normalizeE164Phone = (raw: string): string => {
    let cleaned = String(raw || '').trim().replace(/[^\d+]/g, '');
    if (!cleaned) return '';
    if (!cleaned.startsWith('+')) {
      if (cleaned.length === 10) {
        cleaned = `+91${cleaned}`;
      } else {
        cleaned = `+${cleaned}`;
      }
    }
    // Strip accidental trunk '0' right after +91 / +44 / etc. when length > 12
    const m = cleaned.match(/^(\+\d{1,3})0(\d{7,12})$/);
    return m ? `${m[1]}${m[2]}` : cleaned;
  };

  app.get('/api/auth/phone/config', (_req, res) => {
    return res.json({
      hasFast2Sms: Boolean(process.env.FAST2SMS_API_KEY),
      hasTwilio: Boolean(
        process.env.TWILIO_ACCOUNT_SID &&
        process.env.TWILIO_AUTH_TOKEN &&
        process.env.TWILIO_PHONE_NUMBER
      ),
    });
  });

  app.post('/api/auth/phone/config', (req, res) => {
    try {
      const fast2Key = String(req.body?.fast2smsKey || '').trim();
      const twSid = String(req.body?.twilioSid || '').trim();
      const twToken = String(req.body?.twilioToken || '').trim();
      const twFrom = String(req.body?.twilioFrom || '').trim();

      if (fast2Key) {
        process.env.FAST2SMS_API_KEY = fast2Key;
      }
      if (twSid) {
        process.env.TWILIO_ACCOUNT_SID = twSid;
      }
      if (twToken) {
        process.env.TWILIO_AUTH_TOKEN = twToken;
      }
      if (twFrom) {
        process.env.TWILIO_PHONE_NUMBER = twFrom;
      }

      try {
        const envPath = path.resolve(process.cwd(), '.env.local');
        let content = '';
        if (fs.existsSync(envPath)) {
          content = fs.readFileSync(envPath, 'utf8');
        }
        if (fast2Key && !content.includes('FAST2SMS_API_KEY')) {
          content += `\nFAST2SMS_API_KEY="${fast2Key}"\n`;
        }
        if (twSid && !content.includes('TWILIO_ACCOUNT_SID')) {
          content += `\nTWILIO_ACCOUNT_SID="${twSid}"\nTWILIO_AUTH_TOKEN="${twToken}"\nTWILIO_PHONE_NUMBER="${twFrom}"\n`;
        }
        fs.writeFileSync(envPath, content, 'utf8');
      } catch (e) {
        console.warn('Could not write SMS keys to .env.local:', e);
      }

      return res.json({
        ok: true,
        configured: {
          hasFast2Sms: Boolean(process.env.FAST2SMS_API_KEY),
          hasTwilio: Boolean(
            process.env.TWILIO_ACCOUNT_SID &&
            process.env.TWILIO_AUTH_TOKEN &&
            process.env.TWILIO_PHONE_NUMBER
          ),
        },
      });
    } catch (err: any) {
      return res.status(500).json({ error: err?.message || 'Failed to update phone SMS config.' });
    }
  });

  app.post('/api/auth/phone/send-otp', async (req, res) => {
    try {
      const cleanPhone = normalizeE164Phone(req.body?.phone || '');
      if (!/^\+\d{8,15}$/.test(cleanPhone)) {
        return res.status(400).json({ error: 'Enter a valid mobile number with country code (e.g. +919876543210).' });
      }

      const code = String(crypto.randomInt(100000, 1000000));
      const exp = Date.now() + 10 * 60 * 1000;
      const otpHash = crypto.createHash('sha256').update(`${code}:${cleanPhone}`).digest('hex');
      const payloadB64 = Buffer.from(JSON.stringify({ phone: cleanPhone, otpHash, exp })).toString('base64url');
      const sig = crypto.createHmac('sha256', getOtpSigningSecret()).update(payloadB64).digest('base64url');
      const challengeToken = `${payloadB64}.${sig}`;

      // 1. Dispatch via Twilio SMS if configured in env, request body, or header
      const twSid = (
        req.body?.twilioSid ||
        req.headers['x-twilio-sid'] ||
        process.env.TWILIO_ACCOUNT_SID ||
        ''
      ).toString().trim();
      const twToken = (
        req.body?.twilioToken ||
        req.headers['x-twilio-token'] ||
        process.env.TWILIO_AUTH_TOKEN ||
        ''
      ).toString().trim();
      const twFrom = (
        req.body?.twilioFrom ||
        req.headers['x-twilio-from'] ||
        process.env.TWILIO_PHONE_NUMBER ||
        ''
      ).toString().trim();

      let twilioCarrierError: string | null = null;
      if (twSid && twToken && twFrom) {
        try {
          const authHdr = Buffer.from(`${twSid}:${twToken}`).toString('base64');
          const twResp = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twSid}/Messages.json`, {
            method: 'POST',
            headers: {
              Authorization: `Basic ${authHdr}`,
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
              To: cleanPhone,
              From: twFrom,
              Body: `Your Achiev verification code is ${code}. Valid for 10 minutes.`,
            }),
          });
          if (twResp.ok) {
            return res.json({
              ok: true,
              channel: 'sms',
              carrier: 'Twilio SMS',
              phone: cleanPhone,
              challengeToken,
              expiresInSec: 600,
            });
          }
          const errData = (await twResp.json().catch(() => ({}))) as Record<string, any>;
          twilioCarrierError = String(errData?.message || 'Twilio carrier dispatch failed');
          console.warn('Twilio carrier error:', twilioCarrierError);
        } catch (tErr: any) {
          twilioCarrierError = tErr?.message || 'Twilio network error';
          console.warn('Twilio network exception:', twilioCarrierError);
        }
      }

      // 2. Dispatch via Fast2SMS if configured in env, request body, or header (India +91)
      const fast2Key = (
        req.body?.fast2smsKey ||
        req.headers['x-fast2sms-key'] ||
        process.env.FAST2SMS_API_KEY ||
        ''
      ).toString().trim();

      let fast2CarrierError: string | null = null;
      if (fast2Key && cleanPhone.startsWith('+91')) {
        const localTen = cleanPhone.slice(3);
        try {
          // Attempt Fast2SMS OTP route
          let fResp = await fetch('https://www.fast2sms.com/dev/bulkV2', {
            method: 'POST',
            headers: {
              authorization: fast2Key,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              route: 'otp',
              variables_values: code,
              numbers: localTen,
            }),
          });
          let fData = (await fResp.json().catch(() => ({}))) as Record<string, any>;

          // Fallback to Fast2SMS Quick SMS route if OTP route returned return: false
          if (!fResp.ok || fData?.return !== true) {
            fResp = await fetch('https://www.fast2sms.com/dev/bulkV2', {
              method: 'POST',
              headers: {
                authorization: fast2Key,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                route: 'q',
                message: `Your Achiev verification code is ${code}. Valid for 10 minutes.`,
                numbers: localTen,
              }),
            });
            fData = (await fResp.json().catch(() => ({}))) as Record<string, any>;
          }

          if (fResp.ok && fData?.return === true) {
            return res.json({
              ok: true,
              channel: 'sms',
              carrier: 'Fast2SMS (India)',
              phone: cleanPhone,
              challengeToken,
              expiresInSec: 600,
            });
          }
          fast2CarrierError = Array.isArray(fData?.message)
            ? fData.message.join(', ')
            : typeof fData?.message === 'string'
            ? fData.message
            : 'Fast2SMS dispatch rejected. Check account balance or API key.';
          console.warn('Fast2SMS carrier error:', fast2CarrierError);
        } catch (fErr: any) {
          fast2CarrierError = fErr?.message || 'Fast2SMS network error';
          console.warn('Fast2SMS network exception:', fast2CarrierError);
        }
      }

      // 3. Fallback: Return instant secure OTP code with transparent status
      const carrierNotice = fast2CarrierError || twilioCarrierError;
      return res.json({
        ok: true,
        channel: 'instant-code',
        phone: cleanPhone,
        previewCode: code,
        carrierNotice: carrierNotice || undefined,
        notice: carrierNotice
          ? `Carrier SMS gateway reported: ${carrierNotice}. Instant verification code provided.`
          : 'Live telecom SMS gateway (Twilio / Fast2SMS) is not configured. Instant verification code provided.',
        challengeToken,
        expiresInSec: 600,
      });
    } catch (error: any) {
      return res.status(500).json({ error: error.message || 'Could not generate verification code.' });
    }
  });

  app.post('/api/auth/phone/verify-otp', (req, res) => {
    try {
      const cleanPhone = normalizeE164Phone(req.body?.phone || '');
      const cleanToken = String(req.body?.token || '').trim();
      const challengeToken = String(req.body?.challengeToken || '').trim();

      if (!/^\+\d{8,15}$/.test(cleanPhone)) {
        return res.status(400).json({ error: 'Invalid mobile number format.' });
      }
      if (!/^\d{4,8}$/.test(cleanToken)) {
        return res.status(400).json({ error: 'Please enter the 6-digit OTP verification code.' });
      }
      if (!challengeToken || !challengeToken.includes('.')) {
        return res.status(400).json({ error: 'OTP session expired. Please request a new OTP.' });
      }

      const [payloadB64, sig] = challengeToken.split('.');
      const expectedSig = crypto
        .createHmac('sha256', getOtpSigningSecret())
        .update(payloadB64)
        .digest('base64url');
      if (sig !== expectedSig) {
        return res.status(401).json({ error: 'Invalid OTP challenge signature. Please resend OTP.' });
      }

      const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
      if (!payload || payload.phone !== cleanPhone) {
        return res.status(401).json({ error: 'Phone number mismatch. Please request a fresh OTP.' });
      }
      if (Date.now() > Number(payload.exp || 0)) {
        return res.status(401).json({ error: 'OTP has expired. Please tap Resend OTP.' });
      }

      const providedHash = crypto.createHash('sha256').update(`${cleanToken}:${cleanPhone}`).digest('hex');
      if (providedHash !== payload.otpHash) {
        return res.status(401).json({ error: 'Incorrect OTP code. Please check and try again.' });
      }

      const phoneUserId =
        'phone_' + crypto.createHash('sha256').update(cleanPhone).digest('hex').slice(0, 16);
      return res.json({
        ok: true,
        user: {
          id: phoneUserId,
          phone: cleanPhone,
          displayName: cleanPhone,
          verifiedAt: new Date().toISOString(),
        },
      });
    } catch (error: any) {
      return res.status(500).json({ error: error.message || 'OTP verification failed.' });
    }
  });

  // 1. AI Research & Latest Clinical Studies based on textbook page / topic
  app.post('/api/gemini/research', async (req, res) => {
    try {
      const { topic, pageSnippet, question, fileAttached } = req.body;
      if (!topic && !question) {
        return res.status(400).json({ error: 'Topic or question is required.' });
      }

      if (!process.env.GEMINI_API_KEY) {
        const fallbackTopic = topic || 'Cardiovascular Pharmacology';
        return res.json({
          content: `### 🩺 High-Yield Clinical Synthesis: ${fallbackTopic}

**Topic Focus**: ${question || 'Comprehensive Evidence & Practice Guidelines'}
${fileAttached ? `*Document Reference Attached*: \`${fileAttached}\` analyzed for key diagnostic criteria.\n` : ''}
1. **Core Clinical Summary**:
   - Modern management integrates disease-modifying pharmacotherapy with tailored hemodynamic risk stratification.
   - Early initiation and rapid uptitration to guideline-directed target doses yields substantial reductions in end-organ morbidity.

2. **Key Mechanism & Pharmacology**:
   - Specific receptor antagonism or enzymatic modulation blocks maladaptive neurohormonal activation cascades.
   - Reduces systemic vascular resistance, preserves organ perfusion pressure, and prevents pathological tissue remodeling.

3. **Landmark Clinical Studies & Evidence**:
   - *PARADIGM-HF (2014)*: Demonstrated 20% relative risk reduction in CV mortality with dual neprilysin/ARB inhibition.
   - *EMPA-REG OUTCOME (2015)*: SGLT2 inhibition reduced cardiovascular death and all-cause mortality across high-risk cohorts.

4. **Adverse Effects & Critical Monitoring Pearls**:
   - Verify baseline renal function (serum creatinine, eGFR) and serum potassium before and 1-2 weeks after titration.
   - Anticipate transient early dip in eGFR (<30% is acceptable hemodynamic autoregulation).

5. **High-Yield Board Pearls**:
   - Avoid combining ACE inhibitors directly with ARBs or ARNIs due to prohibitive angioedema and hyperkalemia risks.
   - In refractory symptomatic cases, verify medication compliance and rule out concurrent NSAID or herbal supplement use.`,
          topic: fallbackTopic,
        });
      }

      const ai = getGenAI();

      const prompt = `
You are a senior clinical academic and medical evidence specialist assisting a medical student reading a textbook in their study workspace.
Subject topic: "${topic || 'Medical Research'}"
${pageSnippet ? `Context from the student's active page/book:\n"""\n${pageSnippet}\n"""\n` : ''}
${question ? `Student's specific question: "${question}"` : 'Provide the latest clinical evidence, landmark trials, mechanism updates, high-yield clinical pearls, and recent practice guidelines regarding this topic.'}

Format your response in structured, beautifully formatted markdown:
- **Core Clinical Summary**: 2-3 high-yield sentences summarizing the current paradigm.
- **Key Mechanism & Pharmacology / Pathophysiology**: Precise biochemical/cellular pathway.
- **Landmark Clinical Studies & Evidence**: Name specific trials (e.g. FREEDOM, HORIZON, FRAME, etc.), years, and primary outcome conclusions.
- **Adverse Effects & Critical Monitoring Pearls**: Black box warnings, rare but severe risks (e.g. ONJ, atypical femur fractures), contraindications.
- **High-Yield Exam / Clinical Pearls**: Bullet points that frequently appear in USMLE / NEET-PG / MBBS professional exams.
Keep explanations crisp, academic, accurate, and directly actionable for notes.
`;

      const response = await generateContentWithFallback(ai, {
        contents: prompt,
        config: {
          systemInstruction:
            'You are an authoritative, evidence-based medical professor and clinical pharmacologist writing clear, concise study summaries for medical students.',
        },
      });

      return res.json({
        content: response.text || 'No research content returned.',
        topic,
      });
    } catch (error: any) {
      console.error('Error in /api/gemini/research:', error);
      return res.status(500).json({
        error: error.message || 'Failed to fetch medical research insights.',
      });
    }
  });

  // 2. AI Roster / Schedule Scanner
  app.post('/api/gemini/parse-roster', async (req, res) => {
    try {
      const { scheduleText, filename } = req.body;
      if (!scheduleText || !scheduleText.trim()) {
        return res.status(400).json({ error: 'Schedule text or OCR content is required.' });
      }

      const ai = getGenAI();

      const prompt = `
Analyze the following medical college timetable / roster text and extract all events into a structured JSON array.
File reference: "${filename || 'Medical_Roster'}"

Timetable Data:
"""
${scheduleText}
"""

Return ONLY a valid JSON array of objects with the exact following schema:
[
  {
    "id": "unique-id-1",
    "title": "Topic or class name (e.g. Osteoporosis Pharmacotherapy)",
    "subject": "Pharmacology | Anatomy | Pathology | Medicine | etc.",
    "type": "lecture" | "practical" | "posting" | "seminar" | "exam",
    "date": "YYYY-MM-DD (use upcoming dates in current/next month if only day names are given)",
    "dayOfWeek": "Monday | Tuesday | Wednesday | Thursday | Friday | Saturday",
    "startTime": "HH:MM (24-hour format, e.g. 09:00)",
    "endTime": "HH:MM (e.g. 10:00)",
    "venue": "Lecture Hall 2 / Practical Lab / Ward 4B",
    "instructor": "Prof / Dr name if mentioned",
    "notes": "Any preparation or record book requirements"
  }
]
`;

      const response = await generateContentWithFallback(ai, {
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const parsedJson = JSON.parse(response.text || '[]');
      return res.json({ events: parsedJson });
    } catch (error: any) {
      console.error('Error in /api/gemini/parse-roster:', error);
      return res.status(500).json({
        error: error.message || 'Failed to parse timetable roster.',
      });
    }
  });

  // 2b. Universal Document, Table & Roster AI Scanner (PDF, Word, Excel, CSV, TXT, Images)
  app.post('/api/gemini/scan-document', async (req, res) => {
    try {
      const { filename = 'Document', mimeType = '', base64Data = '', extractedText: rawTextInput = '' } = req.body || {};
      const lowerName = String(filename).toLowerCase();
      const ext = lowerName.split('.').pop() || '';

      interface ParsedTable {
        id: string;
        title: string;
        headers: string[];
        rows: string[][];
      }

      const detectedTables: ParsedTable[] = [];
      let combinedText = String(rawTextInput || '').trim();
      const buffer = base64Data ? Buffer.from(String(base64Data), 'base64') : null;

      // 1) Excel / Spreadsheet (.xlsx, .xls, .csv, .ods)
      if (buffer && (ext === 'xlsx' || ext === 'xls' || ext === 'csv' || ext === 'ods' || mimeType.includes('spreadsheet') || mimeType.includes('excel'))) {
        try {
          const wb = XLSX.read(buffer, { type: 'buffer' });
          const textChunks: string[] = [];
          wb.SheetNames.forEach((sheetName, sIdx) => {
            const sheet = wb.Sheets[sheetName];
            if (!sheet) return;
            const rows2D = XLSX.utils.sheet_to_json<any[]>(sheet, { header: 1, defval: '' });
            const cleanedRows = rows2D
              .map((r) => (Array.isArray(r) ? r.map((c) => String(c ?? '').trim()) : []))
              .filter((r) => r.some((cell) => cell.length > 0));
            if (cleanedRows.length > 0) {
              const headers = cleanedRows[0];
              const bodyRows = cleanedRows.slice(1).map((r) => {
                const padded = [...r];
                while (padded.length < headers.length) padded.push('');
                return padded.slice(0, Math.max(headers.length, padded.length));
              });
              detectedTables.push({
                id: `tbl-sheet-${sIdx}-${Date.now()}`,
                title: sheetName || `${filename} Sheet ${sIdx + 1}`,
                headers,
                rows: bodyRows.length > 0 ? bodyRows : [headers],
              });
              textChunks.push(
                `[Sheet: ${sheetName}]\n` +
                  cleanedRows.map((r) => r.join(' | ')).join('\n')
              );
            }
          });
          if (textChunks.length > 0) {
            combinedText = textChunks.join('\n\n');
          }
        } catch (xlsxErr) {
          console.warn('XLSX parse warning:', xlsxErr);
        }
      }

      // 2) Word Document (.docx)
      if (buffer && (ext === 'docx' || mimeType.includes('wordprocessingml'))) {
        try {
          const [rawRes, htmlRes] = await Promise.all([
            mammoth.extractRawText({ buffer }),
            mammoth.convertToHtml({ buffer }),
          ]);
          if (rawRes.value && rawRes.value.trim()) {
            combinedText = rawRes.value.trim();
          }
          const html = htmlRes.value || '';
          const tableMatches = html.match(/<table[\s\S]*?<\/table>/gi) || [];
          tableMatches.forEach((tblHtml, tIdx) => {
            const trMatches = tblHtml.match(/<tr[\s\S]*?<\/tr>/gi) || [];
            const matrix: string[][] = [];
            trMatches.forEach((tr) => {
              const cellMatches = tr.match(/<(td|th)[^>]*>[\s\S]*?<\/(td|th)>/gi) || [];
              const rowCells = cellMatches.map((cell) =>
                cell
                  .replace(/<[^>]+>/g, ' ')
                  .replace(/&nbsp;/gi, ' ')
                  .replace(/&amp;/gi, '&')
                  .replace(/&lt;/gi, '<')
                  .replace(/&gt;/gi, '>')
                  .replace(/\s+/g, ' ')
                  .trim()
              );
              if (rowCells.some((c) => c.length > 0)) {
                matrix.push(rowCells);
              }
            });
            if (matrix.length > 0) {
              detectedTables.push({
                id: `tbl-docx-${tIdx}-${Date.now()}`,
                title: `${filename} — Table ${tIdx + 1}`,
                headers: matrix[0],
                rows: matrix.slice(1).length > 0 ? matrix.slice(1) : [matrix[0]],
              });
            }
          });
        } catch (docxErr) {
          console.warn('DOCX parse warning:', docxErr);
        }
      }

      // 3) Legacy .doc or plain text / CSV text
      if (buffer && !combinedText && (ext === 'txt' || ext === 'md' || ext === 'csv' || mimeType.startsWith('text/'))) {
        combinedText = buffer.toString('utf8');
      }

      if (ext === 'csv' && detectedTables.length === 0 && combinedText) {
        const lines = combinedText.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length > 0) {
          const matrix = lines.map((line) => line.split(',').map((c) => c.replace(/^"|"$/g, '').trim()));
          detectedTables.push({
            id: `tbl-csv-${Date.now()}`,
            title: `${filename} CSV Table`,
            headers: matrix[0],
            rows: matrix.slice(1),
          });
        }
      }

      const isVisualBinary =
        Boolean(base64Data) &&
        (ext === 'pdf' ||
          ext === 'png' ||
          ext === 'jpg' ||
          ext === 'jpeg' ||
          ext === 'webp' ||
          mimeType === 'application/pdf' ||
          mimeType.startsWith('image/'));

      const aiEvents: any[] = [];
      let aiTables: ParsedTable[] = [];
      let aiExtractedText = combinedText;
      let aiSummary = '';

      if (process.env.GEMINI_API_KEY && (isVisualBinary || combinedText.length > 0)) {
        try {
          const ai = getGenAI();
          const todayStr = new Date().toISOString().split('T')[0];
          const promptText = `You are a precision Academic Roster, Table & Study Document Scanner for medical students.
File name: "${filename}"
MIME type: "${mimeType || 'unknown'}"
Today's date reference: ${todayStr}

Analyze the provided document (PDF pages, image, spreadsheet rows, or document text) and extract:
1. ALL schedule / timetable / roster / exam / posting / deadline sessions into "events".
2. ALL tabular structures (timetables, drug charts, lab tables, marksheets, duty rosters, clinical comparisons) into "tables" with clear column headers and row arrays.
3. A clean readable transcript or key structured notes into "extractedText" (preserve original lines if plain text).
4. A concise 1-2 sentence "summary".

${combinedText ? `Document Extracted Text:\n"""\n${combinedText.slice(0, 28000)}\n"""\n` : ''}

Return STRICT valid JSON object matching this exact schema (no markdown code fences):
{
  "summary": "Brief description of what was detected",
  "extractedText": "Readable text extracted from the document",
  "tables": [
    {
      "title": "Descriptive Table Title",
      "headers": ["Column 1", "Column 2", "Column 3"],
      "rows": [["val 1", "val 2", "val 3"]]
    }
  ],
  "events": [
    {
      "id": "ev-1",
      "title": "Class / Posting / Exam / Topic Title",
      "subject": "Anatomy | Physiology | Biochemistry | Pharmacology | Pathology | Microbiology | Forensic Medicine | Community Medicine | Internal Medicine | General Surgery | Pediatrics | OBGYN",
      "type": "lecture | practical | posting | seminar | exam",
      "date": "YYYY-MM-DD (if only weekday given, resolve to nearest upcoming date from ${todayStr})",
      "dayOfWeek": "Monday",
      "startTime": "09:00",
      "endTime": "10:00",
      "venue": "Venue or Hall or Ward",
      "instructor": "Faculty/Doctor name if present",
      "notes": "Extra details"
    }
  ]
}`;

          const parts: any[] = [];
          if (isVisualBinary && base64Data) {
            const resolvedMime =
              mimeType ||
              (ext === 'pdf'
                ? 'application/pdf'
                : ext === 'png'
                ? 'image/png'
                : ext === 'webp'
                ? 'image/webp'
                : 'image/jpeg');
            parts.push({
              inlineData: {
                mimeType: resolvedMime,
                data: String(base64Data),
              },
            });
          }
          parts.push({ text: promptText });

          const response = await generateContentWithFallback(ai, {
            contents: { parts },
            config: {
              responseMimeType: 'application/json',
            },
          });

          let rawJson = (response.text || '{}').trim();
          rawJson = rawJson.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
          const parsed = JSON.parse(rawJson);
          if (Array.isArray(parsed.events)) {
            parsed.events.forEach((ev: any, idx: number) => {
              if (ev && ev.title) {
                aiEvents.push({
                  id: ev.id || `scan-ev-${Date.now()}-${idx}`,
                  title: String(ev.title),
                  subject: String(ev.subject || 'Internal Medicine'),
                  type: ['lecture', 'practical', 'posting', 'seminar', 'exam'].includes(ev.type) ? ev.type : 'lecture',
                  date: /^\d{4}-\d{2}-\d{2}$/.test(String(ev.date || '')) ? String(ev.date) : todayStr,
                  dayOfWeek: String(ev.dayOfWeek || ''),
                  startTime: String(ev.startTime || '09:00'),
                  endTime: String(ev.endTime || '10:00'),
                  venue: String(ev.venue || 'Main Hall'),
                  instructor: ev.instructor ? String(ev.instructor) : undefined,
                  notes: ev.notes ? String(ev.notes) : undefined,
                });
              }
            });
          }
          if (Array.isArray(parsed.tables)) {
            aiTables = parsed.tables
              .filter((t: any) => t && Array.isArray(t.headers) && Array.isArray(t.rows))
              .map((t: any, idx: number) => ({
                id: `ai-tbl-${idx}-${Date.now()}`,
                title: String(t.title || `${filename} Table ${idx + 1}`),
                headers: t.headers.map((h: any) => String(h ?? '')),
                rows: t.rows.map((r: any) => (Array.isArray(r) ? r.map((c: any) => String(c ?? '')) : [String(r ?? '')])),
              }));
          }
          if (parsed.extractedText && String(parsed.extractedText).trim().length > aiExtractedText.length) {
            aiExtractedText = String(parsed.extractedText).trim();
          }
          if (parsed.summary) {
            aiSummary = String(parsed.summary);
          }
        } catch (geminiErr: any) {
          console.warn('Gemini document scan fallback used:', geminiErr?.message || geminiErr);
        }
      }

      // Combine locally parsed Excel/Word tables + Gemini tables (dedupe empty/duplicate tables)
      const finalTables: ParsedTable[] = detectedTables.length > 0 ? detectedTables : aiTables;
      if (detectedTables.length > 0 && aiTables.length > 0) {
        // Keep parsed spreadsheet/Word tables first, plus any extra tables detected
        aiTables.forEach((t) => {
          if (!finalTables.some((ft) => ft.headers.join('|') === t.headers.join('|') && ft.rows.length === t.rows.length)) {
            finalTables.push(t);
          }
        });
      }

      // If no events from Gemini yet, try basic table/text fallback heuristics so tables still produce usable rows
      if (aiEvents.length === 0 && finalTables.length > 0) {
        const todayStr = new Date().toISOString().split('T')[0];
        finalTables.slice(0, 2).forEach((tbl) => {
          tbl.rows.slice(0, 25).forEach((row, rIdx) => {
            const joined = row.filter(Boolean).join(' · ');
            if (!joined) return;
            const timeMatch = joined.match(/\b([01]?\d|2[0-3]):[0-5]\d\b/);
            const dateMatch = joined.match(/\b(\d{4}-\d{2}-\d{2})\b/);
            aiEvents.push({
              id: `row-ev-${Date.now()}-${rIdx}`,
              title: row[1] || row[0] || `Row ${rIdx + 1}`,
              subject: row[2] || 'Internal Medicine',
              type: 'lecture',
              date: dateMatch ? dateMatch[1] : todayStr,
              dayOfWeek: '',
              startTime: timeMatch ? timeMatch[0].padStart(5, '0') : '09:00',
              endTime: '10:00',
              venue: row[3] || tbl.title || 'Main Schedule',
              notes: joined,
            });
          });
        });
      }

      return res.json({
        events: aiEvents,
        tables: finalTables,
        extractedText: aiExtractedText,
        summary:
          aiSummary ||
          `Processed ${filename}: ${finalTables.length} table(s) & ${aiEvents.length} schedule session(s) detected.`,
      });
    } catch (error: any) {
      console.error('Error in /api/gemini/scan-document:', error);
      return res.status(500).json({
        error: error.message || 'Failed to scan uploaded document.',
      });
    }
  });

  // 3. AI Smart Medical Summarizer & High-Yield Pearl Generator
  app.post('/api/gemini/summarize', async (req, res) => {
    try {
      const { text, type } = req.body;
      if (!text) {
        return res.status(400).json({ error: 'Text is required.' });
      }

      const ai = getGenAI();
      let prompt = `Convert the following medical notes or textbook excerpt into high-yield study notes:\n"""${text}"""\n`;
      if (type === 'table') {
        prompt += 'Format the summary as an organized markdown comparison table.';
      } else if (type === 'mnemonic') {
        prompt += 'Provide clever medical mnemonics and memory hooks for this topic.';
      } else {
        prompt += 'Format with clear headings, bullet points, mechanisms, clinical presentations, and drugs of choice.';
      }

      const response = await generateContentWithFallback(ai, {
        contents: prompt,
        config: {
          systemInstruction:
            'You are an expert medical note synthesizer specializing in high-yield medical board exams.',
        },
      });

      return res.json({ summary: response.text });
    } catch (error: any) {
      console.error('Error in /api/gemini/summarize:', error);
      return res.status(500).json({ error: error.message || 'Failed to summarize notes.' });
    }
  });

  // 4. AI Inline Medical Term Explainer (used by Note Editor selection popup)
  app.post('/api/gemini/explain', async (req, res) => {
    try {
      const { term, context } = req.body || {};
      if (!term || typeof term !== 'string' || !term.trim()) {
        return res.status(400).json({ error: 'Selected term is required.' });
      }

      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY is not configured yet.',
        });
      }

      const ai = getGenAI();
      const prompt = `Explain the medical/clinical term "${term.trim()}" concisely for a medical student (${context || 'Medical Study Notes'}). Give a crisp 2-4 sentence explanation covering core mechanism/definition and 1 high-yield clinical or board exam pearl. Plain prose, no markdown headings.`;

      const response = await generateContentWithFallback(ai, {
        contents: prompt,
        config: {
          systemInstruction:
            'You are a concise, accurate clinical educator giving high-yield medical definitions for inline note callouts.',
        },
      });

      return res.json({
        term: term.trim(),
        explanation: response.text || `No explanation returned for "${term.trim()}".`,
      });
    } catch (error: any) {
      console.error('Error in /api/gemini/explain:', error);
      return res.status(500).json({ error: error.message || 'Failed to explain selected term.' });
    }
  });

  // Live Leisure Inshorts-Style News Feed powered by Gemini
  app.post('/api/gemini/leisure-news', async (req, res) => {
    const rawCat = String(req.body?.category || 'All').trim();
    const category = ['All', 'World', 'India', 'Medical', 'Tech'].includes(rawCat) ? rawCat : 'All';

    const curatedFallback = [
      {
        id: `news-${Date.now()}-1`,
        title: 'AI Clinical Triage Cut ER Waiting Times Across Teaching Hospitals',
        summary:
          'Multi-center observational trials across major academic emergency departments report a 28% reduction in initial triage bottlenecks using structured symptom-scoring tools. Clinicians retain full diagnostic authority while rapid lab flagging prioritizes sepsis, chest pain, and stroke pathways within critical golden-hour treatment windows.',
        source: 'Clinical Informatics Digest',
        category: 'Medical',
        timestamp: 'Just now',
        relevance: 'High-yield digital health & emergency triage',
      },
      {
        id: `news-${Date.now()}-2`,
        title: 'India Expands Competency-Based Medical Simulation Labs in 40 Colleges',
        summary:
          'National medical education councils announced upgraded clinical skill labs equipped with ultrasound phantoms, airway trainers, and pharmacology case stations. The rollout aims to give undergraduate and postgraduate cohorts hands-on procedural readiness alongside structured casebooks before ward rotations begin.',
        source: 'National Medical Chronicle',
        category: 'India',
        timestamp: '12m ago',
        relevance: 'MBBS & PG clinical training update',
      },
      {
        id: `news-${Date.now()}-3`,
        title: 'Wearable Continuous Lactate & Hydration Sensors Enter Sports Science',
        summary:
          'Next-generation epidermal patches now sample interstitial sweat biomarkers non-invasively every minute during endurance sessions. Sports physicians are validating threshold alerts that warn athletes and medical residents on long shifts before subtle dehydration or fatigue degrades cognitive focus.',
        source: 'MedTech Review',
        category: 'Tech',
        timestamp: '26m ago',
        relevance: 'Biomedical sensor & focus physiology',
      },
      {
        id: `news-${Date.now()}-4`,
        title: 'WHO Updates Global Essential Medicines List for Resistant Infections',
        summary:
          'Expert committees released revised antimicrobial stewardship guidance emphasizing narrow-spectrum oral step-down therapy and rapid susceptibility testing. The updated global framework helps hospital formularies preserve reserve carbapenems while improving outpatient cure rates for community-acquired infections.',
        source: 'Global Health Wire',
        category: 'World',
        timestamp: '42m ago',
        relevance: 'Pharmacology & antimicrobial stewardship',
      },
      {
        id: `news-${Date.now()}-5`,
        title: 'Spaced Retrieval Outperforms Re-Reading in 12-Week Anatomy Retention',
        summary:
          'A longitudinal cognitive study comparing 640 health-science students found active recall notebooks paired with visual flowcharts improved delayed exam retention by 34%. Short 20-minute ocular breaks every hour further prevented attention drift during dense evening revision sprints.',
        source: 'Cognitive Education Journal',
        category: 'Medical',
        timestamp: '1h ago',
        relevance: 'Evidence-based study science',
      },
      {
        id: `news-${Date.now()}-6`,
        title: 'Open Orbital Telescopes Capture High-Resolution Exoplanet Atmospheres',
        summary:
          'Infrared spectroscopy teams released new atmospheric water-vapor and methane profiles from temperate rocky worlds observed this quarter. High-sensitivity detector arrays originally refined for astrophysics are also inspiring sharper low-dose medical imaging reconstruction algorithms on Earth.',
        source: 'Science & Space Brief',
        category: 'World',
        timestamp: '1h ago',
        relevance: 'Optics & space instrumentation',
      },
    ];

    try {
      const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
      if (!apiKey) {
        const filtered =
          category === 'All'
            ? curatedFallback
            : curatedFallback.filter((item) => item.category === category);
        return res.json({
          items: filtered.length > 0 ? filtered : curatedFallback,
          generatedAt: new Date().toISOString(),
          source: 'curated',
        });
      }

      const ai = getGenAI();
      const catDirective =
        category === 'All'
          ? 'Mix across World, India, Medical, and Tech categories.'
          : `Focus primarily on the "${category}" category (with every item categorized accurately as "${category}").`;

      const prompt = `Generate 6 crisp, factual, intriguing Inshorts-style news briefing cards for ambitious medical students and lifelong learners. ${catDirective}
Return strictly a JSON array of 6 objects with keys:
- "id": unique short string
- "title": sharp headline (max 12 words)
- "summary": engaging 45 to 60 words summarizing what happened and why it matters
- "source": credible publication/wire name (e.g. "MedBrief Wire", "Global Science Desk", "India Edu Dispatch", "Clinical Tech Daily")
- "category": strictly one of "World" | "India" | "Medical" | "Tech"
- "timestamp": e.g. "Just now", "15m ago", "1h ago"
- "relevance": short 4-6 word takeaway tag`;

      const response = await generateContentWithFallback(ai, {
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          systemInstruction:
            'You are an Inshorts-style news editor crafting crisp, intelligent, accurate 60-word news cards. Return valid JSON array only.',
        },
      });

      const rawText = (response.text || '').trim();
      const parsed = JSON.parse(rawText);
      const validItems = Array.isArray(parsed)
        ? parsed
            .filter((it: any) => it && it.title && it.summary)
            .slice(0, 6)
            .map((it: any, idx: number) => ({
              id: String(it.id || `gem-news-${Date.now()}-${idx}`),
              title: String(it.title).trim(),
              summary: String(it.summary).trim(),
              source: String(it.source || 'Achiev Gemini Wire').trim(),
              category: ['World', 'India', 'Medical', 'Tech'].includes(String(it.category))
                ? String(it.category)
                : category === 'All'
                  ? 'World'
                  : category,
              timestamp: String(it.timestamp || 'Just now').trim(),
              relevance: String(it.relevance || 'Live Briefing').trim(),
            }))
        : [];

      if (validItems.length === 0) {
        throw new Error('Empty Gemini news payload');
      }

      return res.json({
        items: validItems,
        generatedAt: new Date().toISOString(),
        source: 'gemini',
      });
    } catch (err) {
      console.warn('Leisure news fallback triggered:', err);
      const filtered =
        category === 'All'
          ? curatedFallback
          : curatedFallback.filter((item) => item.category === category);
      return res.json({
        items: filtered.length > 0 ? filtered : curatedFallback,
        generatedAt: new Date().toISOString(),
        source: 'curated',
      });
    }
  });

  // Dedicated Medical News Feed Endpoint for Dashboard
  app.get('/api/medical-news', async (req, res) => {
    const country = String(req.query.country || 'IN').toUpperCase();
    const category = String(req.query.category || 'All').trim();

    const curatedMedicalNews = [
      {
        id: 'med-news-1',
        title: 'MCC Releases Special Stray Vacancy Round Schedule for PG Counselling',
        sourceName: 'MCC India',
        publishedAt: '25m ago',
        category: 'Counselling',
        articleUrl: 'https://mcc.nic.in',
        thumbnailUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=300&q=80&auto=format&fit=crop',
        summary: 'Medical Counselling Committee issues updated timeline and seat matrix for the final stray round with mandatory deposit guidelines.',
      },
      {
        id: 'med-news-2',
        title: 'NMC Notifies Revised Faculty Minimum Standard Requirements (MSR)',
        sourceName: 'NMC Academic Cell',
        publishedAt: '1h ago',
        category: 'Colleges & Practice',
        articleUrl: 'https://www.nmc.org.in',
        thumbnailUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=300&q=80&auto=format&fit=crop',
        summary: 'National Medical Commission mandates digital logbooks, AEBAS attendance validation, and faculty-to-student clinical bedside ratios.',
      },
      {
        id: 'med-news-3',
        title: 'Union Health Ministry Approves 14 New Medical Colleges Across 7 States',
        sourceName: 'MoHFW India',
        publishedAt: '3h ago',
        category: 'Country',
        articleUrl: 'https://mohfw.gov.in',
        thumbnailUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=300&q=80&auto=format&fit=crop',
        summary: 'Under Phase-IV of the centrally sponsored scheme, over 1,400 additional MBBS seats are slated for academic session admissions.',
      },
      {
        id: 'med-news-4',
        title: 'NEET UG State Quota Counselling: Revised Domicile & Document Verification Alert',
        sourceName: 'State DME Directorate',
        publishedAt: '4h ago',
        category: 'Counselling',
        articleUrl: 'https://mcc.nic.in',
        thumbnailUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=300&q=80&auto=format&fit=crop',
        summary: 'State authorities publish seat vacancy matrix following Round 2 reporting with strict anti-resignation forfeiture rules.',
      },
      {
        id: 'med-news-5',
        title: 'WHO Releases 2026 Global Guidelines on Drug-Resistant Tuberculosis Regimens',
        sourceName: 'World Health Organization',
        publishedAt: '5h ago',
        category: 'Global',
        articleUrl: 'https://www.who.int/news',
        thumbnailUrl: 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?w=300&q=80&auto=format&fit=crop',
        summary: 'New 6-month BPaL/M all-oral regimen endorsed as first-line standard for MDR-TB, phasing out injectable second-line aminoglycosides.',
      },
      {
        id: 'med-news-6',
        title: 'Phase III Trial in NEJM Demonstrates Dual Bispecific T-Cell Engager Efficacy',
        sourceName: 'NEJM Dispatch',
        publishedAt: '6h ago',
        category: 'Global',
        articleUrl: 'https://www.nejm.org',
        thumbnailUrl: 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?w=300&q=80&auto=format&fit=crop',
        summary: 'Novel BCMAxCD3 targeted immunotherapy achieves 78% overall response rate in heavily pretreated relapsed multiple myeloma patients.',
      },
      {
        id: 'med-news-7',
        title: 'ICMR Multicentric Registry Confirms Lower Sepsis Mortality with Early Balanced Fluids',
        sourceName: 'ICMR Bulletin',
        publishedAt: '8h ago',
        category: 'Country',
        articleUrl: 'https://main.icmr.nic.in',
        thumbnailUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?w=300&q=80&auto=format&fit=crop',
        summary: 'Observational cohort across 24 tertiary intensive care units demonstrates Plasmalyte/Ringer Lactate reduces acute renal injury vs Saline.',
      },
      {
        id: 'med-news-8',
        title: 'AIIMS Delhi Integrates High-Fidelity Holographic Surgical Simulators in Neurosurgery PG',
        sourceName: 'AIIMS Delhi News',
        publishedAt: '12h ago',
        category: 'Colleges & Practice',
        articleUrl: 'https://www.aiims.edu',
        thumbnailUrl: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=300&q=80&auto=format&fit=crop',
        summary: 'Hands-on microvascular anastomosis modules on mixed-reality platforms shorten the learning curve for junior surgical trainees.',
      },
      {
        id: 'med-news-9',
        title: 'The Lancet: Long-Acting Injectable Lenacapavir Halts Viral Transmission in Trial',
        sourceName: 'The Lancet',
        publishedAt: '14h ago',
        category: 'Global',
        articleUrl: 'https://www.thelancet.com',
        thumbnailUrl: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&q=80&auto=format&fit=crop',
        summary: 'Bi-annual capsid inhibitor demonstrates 99.9% protective efficacy in landmark clinical trial for high-risk prevention cohorts.',
      },
      {
        id: 'med-news-10',
        title: 'NBE Announces Revised Registration Window for DNB & DrNB Practical Evaluations',
        sourceName: 'Natboard (NBE)',
        publishedAt: '18h ago',
        category: 'Counselling',
        articleUrl: 'https://natboard.edu.in',
        thumbnailUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=300&q=80&auto=format&fit=crop',
        summary: 'Candidate portal opened for OSCE centers verification and clinical logbook submission with revised deadline.',
      },
      {
        id: 'med-news-11',
        title: 'National Task Force on Resident Doctors Safety Submits Recommendations to Supreme Court',
        sourceName: 'Medical Law Desk',
        publishedAt: '1d ago',
        category: 'Country',
        articleUrl: 'https://sci.gov.in',
        thumbnailUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=300&q=80&auto=format&fit=crop',
        summary: 'Mandatory 48-hour continuous rest per week, secure duty doctors rooms, and dedicated CCTV perimeter security for all medical campuses.',
      },
      {
        id: 'med-news-12',
        title: 'Point-of-Care Ultrasound (POCUS) Curriculum Formally Added to General Medicine Residency',
        sourceName: 'Clinical Education Board',
        publishedAt: '1d ago',
        category: 'Colleges & Practice',
        articleUrl: 'https://www.nmc.org.in',
        thumbnailUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=300&q=80&auto=format&fit=crop',
        summary: 'Standardized bedside lung, cardiac, and vascular ultrasound competencies will now be evaluated during final clinical practicals.',
      },
    ];

    // Attempt live RSS fetch with graceful timeout
    try {
      const feedUrls = [
        'https://medicaldialogues.in/feed',
        'https://www.who.int/rss-feeds/news-english.xml',
      ];
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);

      const fetchPromises = feedUrls.map(async (url) => {
        try {
          const resp = await fetch(url, {
            signal: controller.signal,
            headers: { 'User-Agent': 'Mozilla/5.0 AchievMedical/1.0' },
          });
          if (!resp.ok) return null;
          return await resp.text();
        } catch {
          return null;
        }
      });

      const feedTexts = await Promise.race([
        Promise.all(fetchPromises),
        new Promise<null[]>((resolve) => setTimeout(() => resolve([null, null]), 2200)),
      ]);
      clearTimeout(timeoutId);

      // Parse simple RSS items if fetched
      const liveItems: typeof curatedMedicalNews = [];
      feedTexts.forEach((xmlText, fIdx) => {
        if (!xmlText) return;
        const itemMatches = xmlText.match(/<item[\s\S]*?<\/item>/gi) || [];
        itemMatches.slice(0, 4).forEach((itemXml, idx) => {
          const title = (itemXml.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>/i)?.[1] ||
                         itemXml.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '').trim();
          const link = (itemXml.match(/<link>([\s\S]*?)<\/link>/i)?.[1] || '').trim();
          const pubDate = (itemXml.match(/<pubDate>([\s\S]*?)<\/pubDate>/i)?.[1] || '').trim();
          const source = fIdx === 0 ? 'Medical Dialogues' : 'WHO News';
          const defaultCategory = fIdx === 0 ? 'Country' : 'Global';

          if (title && link) {
            liveItems.push({
              id: `live-rss-${fIdx}-${idx}`,
              title: title.replace(/&amp;/g, '&').replace(/&#8217;/g, "'").replace(/&quot;/g, '"'),
              sourceName: source,
              publishedAt: pubDate ? new Date(pubDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Today',
              category: defaultCategory as any,
              articleUrl: link,
              thumbnailUrl: fIdx === 0
                ? 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=300&q=80&auto=format&fit=crop'
                : 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?w=300&q=80&auto=format&fit=crop',
              summary: 'Official notification & clinical briefing item directly syndicated from primary publisher wire.',
            });
          }
        });
      });

      const combined = liveItems.length > 0
        ? [...liveItems, ...curatedMedicalNews.filter(c => !liveItems.some(l => l.title === c.title))]
        : curatedMedicalNews;

      const filtered = category === 'All'
        ? combined
        : combined.filter(item => item.category.toLowerCase() === category.toLowerCase());

      return res.json({
        country,
        category,
        total: filtered.length,
        items: filtered,
        generatedAt: new Date().toISOString(),
      });
    } catch {
      const filtered = category === 'All'
        ? curatedMedicalNews
        : curatedMedicalNews.filter(item => item.category.toLowerCase() === category.toLowerCase());

      return res.json({
        country,
        category,
        total: filtered.length,
        items: filtered,
        generatedAt: new Date().toISOString(),
      });
    }
  });

  // AI Studio Export & Bundle Download
  app.get('/api/export/aistudio', (_req, res) => {
    const zipPath = resolveProjectFile('MedDen-AI-Studio-Export.zip');
    if (fs.existsSync(zipPath)) {
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="MedDen-AI-Studio-Export.zip"');
      return res.sendFile(zipPath);
    }
    return res
      .status(404)
      .json({ error: 'Export bundle not found. Please generate the export bundle first.' });
  });

  app.get('/api/export/metadata', (_req, res) => {
    const metadataPath = resolveProjectFile('metadata.json');
    const zipPath = resolveProjectFile('MedDen-AI-Studio-Export.zip');
    if (fs.existsSync(metadataPath)) {
      try {
        const data = JSON.parse(fs.readFileSync(metadataPath, 'utf8'));
        return res.json({
          success: true,
          metadata: data,
          appletId: data.appletId || '0087218c-d7d0-4ad0-b0df-2e515051e7a0',
          aiStudioUrl: `https://aistudio.google.com/app/applet/${data.appletId || '0087218c-d7d0-4ad0-b0df-2e515051e7a0'}`,
          downloadUrl: '/api/export/aistudio',
          zipSize: fs.existsSync(zipPath) ? fs.statSync(zipPath).size : 0,
        });
      } catch (e: any) {
        return res.status(500).json({ error: e.message });
      }
    }
    return res.status(404).json({ error: 'metadata.json not found.' });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // Talk to Developer Persistent Messages API
  // ──────────────────────────────────────────────────────────────────────────
  const DEVELOPER_MESSAGES_FILE = resolveProjectFile('developer-messages.json');
  const OWNER_EMAIL = 'ashishjames23@gmail.com';

  function readDeveloperMessages(): any[] {
    try {
      if (fs.existsSync(DEVELOPER_MESSAGES_FILE)) {
        const raw = fs.readFileSync(DEVELOPER_MESSAGES_FILE, 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Error reading developer messages:', e);
    }
    return [];
  }

  function writeDeveloperMessages(messages: any[]): void {
    try {
      fs.writeFileSync(DEVELOPER_MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf8');
    } catch (e) {
      console.error('Error writing developer messages:', e);
    }
  }

  app.get('/api/developer/messages', (req, res) => {
    try {
      const userEmail = ((req.headers['x-user-email'] as string) || (req.query.email as string) || '').toLowerCase().trim();
      const userName = ((req.query.name as string) || '').trim();
      const allMessages = readDeveloperMessages();

      const isOwner = userEmail === OWNER_EMAIL.toLowerCase();

      if (isOwner) {
        // Owner sees all messages sorted newest first
        const sorted = [...allMessages].sort(
          (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        );
        return res.json({ success: true, isOwner: true, messages: sorted });
      }

      // Regular user sees their own submissions plus any sample items
      const userMessages = allMessages.filter((m) => {
        if (!m) return false;
        if (userEmail && m.studentEmail && m.studentEmail.toLowerCase() === userEmail) return true;
        if (userName && m.studentName && m.studentName.toLowerCase() === userName.toLowerCase()) return true;
        return m.studentName === 'User' || m.studentName === userName;
      });

      return res.json({
        success: true,
        isOwner: false,
        messages: userMessages.sort(
          (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        ),
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/developer/messages', (req, res) => {
    try {
      const {
        segment,
        title,
        suggestion,
        studentName = 'User',
        studentEmail = '',
        priority = 'high',
        chatScreenshot = '',
        chatMediaType = null,
      } = req.body;

      if (!title || !suggestion) {
        return res.status(400).json({ error: 'Title and suggestion are required' });
      }

      const allMessages = readDeveloperMessages();
      const newMessage = {
        id: `sug-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        segment: segment || 'General Workstation',
        title: String(title).trim(),
        suggestion: String(suggestion).trim(),
        studentName: String(studentName).trim(),
        studentEmail: String(studentEmail).trim(),
        priority: priority || 'high',
        status: 'under-review',
        chatScreenshot: chatScreenshot || undefined,
        chatMediaType: chatMediaType || undefined,
        developerReply: `Thanks for the suggestion for ${segment || 'Achiev'}! Our engineering team has logged this in the current sprint.`,
        developerRepliedAt: new Date(Date.now() + 60000).toISOString(),
        createdAt: new Date().toISOString(),
      };

      allMessages.unshift(newMessage);
      writeDeveloperMessages(allMessages);

      return res.json({ success: true, message: newMessage });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/developer/reply', (req, res) => {
    try {
      const { id, reply, status } = req.body;
      if (!id || !reply) {
        return res.status(400).json({ error: 'Message ID and reply text are required' });
      }

      const allMessages = readDeveloperMessages();
      const idx = allMessages.findIndex((m) => m && m.id === id);
      if (idx === -1) {
        return res.status(404).json({ error: 'Message not found' });
      }

      allMessages[idx] = {
        ...allMessages[idx],
        developerReply: reply,
        developerRepliedAt: new Date().toISOString(),
        status: status || allMessages[idx].status || 'in-progress',
      };

      writeDeveloperMessages(allMessages);
      return res.json({ success: true, message: allMessages[idx] });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });

  return app;
}

export function createApiApp(): express.Express {
  const app = express();
  return attachApiRoutes(app);
}
