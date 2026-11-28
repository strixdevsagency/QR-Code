import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

/**
 * Creates a server-side Supabase client that can read the caller's profile:
 * 1. Uses SUPABASE_SERVICE_ROLE_KEY if configured (server-only).
 * 2. Otherwise forwards the caller's Authorization Bearer JWT so RLS auth.uid() succeeds.
 */
export function getServerSupabase(authHeader?: string | null): SupabaseClient | null {
  if (!supabaseUrl || (!supabaseAnonKey && !serviceRoleKey)) {
    return null;
  }

  if (serviceRoleKey) {
    return createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  if (authHeader && authHeader.startsWith('Bearer ')) {
    return createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export interface VerifiedUser {
  id: string;
  email: string | null;
}

/**
 * Validates the caller's Authorization Bearer JWT and returns the verified identity.
 * Returns null when the header is missing, malformed, or the token is invalid/expired.
 */
export async function resolveVerifiedUser(authHeader?: string | null): Promise<VerifiedUser | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;

  const sb = getServerSupabase(authHeader);
  if (!sb) return null;

  try {
    const { data, error } = await sb.auth.getUser(token);
    if (!error && data?.user?.id) {
      return { id: data.user.id, email: data.user.email ?? null };
    }
  } catch {
    // Invalid or expired JWT
  }
  return null;
}
