import React, { useEffect, useState } from 'react';
import { Globe, Smartphone, Activity, Lock, Sparkles, Clock } from 'lucide-react';
import type { ScanAnalyticsSummary } from '../../services/scanAnalytics';
import { supabase } from '../../services/supabase';
import { Button } from '../ui/Button';

interface ProScanAnalyticsProps {
  userId?: string;
  isPro: boolean;
  onOpenPricing?: () => void;
}

export const ProScanAnalytics: React.FC<ProScanAnalyticsProps> = ({
  userId,
  isPro,
  onOpenPricing,
}) => {
  const [data, setData] = useState<ScanAnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isPro || !userId) return;
    let active = true;
    setLoading(true);
    (async () => {
      try {
        const headers: Record<string, string> = {};
        if (supabase) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;
        }
        const res = await fetch(`/api/analytics?userId=${encodeURIComponent(userId)}`, { headers });
        const json = res.ok ? await res.json() : null;
        if (active && json?.analytics) {
          setData(json.analytics);
        }
      } catch {
        // ignore
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [userId, isPro]);

  if (!isPro) {
    return (
      <div className="p-6 rounded-2xl bg-zinc-900/60 border border-[#38bdf8]/25 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#38bdf8]/10 border border-[#38bdf8]/20 flex items-center justify-center text-[#38bdf8] shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">
              90-Day Visitor Analytics (Country, Device & Charts)
            </h4>
            <p className="text-xs text-zinc-400">
              Upgrade to Strix Pro to unlock 90-day scan charts, country breakdowns, and device OS telemetry.
            </p>
          </div>
        </div>
        {onOpenPricing && (
          <Button variant="primary" size="sm" onClick={onOpenPricing} className="gap-1.5 shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Upgrade to Pro</span>
          </Button>
        )}
      </div>
    );
  }

  if (loading && !data) {
    return (
      <div className="p-8 rounded-2xl bg-zinc-900/60 border border-white/[0.08] text-center text-xs text-zinc-400">
        Loading 90-day scan telemetry...
      </div>
    );
  }

  const daily = data?.dailyCounts || [];
  const maxDay = Math.max(1, ...daily.map((d) => d.count));

  return (
    <div className="space-y-6">
      {/* 90-Day Scan Chart */}
      <div className="p-6 rounded-2xl bg-zinc-900/60 border border-white/[0.08] space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#38bdf8]" />
            90-Day Scan Activity
          </h3>
          <span className="text-xs font-mono text-[#38bdf8] font-semibold">
            {data?.totalScans90d || 0} scans (90d)
          </span>
        </div>

        <div className="h-32 flex items-end gap-[2px] pt-2">
          {daily.map((d) => {
            const pct = Math.max(4, Math.round((d.count / maxDay) * 100));
            return (
              <div
                key={d.date}
                title={`${d.date}: ${d.count} scans`}
                className={`flex-1 rounded-t transition-all ${
                  d.count > 0 ? 'bg-[#38bdf8] hover:bg-sky-300' : 'bg-zinc-800/60'
                }`}
                style={{ height: `${d.count > 0 ? pct : 4}%` }}
              />
            );
          })}
        </div>
        <div className="flex justify-between text-[10px] font-mono text-zinc-500">
          <span>90 days ago</span>
          <span>Today</span>
        </div>
      </div>

      {/* Country & Device Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-zinc-900/60 border border-white/[0.08] space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Globe className="w-4 h-4 text-emerald-400" />
            Top Countries
          </h3>
          {data && data.countries.length > 0 ? (
            <div className="space-y-2.5">
              {data.countries.map((c) => (
                <div key={c.name} className="flex items-center justify-between text-xs">
                  <span className="text-zinc-300 font-medium">{c.name}</span>
                  <span className="font-mono text-white font-semibold">{c.count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-zinc-500">No country telemetry recorded yet.</p>
          )}
        </div>

        <div className="p-6 rounded-2xl bg-zinc-900/60 border border-white/[0.08] space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-indigo-400" />
            Devices & OS
          </h3>
          {data && data.devices.length > 0 ? (
            <div className="space-y-2.5">
              {data.devices.map((d) => (
                <div key={d.name} className="flex items-center justify-between text-xs">
                  <span className="text-zinc-300 font-medium">{d.name}</span>
                  <span className="font-mono text-white font-semibold">{d.count}</span>
                </div>
              ))}
              {data.osBreakdown.length > 0 && (
                <div className="pt-2 border-t border-white/[0.06] flex flex-wrap gap-2">
                  {data.osBreakdown.map((o) => (
                    <span
                      key={o.name}
                      className="px-2 py-0.5 rounded-md bg-zinc-950 border border-white/[0.08] text-[11px] text-zinc-300 font-mono"
                    >
                      {o.name}: {o.count}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-zinc-500">No device telemetry recorded yet.</p>
          )}
        </div>
      </div>

      {/* Recent Scan Log */}
      {data && data.recentEvents.length > 0 && (
        <div className="p-6 rounded-2xl bg-zinc-900/60 border border-white/[0.08] space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400" />
            Recent Visitor Scans
          </h3>
          <div className="divide-y divide-white/[0.05] text-xs">
            {data.recentEvents.slice(0, 10).map((ev) => (
              <div key={ev.id} className="py-2 flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-zinc-300">{ev.codeId}</span>
                <span className="text-zinc-400">
                  {ev.country} · {ev.deviceType} ({ev.os} / {ev.browser})
                </span>
                <span className="text-zinc-500 font-mono text-[11px]">
                  {new Date(ev.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
