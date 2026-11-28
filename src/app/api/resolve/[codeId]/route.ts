import { NextResponse } from 'next/server';
import { checkRateLimit } from '@/utils/security';
import { resolveDynamicQR } from '@/services/qrRegistry';
import { recordScanEvent } from '@/services/scanAnalytics';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ codeId: string }> }
) {
  // 0. API Rate Limiting (120 requests/minute per IP)
  const clientIp = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1';
  const { allowed, resetInSeconds } = checkRateLimit(`resolver:${clientIp}`, {
    limit: 120,
    windowSeconds: 60,
  });

  if (!allowed) {
    return NextResponse.json(
      { error: `Too many scan requests. Rate limited for ${resetInSeconds}s.` },
      { status: 429, headers: { 'Retry-After': String(resetInSeconds) } }
    );
  }

  const { codeId } = await params;
  const url = new URL(request.url);
  const enteredPin = url.searchParams.get('pin') || undefined;
  const userAgent = request.headers.get('user-agent') || undefined;

  // Resolve real dynamic QR code from Cloud Registry & Supabase
  const result = await resolveDynamicQR(codeId, {
    pin: enteredPin,
    userAgent,
  });

  if (result.status === 'success') {
    await recordScanEvent({
      codeId,
      userId: result.record?.userId,
      headers: request.headers,
    });
  }

  if (result.status === 'not_found') {
    return NextResponse.json(
      { status: 'not_found' },
      {
        status: 404,
        headers: { 'Cache-Control': 'no-store, max-age=0' },
      }
    );
  }

  if (result.status === 'blocked') {
    return NextResponse.json(
      { status: 'blocked', error: result.error || 'Destination blocked' },
      {
        status: 400,
        headers: { 'Cache-Control': 'no-store, max-age=0' },
      }
    );
  }

  // Security: Never leak the destination payload or PIN code on 403 pin_required!
  if (result.status === 'pin_required') {
    return NextResponse.json(
      {
        status: 'pin_required',
        title: result.record?.title || 'PIN Protected QR Code',
        requiresPin: true,
      },
      {
        status: 403,
        headers: {
          'Cache-Control': 'private, no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
        },
      }
    );
  }

  // Safe sanitized record output — never send raw pinCode to client even on success
  const sanitizedRecord = result.record
    ? {
        ...result.record,
        dynamicConfig: result.record.dynamicConfig
          ? {
              ...result.record.dynamicConfig,
              pinCode: undefined,
            }
          : undefined,
      }
    : undefined;

  return NextResponse.json(
    {
      ...result,
      record: sanitizedRecord,
    },
    {
      headers: {
        'Cache-Control': 'private, no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
      },
    }
  );
}
