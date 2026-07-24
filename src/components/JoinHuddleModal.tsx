import React, { useState } from 'react';
import { KeyRound, X, ArrowRight, UserCheck } from 'lucide-react';

interface JoinHuddleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJoin: (code: string, displayName: string, avatar: string) => Promise<void>;
}

export const JoinHuddleModal: React.FC<JoinHuddleModalProps> = ({ isOpen, onClose, onJoin }) => {
  const [code, setCode] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [avatar, setAvatar] = useState('🌱');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const avatars = ['🌱', '☕', '🎧', '🎨', '🛹', '⚽', '📚', '🔬', '🎸', '🎒'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setError(null);
    setLoading(true);

    try {
      await onJoin(code.trim().toUpperCase(), displayName.trim() || 'You', avatar);
      onClose();
      setCode('');
    } catch (err: any) {
      setError(err.message || 'Failed to join Huddle. Check code and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAFBF8] border border-[#E0E7D8] rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E2E8D8] mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#2E5A44] text-white flex items-center justify-center shadow-xs">
              <KeyRound className="w-5 h-5 text-[#A3C9A8]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#1C3A2B]">Join a Huddle</h2>
              <p className="text-xs text-[#5C6E60]">Enter 6-character invite code from your family or teacher.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#5C6E60] hover:bg-[#EBEFE6] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-[#FFF0ED] border border-[#FFC5B8] text-[#E05333] text-xs p-3 rounded-2xl font-semibold">
              ⚠️ {error}
            </div>
          )}

          {/* Code Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#3D5243] mb-2">
              Invite Code
            </label>
            <input
              type="text"
              required
              maxLength={6}
              placeholder="e.g. HUD789"
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              className="w-full px-4 py-3 text-center tracking-widest uppercase text-xl font-extrabold rounded-2xl bg-white border border-[#D5DDD0] focus:border-[#2E5A44] focus:ring-2 focus:ring-[#2E5A44]/10 text-[#1C3A2B] outline-none"
            />
          </div>

          {/* Name Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#3D5243] mb-2">
              Your Display Name
            </label>
            <input
              type="text"
              placeholder="e.g. Alex"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#D5DDD0] text-sm font-semibold text-[#1C3A2B] outline-none"
            />
          </div>

          {/* Avatar Choice */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#3D5243] mb-2">
              Choose Avatar Emoji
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

          <button
            type="submit"
            disabled={loading || !code.trim()}
            className="w-full py-3.5 rounded-2xl bg-[#2E5A44] hover:bg-[#234735] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <span>{loading ? 'Joining...' : 'Join Huddle Pact'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
