'use client';

import React from 'react';
import { AccountSettingsView } from './AccountSettingsView';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout?: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({ isOpen, onClose, onLogout }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-lg bg-zinc-900 border border-white/[0.1] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <AccountSettingsView isModal onClose={onClose} onLogout={onLogout} />
      </div>
    </div>
  );
};
