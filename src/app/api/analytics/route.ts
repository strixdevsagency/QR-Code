import { NextResponse } from 'next/server';
import { getServerSupabase } from '@/services/supabaseServer';
import { getScanAnalyticsForUser } from '@/services/scanAnalytics';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');
  const authHeader = request.headers.get('authorization');

  if (!userId) {
    return NextResponse.json({ error: 'Missing userId.' }, { status: 400 });
  }

  let isPro = false;
  const sb = getServerSupabase(authHeader);
  if (sb) {
    try {
      const { data: profile } = await sb
        .from('profiles')
        .select('role, tier, tier_expires_at')
        .eq('id', userId)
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
  }

  if (!isPro) {
    return NextResponse.json(
      { isPro: false, error: 'Pro subscription required for 90-day visitor analytics.' },
      { status: 403 }
    );
  }

  const summary = await getScanAnalyticsForUser(userId, 90);
  return NextResponse.json({ success: true, isPro: true, analytics: summary });
}
