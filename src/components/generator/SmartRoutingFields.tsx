import React from 'react';
import { GitBranch, Lock } from 'lucide-react';
import { playTactileClick } from '../../utils/audioFeedback';
import type { SmartRouteConfig } from '../../types';

interface SmartRoutingFieldsProps {
  smartRouting: SmartRouteConfig;
  setSmartRouting: (val: SmartRouteConfig) => void;
  isPro: boolean;
  onOpenPricing?: () => void;
}

export const SmartRoutingFields: React.FC<SmartRoutingFieldsProps> = ({
  smartRouting,
  setSmartRouting,
  isPro,
  onOpenPricing,
}) => {
  const handleToggle = (checked: boolean) => {
    playTactileClick();
    if (!isPro && checked) {
      onOpenPricing?.();
      return;
    }
    setSmartRouting({ ...smartRouting, enabled: checked });
  };

  return (
    <div className="pt-3 border-t border-white/[0.08] space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={smartRouting.enabled}
            onChange={(e) => handleToggle(e.target.checked)}
            className="w-4 h-4 rounded border-zinc-700 bg-zinc-900 text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0 cursor-pointer"
          />
          <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
            <GitBranch className="w-3.5 h-3.5 text-[#38bdf8]" />
            Smart Conditional Routing (iOS / Android / Time)
          </span>
        </label>
        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-[#38bdf8]/10 text-[#38bdf8] font-bold flex items-center gap-1">
          {!isPro && <Lock className="w-2.5 h-2.5" />}
          Pro
        </span>
      </div>

      {smartRouting.enabled && (
        <div className="pl-6 space-y-2.5 animate-fadeIn">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">iOS Destination URL</label>
              <input
                type="url"
                value={smartRouting.iosUrl || ''}
                onChange={(e) => setSmartRouting({ ...smartRouting, iosUrl: e.target.value })}
                placeholder="https://apps.apple.com/..."
                className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#38bdf8]"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Android Destination URL</label>
              <input
                type="url"
                value={smartRouting.androidUrl || ''}
                onChange={(e) => setSmartRouting({ ...smartRouting, androidUrl: e.target.value })}
                placeholder="https://play.google.com/..."
                className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#38bdf8]"
              />
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-zinc-900/60 border border-white/[0.06] space-y-2">
            <label className="flex items-center gap-2 cursor-pointer text-[11px] text-zinc-300 font-medium">
              <input
                type="checkbox"
                checked={Boolean(smartRouting.timeScheduled)}
                onChange={(e) =>
                  setSmartRouting({ ...smartRouting, timeScheduled: e.target.checked })
                }
                className="w-3.5 h-3.5 rounded border-zinc-700 bg-zinc-900 text-[#38bdf8] cursor-pointer"
              />
              <span>Enable Time-Scheduled Redirect Window</span>
            </label>

            {smartRouting.timeScheduled && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="url"
                  value={smartRouting.scheduleUrl || ''}
                  onChange={(e) => setSmartRouting({ ...smartRouting, scheduleUrl: e.target.value })}
                  placeholder="Scheduled URL"
                  className="sm:col-span-3 px-3 py-1.5 rounded-lg bg-zinc-950 border border-white/[0.1] text-white text-xs focus:outline-none focus:border-[#38bdf8]"
                />
                <input
                  type="time"
                  value={smartRouting.timeStart || '09:00'}
                  onChange={(e) => setSmartRouting({ ...smartRouting, timeStart: e.target.value })}
                  className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-white/[0.1] text-white text-xs"
                />
                <input
                  type="time"
                  value={smartRouting.timeEnd || '17:00'}
                  onChange={(e) => setSmartRouting({ ...smartRouting, timeEnd: e.target.value })}
                  className="px-2.5 py-1.5 rounded-lg bg-zinc-950 border border-white/[0.1] text-white text-xs"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
