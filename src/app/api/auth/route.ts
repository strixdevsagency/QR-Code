import { NextResponse } from 'next/server';

/**
 * Direct API authentication registration is disabled.
 * All user authentication is handled securely via Supabase Auth.
 */
export async function POST() {
  return NextResponse.json(
    { error: 'Endpoint deprecated. Authentication is managed via Supabase Auth.' },
    { status: 405 }
  );
}

export async function GET() {
  return NextResponse.json(
    { error: 'Endpoint deprecated. Authentication is managed via Supabase Auth.' },
    { status: 405 }
  );
}

