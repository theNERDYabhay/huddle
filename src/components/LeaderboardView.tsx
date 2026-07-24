import React, { useState } from 'react';
import { LeaderboardEntry, HuddleCategory } from '../types';
import { Award, Flame, Users, Clock, ArrowLeft, Trophy, Shield } from 'lucide-react';

interface LeaderboardViewProps {
  entries: LeaderboardEntry[];
  onBack: () => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ entries, onBack }) => {
  const [selectedCategory, setSelectedCategory] = useState<HuddleCategory | 'All'>('All');

  const filtered = entries.filter(e => {
    if (selectedCategory === 'All') return true;
    return e.category === selectedCategory;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-8 py-8 space-y-6">
      {/* Navigation Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-bold text-[#5C6E60] hover:text-[#1C3A2B] bg-white border border-[#D5DDD0] px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>
      </div>

      {/* Main Banner */}
      <div className="bg-gradient-to-br from-[#2E5A44] via-[#234735] to-[#1C3A2B] text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-2xl bg-[#FF6B4A]/20 border border-[#FF6B4A]/30 flex items-center justify-center">
            <Award className="w-5 h-5 text-[#FFD700]" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#A3C9A8]">Global & Regional Ranking</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">Huddle Streak Leaderboard</h1>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#D0E2D4]">
          Compare streaks across families, friend groups, and classrooms. Friendly competition keeps phone discipline sticky!
        </p>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2 pt-2">
          {['All', 'Family', 'Classroom', 'Friends', 'Work'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#FF6B4A] text-white shadow-xs'
                  : 'bg-white/10 text-white/80 hover:bg-white/20'
              }`}
            >
              {cat === 'All' ? '🌐 All Groups' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Leaderboard Table / Cards */}
      <div className="bg-white border border-[#E2E8D8] rounded-3xl p-6 space-y-3 shadow-xs">
        {filtered.map((entry, idx) => {
          const rank = idx + 1;
          const isTop3 = rank <= 3;
          let rankBadge = `#${rank}`;
          let rankBg = 'bg-[#EDF2E8] text-[#2E5A44]';

          if (rank === 1) {
            rankBadge = '🥇 #1';
            rankBg = 'bg-[#FEF3C7] text-[#D97706] border border-[#FCD34D]';
          } else if (rank === 2) {
            rankBadge = '🥈 #2';
            rankBg = 'bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1]';
          } else if (rank === 3) {
            rankBadge = '🥉 #3';
            rankBg = 'bg-[#FFEDD5] text-[#C2410C] border border-[#FDBA74]';
          }

          const focusHours = Math.round((entry.totalFocusedMinutes / 60) * 10) / 10;

          return (
            <div
              key={entry.huddleId}
              className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${
                isTop3 ? 'bg-[#FFFDF5] border-[#FFE299]' : 'bg-[#FAFBF8] border-[#E2E8D8]'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`px-3 py-1.5 rounded-xl text-xs font-black shrink-0 ${rankBg}`}>
                  {rankBadge}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase bg-[#EDF2E8] text-[#2E5A44] px-2 py-0.5 rounded-md">
                      {entry.category}
                    </span>
                    <h3 className="text-sm font-bold text-[#1C3A2B]">{entry.name}</h3>
                  </div>

                  <p className="text-xs text-[#5C6E60] mt-1 flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#4A7C59]" />
                      {entry.memberCount} members
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#4A7C59]" />
                      {focusHours} hrs focused
                    </span>
                  </p>
                </div>
              </div>

              {/* Streak Badge */}
              <div className="flex items-center gap-1.5 bg-[#FFF9F6] border border-[#FFE2D6] px-3 py-1.5 rounded-2xl">
                <Flame className="w-4 h-4 text-[#FF6B4A] fill-[#FF6B4A]" />
                <span className="text-base font-extrabold text-[#E05333]">{entry.currentStreakCount}</span>
                <span className="text-[11px] font-bold text-[#8A5B4D] hidden sm:inline">Days</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
