import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/services/supabaseServer';

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || '';
    const body = await req.json().catch(() => ({}));
    const targetEmail = (body.email || '').trim().toLowerCase();
    const targetId = body.id;

    const sb = getServerSupabase(authHeader);
    if (!sb) {
      return NextResponse.json({
        verified: false,
        error: 'Supabase credentials not configured on server',
      }, { status: 500 });
    }

    let queryId = '';
    let queryEmail = '';

    if (token) {
      const { data: { user: sbUser }, error: tokenErr } = await sb.auth.getUser(token);
      if (tokenErr || !sbUser) {
        return NextResponse.json({
          verified: false,
          error: 'Unauthorized: Invalid or expired session token',
        }, { status: 401 });
      }
      queryId = sbUser.id;
      queryEmail = (sbUser.email || '').toLowerCase().trim();
    } else if (process.env.NODE_ENV !== 'production' && targetId && targetEmail) {
      // In local dev/test environment without token, verify with target credentials
      queryId = targetId;
      queryEmail = targetEmail;
    } else {
      return NextResponse.json({
        verified: false,
        error: 'Unauthorized: Missing valid session token',
      }, { status: 401 });
    }

    // 2. Fetch authoritative profile from PostgreSQL public.profiles
    const { data: profiles, error } = await sb
      .from('profiles')
      .select('*')
      .eq('id', queryId);

    if (error || !profiles || profiles.length === 0) {
      return NextResponse.json({
        verified: Boolean(queryId),
        user: {
          id: queryId,
          email: queryEmail,
          role: 'user',
          tier: 'free',
        },
      });
    }

    const profile = profiles.find((p: any) => p.id === queryId) || profiles[0];

    return NextResponse.json({
      verified: true,
      user: {
        id: profile.id,
        email: profile.email,
        name: profile.name,
        role: profile.role || 'user',
        tier: profile.tier || 'free',
        tierExpiresAt: profile.tier_expires_at || null,
        avatarUrl: profile.avatar_url,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ verified: false, error: err.message }, { status: 500 });
  }
}
