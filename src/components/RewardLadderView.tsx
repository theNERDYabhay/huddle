import React, { useState } from 'react';
import { Huddle } from '../types';
import { Gift, Trophy, Plus, Trash2, ArrowLeft, Flame, Sparkles, Check } from 'lucide-react';

interface RewardLadderViewProps {
  huddle: Huddle;
  onAddMilestone: (threshold: number, rewardDescription: string) => Promise<void>;
  onDeleteMilestone: (rewardId: string) => Promise<void>;
  onBack: () => void;
}

export const RewardLadderView: React.FC<RewardLadderViewProps> = ({
  huddle,
  onAddMilestone,
  onDeleteMilestone,
  onBack,
}) => {
  const [newThreshold, setNewThreshold] = useState(15);
  const [newDescription, setNewDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDescription.trim()) return;

    setLoading(true);
    try {
      await onAddMilestone(newThreshold, newDescription.trim());
      setNewDescription('');
      setNewThreshold(prev => prev + 5);
    } catch (e) {
      // error adding
    } finally {
      setLoading(false);
    }
  };

  const sortedRewards = [...huddle.rewards].sort((a, b) => a.streakThreshold - b.streakThreshold);

  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-8 py-8 space-y-6">
      {/* Back button & Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-bold text-[#5C6E60] hover:text-[#1C3A2B] bg-white border border-[#D5DDD0] px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>
      </div>

      {/* Main Header Card */}
      <div className="bg-gradient-to-br from-[#2E5A44] to-[#1C3A2B] text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-2xl bg-[#FF6B4A]/20 border border-[#FF6B4A]/30 flex items-center justify-center">
            <Gift className="w-5 h-5 text-[#FFD700]" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#A3C9A8]">{huddle.name}</span>
            <h1 className="text-2xl font-extrabold">Reward Ladder & Perks</h1>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#D0E2D4]">
          Attach real-world rewards to group streak milestones (movie night, extra credit, pizza parties). When your Huddle hits the streak goal, the perk unlocks for everyone!
        </p>

        {/* Current Streak Box */}
        <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/15 px-4 py-2.5 rounded-2xl">
          <Flame className="w-6 h-6 text-[#FF6B4A] fill-[#FF6B4A]" />
          <div>
            <p className="text-[10px] font-bold uppercase text-[#A3C9A8]">Active Group Streak</p>
            <p className="text-xl font-extrabold text-[#FF8C66]">{huddle.currentStreakCount} Days</p>
          </div>
        </div>
      </div>

      {/* Rewards Timeline List */}
      <div className="bg-white border border-[#E2E8D8] rounded-3xl p-6 space-y-6 shadow-xs">
        <h3 className="text-sm font-bold text-[#1C3A2B] flex items-center gap-2">
          <Trophy className="w-4 h-4 text-[#FFD700]" />
          <span>Milestone Ladder ({sortedRewards.length} Perks)</span>
        </h3>

        <div className="space-y-4 relative before:absolute before:inset-0 before:left-5 before:w-0.5 before:bg-[#E2E8D8]">
          {sortedRewards.map(reward => {
            const isUnlocked = huddle.currentStreakCount >= reward.streakThreshold || reward.achieved;

            return (
              <div
                key={reward.id}
                className={`relative pl-12 p-4 rounded-2xl border transition-all flex items-center justify-between ${
                  isUnlocked
                    ? 'bg-[#FFFDF5] border-[#FFE8A3] shadow-xs'
                    : 'bg-[#FAFBF8] border-[#E2E8D8]'
                }`}
              >
                {/* Timeline Circle */}
                <div
                  className={`absolute left-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
                    isUnlocked
                      ? 'bg-[#FFD700] border-[#E0A800] text-black'
                      : 'bg-[#E2E8D8] border-[#C5D0B8] text-[#5C6E60]'
                  }`}
                >
                  {isUnlocked ? '✓' : '•'}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-black uppercase px-2 py-0.5 rounded-md ${
                      isUnlocked ? 'bg-[#FF6B4A] text-white' : 'bg-[#EDF2E8] text-[#2E5A44]'
                    }`}>
                      {reward.streakThreshold} Day Streak
                    </span>
                    {isUnlocked && (
                      <span className="text-[10px] font-bold text-[#D97706] bg-[#FEF3C7] px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        <span>UNLOCKED!</span>
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-bold text-[#1C3A2B]">{reward.rewardDescription}</p>
                </div>

                <button
                  onClick={() => onDeleteMilestone(reward.id)}
                  className="p-2 text-[#A37466] hover:text-[#E05333] hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                  title="Delete Milestone"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Add New Milestone Form */}
        <form onSubmit={handleAdd} className="pt-6 border-t border-[#E2E8D8] space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#3D5243]">Add Custom Reward Perk</h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase text-[#5C6E60] mb-1">
                Streak Goal (Days)
              </label>
              <input
                type="number"
                min="1"
                required
                value={newThreshold}
                onChange={e => setNewThreshold(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAFBF8] border border-[#D5DDD0] text-xs font-bold text-[#1C3A2B] outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold uppercase text-[#5C6E60] mb-1">
                Real-World Reward Perk Description
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Later Weekend Curfew, Class Donut Breakfast..."
                value={newDescription}
                onChange={e => setNewDescription(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#FAFBF8] border border-[#D5DDD0] text-xs font-medium text-[#1C3A2B] outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !newDescription.trim()}
            className="w-full py-3 rounded-2xl bg-[#2E5A44] hover:bg-[#234735] text-white font-bold text-xs sm:text-sm shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            <span>Add Reward Milestone</span>
          </button>
        </form>
      </div>
    </div>
  );
};
