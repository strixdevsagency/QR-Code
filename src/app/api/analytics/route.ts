import { NextResponse } from 'next/server';
import { getServerSupabase } from '@/services/supabaseServer';
import { getScanAnalyticsForUser } from '@/services/scanAnalytics';

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json(
      { isPro: false, error: 'Pro subscription required for 90-day visitor analytics.' },
      { status: 403 }
    );
  }

  const token = authHeader.slice(7).trim();
  const sb = getServerSupabase(authHeader);
  if (!sb || !token) {
    return NextResponse.json(
      { isPro: false, error: 'Pro subscription required for 90-day visitor analytics.' },
      { status: 403 }
    );
  }

  let verifiedUserId: string | null = null;
  try {
    const { data, error } = await sb.auth.getUser(token);
    if (!error && data?.user?.id) {
      verifiedUserId = data.user.id;
    }
  } catch {
    // invalid token
  }

  if (!verifiedUserId) {
    return NextResponse.json(
      { isPro: false, error: 'Pro subscription required for 90-day visitor analytics.' },
      { status: 403 }
    );
  }

  let isPro = false;
  try {
    const { data: profile } = await sb
      .from('profiles')
      .select('role, tier, tier_expires_at')
      .eq('id', verifiedUserId)
      .maybeSingle();

    if (profile) {
      const expired =
        profile.tier_expires_at && new Date(profile.tier_expires_at).getTime() < Date.now();
      isPro =
        profile.role === 'admin' ||
        (!expired && (profile.tier === 'pro' || profile.tier === 'enterprise'));
    }
  } catch {
    // ignore
  }

  if (!isPro) {
    return NextResponse.json(
      { isPro: false, error: 'Pro subscription required for 90-day visitor analytics.' },
      { status: 403 }
    );
  }

  const summary = await getScanAnalyticsForUser(verifiedUserId, 90);
  return NextResponse.json({ success: true, isPro: true, analytics: summary });
}
