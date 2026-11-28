import { NextResponse } from 'next/server';
import { checkRateLimit, sanitizeText, validateRedirectUrl } from '@/utils/security';
import { fetchQRCode, registerQRCode } from '@/services/qrRegistry';
import { getServerSupabase } from '@/services/supabaseServer';
import { getDynamicQRUrl } from '@/utils/url';
import type { SavedQRCode } from '@/types';

declare global {
  // eslint-disable-next-line no-var
  var __strix_guest_dynamic__: Map<string, string[]> | undefined;
}

const guestDynamicByIp: Map<string, string[]> =
  global.__strix_guest_dynamic__ || new Map<string, string[]>();
if (process.env.NODE_ENV !== 'production') {
  global.__strix_guest_dynamic__ = guestDynamicByIp;
}

function isDynamicConfigActive(cfg?: SavedQRCode['dynamicConfig']): boolean {
  if (!cfg) return false;
  if (cfg.isRevoked || cfg.isBurned) return false;
  if (cfg.mode === 'one_time' && (cfg.currentScans || 0) >= (cfg.maxScans || 1)) return false;
  if (cfg.mode === 'time_limited' && cfg.expiresAt && Date.now() > new Date(cfg.expiresAt).getTime()) {
    return false;
  }
  return true;
}

async function resolveVerifiedUserId(authHeader?: string | null): Promise<string | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const sb = getServerSupabase(authHeader);
  if (!sb) return null;

  try {
    const { data, error } = await sb.auth.getUser(token);
    if (!error && data?.user?.id) {
      return data.user.id;
    }
  } catch {
    // Invalid or expired JWT
  }
  return null;
}

async function getProfileTierStatus(
  userId?: string | null,
  authHeader?: string | null
): Promise<{ isPro: boolean }> {
  if (!userId) return { isPro: false };
  const sb = getServerSupabase(authHeader);
  if (sb) {
    try {
      const { data: profile } = await sb
        .from('profiles')
        .select('role, tier, tier_expires_at')
        .eq('id', userId)
        .maybeSingle();

      if (profile) {
        if (profile.role === 'admin') return { isPro: true };
        if (profile.tier === 'pro' || profile.tier === 'enterprise') {
          if (profile.tier_expires_at && new Date(profile.tier_expires_at).getTime() < Date.now()) {
            return { isPro: false };
          }
          return { isPro: true };
        }
      }
    } catch {
      // Fallback
    }
  }
  return { isPro: false };
}

async function countActiveUserDynamicQRs(
  userId: string,
  authHeader?: string | null
): Promise<number> {
  const sb = getServerSupabase(authHeader);
  if (sb) {
    try {
      const { data, error } = await sb
        .from('qr_codes')
        .select('dynamic_config')
        .eq('user_id', userId)
        .eq('is_dynamic', true);

      if (!error && Array.isArray(data)) {
        return data.filter((row: any) => isDynamicConfigActive(row.dynamic_config)).length;
      }
    } catch {
      // ignore
    }
  }
  return 0;
}

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  const verifiedUserId = await resolveVerifiedUserId(authHeader);

  if (!verifiedUserId) {
    return NextResponse.json({ success: true, qrs: [] });
  }

  let list: SavedQRCode[] = [];
  const sb = getServerSupabase(authHeader);
  if (sb) {
    try {
      const { data, error } = await sb
        .from('qr_codes')
        .select('*')
        .eq('user_id', verifiedUserId)
        .order('created_at', { ascending: false });

      if (!error && data) {
        list = data.map((d: any) => ({
          id: d.id,
          userId: d.user_id,
          title: d.title,
          qrType: d.qr_type,
          payload: d.payload,
          design: d.design,
          downloadCount: d.download_count || 0,
          createdAt: d.created_at,
          isDynamic: Boolean(d.is_dynamic),
          dynamicConfig: d.dynamic_config,
        }));
      }
    } catch {
      // ignore
    }
  }

  const sanitized = list.map((q) => ({
    ...q,
    dynamicConfig: q.dynamicConfig ? { ...q.dynamicConfig, pinCode: undefined } : undefined,
  }));

  return NextResponse.json({ success: true, qrs: sanitized });
}

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1';
  const authHeader = request.headers.get('authorization');
  const { allowed, resetInSeconds } = checkRateLimit(`qr_create:${ip}`, {
    limit: 60,
    windowSeconds: 60,
  });

  if (!allowed) {
    return NextResponse.json(
      { error: `Too many QR operations. Try again in ${resetInSeconds} seconds.` },
      { status: 429 }
    );
  }

  try {
    const data = await request.json();
    const isDynamic = Boolean(data.isDynamic);
    const verifiedUserId = await resolveVerifiedUserId(authHeader);
    const isGuest = !verifiedUserId;
    const effectiveUserId = verifiedUserId || 'guest';

    if (isDynamic) {
      if (isGuest) {
        const existingGuestIds = guestDynamicByIp.get(ip) || [];
        let activeGuestCount = 0;
        const stillActiveIds: string[] = [];
        for (const gid of existingGuestIds) {
          const rec = await fetchQRCode(gid);
          if (rec && isDynamicConfigActive(rec.dynamicConfig)) {
            activeGuestCount++;
            stillActiveIds.push(gid);
          }
        }
        guestDynamicByIp.set(ip, stillActiveIds);
        if (activeGuestCount >= 3) {
          return NextResponse.json(
            { error: 'Guest users are limited to 3 active dynamic QR codes. Sign in or upgrade to Pro.' },
            { status: 403 }
          );
        }
      } else {
        const { isPro } = await getProfileTierStatus(verifiedUserId, authHeader);
        if (!isPro) {
          const activeDynamicCount = await countActiveUserDynamicQRs(verifiedUserId, authHeader);
          if (activeDynamicCount >= 3) {
            return NextResponse.json(
              { error: 'Free tier is limited to 3 active dynamic QR codes. Expired or burned codes release a slot, or upgrade to Pro.' },
              { status: 403 }
            );
          }
        }
      }

      if (data.dynamicConfig?.destinationType === 'url') {
        const safety = validateRedirectUrl(data.dynamicConfig.destinationPayload);
        if (!safety.safe) {
          return NextResponse.json(
            { error: `Dynamic destination blocked: ${safety.reason}` },
            { status: 400 }
          );
        }
      }
    }

    const newQR: SavedQRCode = {
      id: data.id || `sqr_${Date.now()}`,
      userId: effectiveUserId,
      title: sanitizeText(data.title || 'Untitled QR', 100),
      qrType: data.qrType || 'url',
      payload: data.payload || '',
      design: data.design,
      downloadCount: 0,
      createdAt: new Date().toISOString(),
      isDynamic,
      dynamicConfig: data.dynamicConfig,
    };

    if (newQR.isDynamic) {
      newQR.payload = getDynamicQRUrl(newQR.id);
      if (isGuest) {
        const list = guestDynamicByIp.get(ip) || [];
        list.push(newQR.id);
        guestDynamicByIp.set(ip, list);
      }
    }

    await registerQRCode(newQR);
    return NextResponse.json({ success: true, qr: newQR });
  } catch {
    return NextResponse.json({ error: 'Failed to save QR' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    const verifiedUserId = await resolveVerifiedUserId(authHeader);
    if (!verifiedUserId) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const body = await request.json();
    const { id, destinationPayload, isRevoked, pinProtected, pinCode, smartRouting } = body;

    if (!id) {
      return NextResponse.json({ error: 'Missing QR code id.' }, { status: 400 });
    }

    const existing = await fetchQRCode(id);
    if (!existing) {
      return NextResponse.json({ error: 'QR code not found.' }, { status: 404 });
    }

    if (existing.userId !== verifiedUserId) {
      const sb = getServerSupabase(authHeader);
      let isAdmin = false;
      if (sb) {
        const { data: profile } = await sb
          .from('profiles')
          .select('role')
          .eq('id', verifiedUserId)
          .maybeSingle();
        isAdmin = profile?.role === 'admin';
      }
      if (!isAdmin) {
        return NextResponse.json({ error: 'Unauthorized.' }, { status: 403 });
      }
    }

    const currentCfg = existing.dynamicConfig;
    if (!existing.isDynamic || !currentCfg) {
      return NextResponse.json({ error: 'Only dynamic QR codes can be edited.' }, { status: 400 });
    }

    if (typeof destinationPayload === 'string' && destinationPayload.trim()) {
      if (currentCfg.destinationType === 'url' || destinationPayload.startsWith('http')) {
        const safety = validateRedirectUrl(destinationPayload.trim());
        if (!safety.safe) {
          return NextResponse.json({ error: `Destination blocked: ${safety.reason}` }, { status: 400 });
        }
      }
    }

    const updatedQR: SavedQRCode = {
      ...existing,
      dynamicConfig: {
        ...currentCfg,
        destinationPayload:
          typeof destinationPayload === 'string' && destinationPayload.trim()
            ? destinationPayload.trim()
            : currentCfg.destinationPayload,
        isRevoked: typeof isRevoked === 'boolean' ? isRevoked : currentCfg.isRevoked,
        pinProtected: typeof pinProtected === 'boolean' ? pinProtected : currentCfg.pinProtected,
        pinCode:
          pinProtected === false
            ? undefined
            : typeof pinCode === 'string' && pinCode.trim()
            ? pinCode.trim()
            : currentCfg.pinCode,
        smartRouting: smartRouting !== undefined ? smartRouting : currentCfg.smartRouting,
      },
    };

    await registerQRCode(updatedQR);
    return NextResponse.json({
      success: true,
      qr: {
        ...updatedQR,
        dynamicConfig: updatedQR.dynamicConfig
          ? { ...updatedQR.dynamicConfig, pinCode: undefined }
          : undefined,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Failed to update dynamic QR' }, { status: 500 });
  }
}
