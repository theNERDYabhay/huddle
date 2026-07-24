import React, { useState } from 'react';
import { Shield, X, Gift, Plus, Trash2, Clock, Sparkles } from 'lucide-react';
import { HuddleCategory } from '../types';

interface CreateHuddleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (data: {
    name: string;
    category: HuddleCategory;
    durationMinutes: number;
    rewards: { streakThreshold: number; rewardDescription: string }[];
    isRecurring: boolean;
    recurrenceSchedule?: string;
  }) => void;
}

export const CreateHuddleModal: React.FC<CreateHuddleModalProps> = ({ isOpen, onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<HuddleCategory>('Family');
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [isRecurring, setIsRecurring] = useState(true);
  const [recurrenceSchedule, setRecurrenceSchedule] = useState('Every weekday at 7:00 PM');
  const [rewards, setRewards] = useState<{ streakThreshold: number; rewardDescription: string }[]>([
    { streakThreshold: 5, rewardDescription: 'Friday Pizza & Movie Night 🍕' },
    { streakThreshold: 10, rewardDescription: 'Weekend Theme Park / Outing 🎡' },
  ]);

  if (!isOpen) return null;

  const handleAddReward = () => {
    const nextThreshold = rewards.length > 0 ? rewards[rewards.length - 1].streakThreshold + 5 : 5;
    setRewards([...rewards, { streakThreshold: nextThreshold, rewardDescription: '' }]);
  };

  const handleRemoveReward = (index: number) => {
    setRewards(rewards.filter((_, idx) => idx !== index));
  };

  const handleRewardChange = (index: number, field: 'streakThreshold' | 'rewardDescription', value: any) => {
    const updated = [...rewards];
    updated[index] = { ...updated[index], [field]: value };
    setRewards(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onCreate({
      name: name.trim(),
      category,
      durationMinutes,
      rewards: rewards.filter(r => r.rewardDescription.trim().length > 0),
      isRecurring,
      recurrenceSchedule: isRecurring ? recurrenceSchedule : '',
    });

    onClose();
  };

  const categories: { id: HuddleCategory; label: string; icon: string }[] = [
    { id: 'Family', label: 'Family Pact', icon: '🍽️' },
    { id: 'Classroom', label: 'Classroom', icon: '📚' },
    { id: 'Friends', label: 'Friend Group', icon: '🏠' },
    { id: 'Work', label: 'Deep Work', icon: '💼' },
    { id: 'Custom', label: 'Custom', icon: '✨' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FAFBF8] border border-[#E0E7D8] rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E2E8D8] mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#2E5A44] text-white flex items-center justify-center shadow-xs">
              <Shield className="w-5 h-5 text-[#A3C9A8]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#1C3A2B]">Start a New Huddle</h2>
              <p className="text-xs text-[#5C6E60]">Group phone discipline with shared streaks & real rewards.</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#5C6E60] hover:bg-[#EBEFE6] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Huddle Name */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#3D5243] mb-2">
              Huddle Name <span className="text-[#E05333]">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Family Dinner Hour, AP Bio Study Pact..."
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-white border border-[#D5DDD0] focus:border-[#2E5A44] focus:ring-2 focus:ring-[#2E5A44]/10 text-sm font-semibold text-[#1C3A2B] outline-none transition-all"
            />
          </div>

          {/* Category Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#3D5243] mb-2">
              Group Category
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {categories.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`p-2.5 rounded-2xl border text-xs font-semibold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                    category === cat.id
                      ? 'bg-[#2E5A44] text-white border-[#2E5A44] shadow-xs'
                      : 'bg-white text-[#3D5243] border-[#D5DDD0] hover:bg-[#EBEFE6]'
                  }`}
                >
                  <span className="text-base">{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Default Session Duration */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#3D5243] mb-2">
              Target Session Duration
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[15, 25, 45, 60].map(mins => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setDurationMinutes(mins)}
                  className={`py-2.5 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                    durationMinutes === mins
                      ? 'bg-[#2E5A44] text-white border-[#2E5A44]'
                      : 'bg-white text-[#3D5243] border-[#D5DDD0] hover:bg-[#EBEFE6]'
                  }`}
                >
                  {mins} min
                </button>
              ))}
            </div>
          </div>

          {/* Recurring Schedule */}
          <div className="bg-white border border-[#E2E8D8] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#4A7C59]" />
                <span className="text-xs font-bold text-[#1C3A2B]">Enable Recurring Schedule</span>
              </div>
              <input
                type="checkbox"
                checked={isRecurring}
                onChange={e => setIsRecurring(e.target.checked)}
                className="w-4 h-4 accent-[#2E5A44] cursor-pointer"
              />
            </div>

            {isRecurring && (
              <input
                type="text"
                value={recurrenceSchedule}
                onChange={e => setRecurrenceSchedule(e.target.value)}
                placeholder="e.g. Every weekday at 7:00 PM"
                className="w-full px-3 py-2 rounded-xl bg-[#F4F6F0] border border-[#D5DDD0] text-xs font-medium text-[#1C3A2B] outline-none"
              />
            )}
          </div>

          {/* Reward Ladder Builder */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#3D5243]">
                Reward Ladder (Milestone Perks)
              </label>
              <button
                type="button"
                onClick={handleAddReward}
                className="text-xs font-bold text-[#2E5A44] hover:text-[#1C3A2B] flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Milestone</span>
              </button>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {rewards.map((r, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-white border border-[#E2E8D8] p-2.5 rounded-2xl">
                  <div className="flex items-center gap-1 shrink-0 bg-[#FFF9F6] border border-[#FFE2D6] px-2 py-1 rounded-xl">
                    <span className="text-[11px] font-bold text-[#E05333]">Days:</span>
                    <input
                      type="number"
                      min="1"
                      value={r.streakThreshold}
                      onChange={e => handleRewardChange(idx, 'streakThreshold', Number(e.target.value))}
                      className="w-10 text-xs font-bold text-[#E05333] outline-none bg-transparent"
                    />
                  </div>

                  <input
                    type="text"
                    placeholder="Real-world reward (e.g. Movie night, Pizza party)"
                    value={r.rewardDescription}
                    onChange={e => handleRewardChange(idx, 'rewardDescription', e.target.value)}
                    className="flex-1 text-xs font-medium text-[#1C3A2B] outline-none bg-transparent"
                  />

                  {rewards.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveReward(idx)}
                      className="p-1 text-[#A37466] hover:text-[#E05333] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-[#2E5A44] hover:bg-[#234735] text-white font-bold text-sm shadow-md transition-colors cursor-pointer flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-[#FFD700]" />
            <span>Create Huddle & Get Invite Code</span>
          </button>
        </form>
      </div>
    </div>
  );
};
