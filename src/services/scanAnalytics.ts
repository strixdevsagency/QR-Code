import { supabase, isSupabaseConfigured } from './supabase';

export interface ScanEventRecord {
  id: string;
  codeId: string;
  userId?: string | null;
  country: string;
  deviceType: string;
  os: string;
  browser: string;
  createdAt: string;
}

export interface ScanAnalyticsSummary {
  totalScans90d: number;
  dailyCounts: { date: string; count: number }[];
  countries: { name: string; count: number }[];
  devices: { name: string; count: number }[];
  osBreakdown: { name: string; count: number }[];
  recentEvents: ScanEventRecord[];
}

declare global {
  // eslint-disable-next-line no-var
  var __strix_scan_events__: ScanEventRecord[] | undefined;
}

const memoryEvents: ScanEventRecord[] = global.__strix_scan_events__ || [];
if (process.env.NODE_ENV !== 'production') {
  global.__strix_scan_events__ = memoryEvents;
}

export function parseUserAgent(ua: string): { deviceType: string; os: string; browser: string } {
  const s = ua || '';
  const isTablet = /iPad|Tablet|PlayBook|Silk/i.test(s);
  const isMobile = !isTablet && /Mobile|Android|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(s);
  const deviceType = isTablet ? 'Tablet' : isMobile ? 'Mobile' : 'Desktop';

  let os = 'Other';
  if (/iPhone|iPad|iPod/i.test(s)) os = 'iOS';
  else if (/Android/i.test(s)) os = 'Android';
  else if (/Windows/i.test(s)) os = 'Windows';
  else if (/Mac OS X|Macintosh/i.test(s)) os = 'macOS';
  else if (/Linux/i.test(s)) os = 'Linux';

  let browser = 'Other';
  if (/Edg\//i.test(s)) browser = 'Edge';
  else if (/Chrome\//i.test(s) && !/Chromium/i.test(s)) browser = 'Chrome';
  else if (/Safari\//i.test(s) && !/Chrome/i.test(s)) browser = 'Safari';
  else if (/Firefox\//i.test(s)) browser = 'Firefox';

  return { deviceType, os, browser };
}

export function extractCountry(headers: Headers): string {
  const code =
    headers.get('x-vercel-ip-country') ||
    headers.get('cf-ipcountry') ||
    headers.get('x-country-code') ||
    '';
  return code && code !== 'XX' ? code.toUpperCase() : 'Direct / Local';
}

export async function recordScanEvent(params: {
  codeId: string;
  userId?: string | null;
  headers: Headers;
}): Promise<void> {
  const ua = params.headers.get('user-agent') || '';
  const { deviceType, os, browser } = parseUserAgent(ua);
  const country = extractCountry(params.headers);
  const event: ScanEventRecord = {
    id: `scn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    codeId: params.codeId,
    userId: params.userId || null,
    country,
    deviceType,
    os,
    browser,
    createdAt: new Date().toISOString(),
  };

  memoryEvents.unshift(event);
  if (memoryEvents.length > 5000) memoryEvents.length = 5000;

  if (isSupabaseConfigured() && supabase) {
    try {
      await supabase.from('scan_events').insert({
        id: event.id,
        code_id: event.codeId,
        user_id: event.userId,
        country: event.country,
        device_type: event.deviceType,
        os: event.os,
        browser: event.browser,
        created_at: event.createdAt,
      });
    } catch {
      // Non-fatal if table migration is pending
    }
  }
}

function tally(items: string[]): { name: string; count: number }[] {
  const map = new Map<string, number>();
  for (const item of items) {
    map.set(item, (map.get(item) || 0) + 1);
  }
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export async function getScanAnalyticsForUser(
  userId: string,
  days = 90
): Promise<ScanAnalyticsSummary> {
  const cutoff = new Date(Date.now() - days * 86400000);
  const cutoffIso = cutoff.toISOString();
  let events: ScanEventRecord[] = [];

  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('scan_events')
        .select('*')
        .eq('user_id', userId)
        .gte('created_at', cutoffIso)
        .order('created_at', { ascending: false })
        .limit(2000);

      if (!error && data) {
        events = data.map((row: any) => ({
          id: row.id,
          codeId: row.code_id,
          userId: row.user_id,
          country: row.country || 'Unknown',
          deviceType: row.device_type || 'Desktop',
          os: row.os || 'Unknown',
          browser: row.browser || 'Unknown',
          createdAt: row.created_at,
        }));
      }
    } catch {
      // Fallback to memoryEvents
    }
  }

  if (events.length === 0) {
    events = memoryEvents.filter(
      (e) => e.userId === userId && e.createdAt >= cutoffIso
    );
  }

  const dayMap = new Map<string, number>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    dayMap.set(d, 0);
  }
  for (const e of events) {
    const d = e.createdAt.slice(0, 10);
    if (dayMap.has(d)) dayMap.set(d, (dayMap.get(d) || 0) + 1);
  }

  return {
    totalScans90d: events.length,
    dailyCounts: Array.from(dayMap.entries()).map(([date, count]) => ({ date, count })),
    countries: tally(events.map((e) => e.country)).slice(0, 8),
    devices: tally(events.map((e) => e.deviceType)),
    osBreakdown: tally(events.map((e) => e.os)).slice(0, 6),
    recentEvents: events.slice(0, 20),
  };
}
