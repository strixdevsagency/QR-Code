import { NextResponse } from 'next/server';
import { checkRateLimit } from '@/utils/security';
import { supabase, isSupabaseConfigured } from '@/services/supabase';
import { resolveVerifiedUser } from '@/services/supabaseServer';

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1';
  const { allowed, resetInSeconds } = checkRateLimit(`license_redeem:${ip}`, {
    limit: 15,
    windowSeconds: 60,
  });

  if (!allowed) {
    return NextResponse.json(
      { error: `Too many redemption attempts. Try again in ${resetInSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const rawCode = String(body.code || '').trim().toUpperCase();

    if (!rawCode) {
      return NextResponse.json({ error: 'License key is required.' }, { status: 400 });
    }

    if (!isSupabaseConfigured() || !supabase) {
      return NextResponse.json(
        { error: 'Cloud license database is not configured.' },
        { status: 503 }
      );
    }

    // Redemption requires a verified session — identity comes from the JWT only,
    // never from the request body, so seats can only be bound to real accounts.
    const verifiedUser = await resolveVerifiedUser(request.headers.get('authorization'));
    if (!verifiedUser) {
      return NextResponse.json(
        { error: 'Please sign in to redeem a license key.' },
        { status: 401 }
      );
    }

    const { data, error } = await supabase.rpc('redeem_license_code', {
      p_code: rawCode,
      p_user_id: verifiedUser.id,
      p_email: verifiedUser.email,
    });

    if (error) {
      return NextResponse.json(
        { error: error.message || 'License redemption failed.' },
        { status: 500 }
      );
    }

    if (!data || !data.success) {
      return NextResponse.json(
        { error: data?.error || 'Invalid or inactive license key.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      tier: data.tier || 'pro',
      durationDays: data.durationDays || 0,
      tierExpiresAt: data.tierExpiresAt || null,
      isTeamCode: Boolean(data.isTeam),
      remainingUses: Number(data.remaining ?? 0),
    });
  } catch {
    return NextResponse.json({ error: 'Failed to redeem license key.' }, { status: 500 });
  }
}
