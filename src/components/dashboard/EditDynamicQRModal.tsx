import React, { useState } from 'react';
import { Lock, Ban, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import type { SavedQRCode } from '../../types';
import { db } from '../../services/db';
import { supabase } from '../../services/supabase';
import { playTactileClick, playVictoryFanfare } from '../../utils/audioFeedback';

interface EditDynamicQRModalProps {
  qr: SavedQRCode;
  userId?: string;
  onClose: () => void;
  onSaved: () => void;
}

export const EditDynamicQRModal: React.FC<EditDynamicQRModalProps> = ({
  qr,
  userId,
  onClose,
  onSaved,
}) => {
  const cfg = qr.dynamicConfig;
  const [destination, setDestination] = useState(cfg?.destinationPayload || '');
  const [isRevoked, setIsRevoked] = useState(Boolean(cfg?.isRevoked));
  const [pinProtected, setPinProtected] = useState(Boolean(cfg?.pinProtected));
  const [pinCode, setPinCode] = useState(cfg?.pinCode || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) {
      setError('Destination cannot be empty.');
      return;
    }

    setSaving(true);
    setError(null);
    playTactileClick();

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`;
      }
      const res = await fetch('/api/qr', {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          id: qr.id,
          userId: userId || qr.userId,
          destinationPayload: destination.trim(),
          isRevoked,
          pinProtected,
          pinCode: pinProtected ? pinCode.trim() || '1234' : undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update dynamic QR.');
      }

      if (cfg) {
        db.updateQRCode(qr.id, {
          dynamicConfig: {
            ...cfg,
            destinationPayload: destination.trim(),
            isRevoked,
            pinProtected,
            pinCode: pinProtected ? pinCode.trim() || '1234' : undefined,
          },
        });
      }

      playVictoryFanfare();
      onSaved();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Unable to save changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Manage Dynamic QR">
      <form onSubmit={handleSave} className="space-y-4">
        <div className="text-xs text-zinc-400">
          Code ID: <span className="font-mono text-white">{qr.id}</span>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
            Destination URL / Payload
          </label>
          <input
            type="text"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-white/[0.1] text-xs text-white focus:outline-none focus:border-[#38bdf8]"
            placeholder="https://example.com"
          />
        </div>

        <div className="p-3 rounded-xl bg-zinc-950/70 border border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-zinc-200 font-medium">
            {isRevoked ? (
              <Ban className="w-4 h-4 text-rose-400" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            )}
            <span>{isRevoked ? 'Token Revoked (Blocked)' : 'Token Active'}</span>
          </div>
          <button
            type="button"
            onClick={() => setIsRevoked(!isRevoked)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition ${
              isRevoked
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
            }`}
          >
            {isRevoked ? 'Restore Active' : 'Revoke Token'}
          </button>
        </div>

        <div className="p-3 rounded-xl bg-zinc-950/70 border border-white/[0.08] space-y-2.5">
          <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-200 font-medium">
            <input
              type="checkbox"
              checked={pinProtected}
              onChange={(e) => {
                setPinProtected(e.target.checked);
                if (e.target.checked && !pinCode) setPinCode('1234');
              }}
              className="w-4 h-4 rounded border-zinc-700 bg-zinc-900 text-[#38bdf8] cursor-pointer"
            />
            <Lock className="w-3.5 h-3.5 text-[#38bdf8]" />
            <span>Require PIN to Resolve</span>
          </label>

          {pinProtected && (
            <input
              type="text"
              maxLength={6}
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value.replace(/[^0-9a-zA-Z]/g, ''))}
              placeholder="Enter new 4-6 digit PIN"
              className="w-full px-3 py-1.5 rounded-lg bg-zinc-900 border border-white/[0.1] text-white text-xs font-mono tracking-widest focus:outline-none focus:border-[#38bdf8]"
            />
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={saving} className="gap-1.5">
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
};
