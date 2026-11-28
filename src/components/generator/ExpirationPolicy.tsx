import React from 'react';
import { ShieldCheck, Zap, Clock, Check, Lock } from 'lucide-react';
import { playTactileClick } from '../../utils/audioFeedback';
import type { ExpiryMode, SmartRouteConfig } from '../../types';
import { SmartRoutingFields } from './SmartRoutingFields';
import { useAuth } from '../../context/AuthContext';

interface ExpirationPolicyProps {
  expiryMode: ExpiryMode;
  setExpiryMode: (mode: ExpiryMode) => void;
  timeLimitPreset: string;
  setTimeLimitPreset: (val: string) => void;
  pinProtected?: boolean;
  setPinProtected?: (val: boolean) => void;
  pinCode?: string;
  setPinCode?: (val: string) => void;
  smartRouting?: SmartRouteConfig;
  setSmartRouting?: (val: SmartRouteConfig) => void;
  onOpenPricing?: () => void;
}

export const ExpirationPolicy: React.FC<ExpirationPolicyProps> = ({
  expiryMode,
  setExpiryMode,
  timeLimitPreset,
  setTimeLimitPreset,
  pinProtected = false,
  setPinProtected,
  pinCode = '',
  setPinCode,
  smartRouting,
  setSmartRouting,
  onOpenPricing,
}) => {
  const { user, isAdmin } = useAuth();
  const isPro = isAdmin || user?.tier === 'pro' || user?.tier === 'enterprise';
  const presets = [
    { id: '10m', label: '10 Mins' },
    { id: '1h', label: '1 Hour' },
    { id: '24h', label: '24 Hours' },
    { id: '7d', label: '7 Days' },
    { id: '30d', label: '30 Days' },
  ];

  return (
    <div className="p-4 rounded-2xl bg-zinc-950/60 border border-white/[0.08] space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">
          Security & Expiration Policy
        </label>
        <span className="text-[11px] font-medium text-[#38bdf8] bg-[#38bdf8]/10 px-2.5 py-0.5 rounded-full border border-[#38bdf8]/20 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8]" />
          Client Encoded
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => {
            playTactileClick();
            setExpiryMode('lifetime');
          }}
          className={`p-3.5 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer active:scale-[0.98] hover:-translate-y-0.5 ${
            expiryMode === 'lifetime'
              ? 'border-[#38bdf8]/40 bg-[#38bdf8]/10 text-white ring-1 ring-[#38bdf8]/30 shadow-md shadow-[#38bdf8]/10'
              : 'border-white/[0.08] bg-zinc-900/40 text-zinc-300 hover:border-white/[0.15] hover:bg-zinc-900/60'
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-bold text-xs text-[#38bdf8] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Permanent Static</span>
            </span>
            {expiryMode === 'lifetime' && <Check className="w-3.5 h-3.5 text-[#38bdf8] font-bold" />}
          </div>
          <p className="text-[11px] text-zinc-400 leading-snug">
            Direct raw data. Unlimited & permanent. Never expires, zero server dependencies.
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            playTactileClick();
            setExpiryMode('one_time');
          }}
          className={`p-3.5 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer active:scale-[0.98] hover:-translate-y-0.5 ${
            expiryMode === 'one_time'
              ? 'border-amber-500/40 bg-amber-500/10 text-white ring-1 ring-amber-500/30 shadow-md shadow-amber-500/10'
              : 'border-white/[0.08] bg-zinc-900/40 text-zinc-300 hover:border-white/[0.15] hover:bg-zinc-900/60'
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-bold text-xs text-amber-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span>One-Time Scan</span>
            </span>
            {expiryMode === 'one_time' && <Check className="w-3.5 h-3.5 text-amber-400 font-bold" />}
          </div>
          <p className="text-[11px] text-zinc-400 leading-snug">
            Dynamic ephemeral token. Self-destructs after 1 scan. Single-use access credentials.
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            playTactileClick();
            setExpiryMode('time_limited');
          }}
          className={`p-3.5 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer active:scale-[0.98] hover:-translate-y-0.5 ${
            expiryMode === 'time_limited'
              ? 'border-sky-500/40 bg-sky-500/10 text-white ring-1 ring-sky-500/30 shadow-md shadow-sky-500/10'
              : 'border-white/[0.08] bg-zinc-900/40 text-zinc-300 hover:border-white/[0.15] hover:bg-zinc-900/60'
          }`}
        >
          <div className="flex items-center justify-between mb-1.5">
            <span className="font-bold text-xs text-sky-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>Time-Limited</span>
            </span>
            {expiryMode === 'time_limited' && <Check className="w-3.5 h-3.5 text-sky-400 font-bold" />}
          </div>
          <p className="text-[11px] text-zinc-400 leading-snug">
            Dynamic redirect token. Automatically revokes after selected duration.
          </p>
        </button>
      </div>

      {expiryMode === 'time_limited' && (
        <div className="pt-2 border-t border-white/[0.08] flex flex-wrap items-center gap-2">
          <span className="text-xs text-zinc-400 font-medium">Expire After:</span>
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setTimeLimitPreset(preset.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                timeLimitPreset === preset.id
                  ? 'bg-white text-zinc-950 shadow-sm'
                  : 'bg-zinc-900 border border-white/[0.08] text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}

      {/* Dynamic Security Option: PIN Code Protection */}
      {expiryMode !== 'lifetime' && setPinProtected && (
        <div className="pt-3 border-t border-white/[0.08] space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={pinProtected}
                onChange={(e) => {
                  playTactileClick();
                  setPinProtected(e.target.checked);
                  if (e.target.checked && !pinCode && setPinCode) {
                    setPinCode('1234');
                  }
                }}
                className="w-4 h-4 rounded border-zinc-700 bg-zinc-900 text-[#38bdf8] focus:ring-1 focus:ring-[#38bdf8] focus:ring-offset-0 cursor-pointer"
              />
              <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#38bdf8]" />
                Require PIN Code Protection
              </span>
            </label>
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-[#38bdf8]/10 text-[#38bdf8] font-bold">
              Pro Privacy
            </span>
          </div>

          {pinProtected && (
            <div className="flex items-center gap-2.5 pl-6 animate-fadeIn">
              <input
                type="text"
                maxLength={6}
                value={pinCode}
                onChange={(e) => setPinCode && setPinCode(e.target.value.replace(/[^0-9a-zA-Z]/g, ''))}
                placeholder="4-digit PIN (e.g. 1234)"
                className="w-44 px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/[0.1] text-white text-xs font-mono tracking-widest focus:outline-none focus:border-[#38bdf8] text-center"
              />
              <span className="text-[11px] text-zinc-400">
                Visitors must input this PIN to resolve destination.
              </span>
            </div>
          )}
        </div>
      )}

      {/* Dynamic Smart Routing (iOS / Android / Time) */}
      {expiryMode !== 'lifetime' && smartRouting && setSmartRouting && (
        <SmartRoutingFields
          smartRouting={smartRouting}
          setSmartRouting={setSmartRouting}
          isPro={isPro}
          onOpenPricing={onOpenPricing}
        />
      )}
    </div>
  );
};
