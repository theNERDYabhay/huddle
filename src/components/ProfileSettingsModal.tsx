import React, { useState } from 'react';
import { User } from '../types';
import { Settings, X, UserCheck, Bell, RotateCcw, Sparkles, Shield } from 'lucide-react';

interface ProfileSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onUpdateUser: (updated: Partial<User>) => void;
  onResetData: () => Promise<void>;
  onOpenPlus: () => void;
}

export const ProfileSettingsModal: React.FC<ProfileSettingsModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUpdateUser,
  onResetData,
  onOpenPlus,
}) => {
  const [displayName, setDisplayName] = useState(currentUser.displayName);
  const [avatar, setAvatar] = useState(currentUser.avatar);
  const [notifyStart, setNotifyStart] = useState(true);
  const [notifyStreak, setNotifyStreak] = useState(true);
  const [notifyRewards, setNotifyRewards] = useState(true);
  const [resetting, setResetting] = useState(false);

  if (!isOpen) return null;

  const avatars = ['🌱', '☕', '🎧', '🎨', '🛹', '⚽', '📚', '🔬', '🎸', '🎒'];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({ displayName: displayName.trim() || 'You', avatar });
    onClose();
  };

  const handleReset = async () => {
    if (confirm('Are you sure you want to reset all Huddle demo data back to initial seed state?')) {
      setResetting(true);
      await onResetData();
      setResetting(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FAFBF8] border border-[#E0E7D8] rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E2E8D8] mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#2E5A44] text-white flex items-center justify-center shadow-xs">
              <Settings className="w-5 h-5 text-[#A3C9A8]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#1C3A2B]">Profile & Settings</h2>
              <p className="text-xs text-[#5C6E60]">Customize your display identity and notification preferences.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-[#5C6E60] hover:bg-[#EBEFE6] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Huddle Plus Banner */}
          <div className="bg-gradient-to-r from-[#2E5A44] to-[#1C3A2B] text-white p-4 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#FFD700]" />
              <div>
                <p className="text-xs font-bold">{currentUser.isPlus ? 'Huddle Plus Active ✨' : 'Huddle Free Plan'}</p>
                <p className="text-[10px] text-[#A3C9A8]">{currentUser.isPlus ? 'Unlimited perks unlocked' : 'Upgrade for custom reward templates'}</p>
              </div>
            </div>

            {!currentUser.isPlus && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPlus();
                }}
                className="px-3 py-1.5 rounded-xl bg-[#FF6B4A] hover:bg-[#E05333] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Upgrade
              </button>
            )}
          </div>

          {/* Display Name */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#3D5243] mb-2">
              Display Name
            </label>
            <input
              type="text"
              required
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#D5DDD0] text-sm font-semibold text-[#1C3A2B] outline-none"
            />
          </div>

          {/* Avatar Choice */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#3D5243] mb-2">
              Avatar Emoji
            </label>
            <div className="flex flex-wrap gap-2 justify-center bg-white p-3 rounded-2xl border border-[#E2E8D8]">
              {avatars.map(emoji => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setAvatar(emoji)}
                  className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center transition-transform cursor-pointer ${
                    avatar === emoji ? 'bg-[#2E5A44]/10 border-2 border-[#2E5A44] scale-110' : 'hover:bg-[#F4F6F0]'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Notifications Toggles */}
          <div className="space-y-3 bg-white p-4 rounded-2xl border border-[#E2E8D8]">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#3D5243] flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5 text-[#2E5A44]" />
              <span>Notification Preferences</span>
            </h4>

            <div className="space-y-2 text-xs">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-[#1C3A2B] font-medium">Session Start Nudges</span>
                <input
                  type="checkbox"
                  checked={notifyStart}
                  onChange={e => setNotifyStart(e.target.checked)}
                  className="w-4 h-4 accent-[#2E5A44]"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-[#1C3A2B] font-medium">Streak At-Risk Alerts</span>
                <input
                  type="checkbox"
                  checked={notifyStreak}
                  onChange={e => setNotifyStreak(e.target.checked)}
                  className="w-4 h-4 accent-[#2E5A44]"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="text-[#1C3A2B] font-medium">Reward Unlocked Celebrations</span>
                <input
                  type="checkbox"
                  checked={notifyRewards}
                  onChange={e => setNotifyRewards(e.target.checked)}
                  className="w-4 h-4 accent-[#2E5A44]"
                />
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-[#2E5A44] hover:bg-[#234735] text-white font-bold text-sm shadow-md transition-colors cursor-pointer"
          >
            Save Profile
          </button>

          {/* Reset Demo Data */}
          <div className="pt-4 border-t border-[#E2E8D8]">
            <button
              type="button"
              onClick={handleReset}
              disabled={resetting}
              className="w-full py-2.5 rounded-2xl bg-red-50 hover:bg-red-100 text-[#E05333] font-bold text-xs border border-red-200 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{resetting ? 'Resetting...' : 'Reset Demo Data to Initial State'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
