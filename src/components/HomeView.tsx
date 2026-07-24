import React from 'react';
import { Huddle, Session } from '../types';
import { Flame, Shield, Users, Trophy, Play, Plus, KeyRound, Copy, Check, Gift, Sparkles, Clock } from 'lucide-react';

interface HomeViewProps {
  huddles: Huddle[];
  onSelectHuddle: (huddle: Huddle) => void;
  onOpenCreate: () => void;
  onOpenJoin: () => void;
  onOpenLadder: (huddle: Huddle) => void;
  onOpenRecap: (huddle: Huddle, session: Session) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  huddles,
  onSelectHuddle,
  onOpenCreate,
  onOpenJoin,
  onOpenLadder,
  onOpenRecap,
}) => {
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);

  const copyJoinCode = (e: React.MouseEvent, code: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const totalStreakDays = huddles.reduce((acc, h) => acc + h.currentStreakCount, 0);
  const totalFocusMins = huddles.reduce((acc, h) => acc + h.totalFocusedMinutes, 0);
  const totalFocusHours = Math.round((totalFocusMins / 60) * 10) / 10;

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-8">
      {/* Hero Welcome Banner */}
      <div className="relative bg-gradient-to-br from-[#2E5A44] via-[#234735] to-[#173023] rounded-3xl p-6 sm:p-8 text-white shadow-xl overflow-hidden">
        {/* Subtle decorative background circles */}
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute right-32 top-0 w-32 h-32 bg-[#FF6B4A]/10 rounded-full blur-xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-[#A3C9A8] border border-white/10">
            <Shield className="w-3.5 h-3.5 text-[#FFD700]" />
            <span>Shared Phone Discipline Engine</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
            Lock your phones down together. <br className="hidden sm:inline" />
            <span className="text-[#FF8C66]">Break it, and everyone loses the streak.</span>
          </h1>

          <p className="text-sm sm:text-base text-[#D0E2D4] leading-relaxed max-w-2xl">
            Create an offline pact for your family, study group, or classroom. When the timer starts, everyone stays locked in.
            If even one person leaves the app, the group’s streak resets.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenCreate}
              className="px-5 py-3 rounded-2xl bg-[#FF6B4A] hover:bg-[#E05333] text-white font-bold text-sm shadow-lg transition-all flex items-center gap-2 cursor-pointer group"
            >
              <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" />
              <span>Start a New Huddle</span>
            </button>

            <button
              onClick={onOpenJoin}
              className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/15 backdrop-blur-xs transition-colors flex items-center gap-2 cursor-pointer"
            >
              <KeyRound className="w-4 h-4 text-[#A3C9A8]" />
              <span>Enter Join Code</span>
            </button>
          </div>
        </div>

        {/* Floating Quick Stats Pill */}
        <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-left">
          <div>
            <p className="text-xs text-[#A3C9A8] font-medium">Active Huddles</p>
            <p className="text-xl font-extrabold text-white">{huddles.length}</p>
          </div>
          <div>
            <p className="text-xs text-[#A3C9A8] font-medium">Combined Streaks</p>
            <p className="text-xl font-extrabold text-[#FF8C66] flex items-center gap-1">
              <Flame className="w-4 h-4 fill-[#FF8C66]" />
              {totalStreakDays} Days
            </p>
          </div>
          <div>
            <p className="text-xs text-[#A3C9A8] font-medium">Total Group Focus</p>
            <p className="text-xl font-extrabold text-white">{totalFocusHours} Hours</p>
          </div>
          <div>
            <p className="text-xs text-[#A3C9A8] font-medium">Unlocked Rewards</p>
            <p className="text-xl font-extrabold text-[#FFD700]">
              {huddles.reduce((acc, h) => acc + h.rewards.filter(r => r.achieved).length, 0)}
            </p>
          </div>
        </div>
      </div>

      {/* Active Huddles Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#1C3A2B] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#2E5A44]" />
            <span>Your Active Huddles</span>
          </h2>
          <p className="text-xs text-[#5C6E60]">Select a Huddle to view its lobby, start a focus session, or edit reward ladders.</p>
        </div>

        <button
          onClick={onOpenCreate}
          className="text-xs font-bold text-[#2E5A44] hover:text-[#1C3A2B] bg-white border border-[#D5DDD0] px-3 py-1.5 rounded-xl hover:bg-[#EBEFE6] transition-colors cursor-pointer flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Group</span>
        </button>
      </div>

      {/* Active Huddles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {huddles.map(huddle => {
          const nextReward = huddle.rewards.find(r => !r.achieved);
          const activeSession = huddle.currentSession;

          return (
            <div
              key={huddle.id}
              onClick={() => onSelectHuddle(huddle)}
              className="bg-white border border-[#E2E8D8] hover:border-[#2E5A44]/40 rounded-3xl p-6 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between relative group"
            >
              {/* Category Tag & Join Code */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider bg-[#EDF2E8] text-[#2E5A44] px-2.5 py-1 rounded-lg">
                    {huddle.category}
                  </span>

                  <button
                    onClick={(e) => copyJoinCode(e, huddle.joinCode)}
                    className="flex items-center gap-1 text-xs font-mono bg-[#F4F6F0] hover:bg-[#E2E8D8] text-[#3D5243] px-2.5 py-1 rounded-lg border border-[#D8E0CC] transition-colors cursor-pointer"
                    title="Click to copy join code"
                  >
                    {copiedCode === huddle.joinCode ? (
                      <>
                        <Check className="w-3 h-3 text-[#2E5A44]" />
                        <span className="text-[11px] font-bold text-[#2E5A44]">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-[#5C6E60]" />
                        <span className="font-semibold">{huddle.joinCode}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Huddle Title */}
                <h3 className="text-lg font-bold text-[#1C3A2B] mb-2 group-hover:text-[#2E5A44] transition-colors">
                  {huddle.name}
                </h3>

                {/* Streak Badge & Stats Row */}
                <div className="flex items-center gap-3 my-3 bg-[#FFF9F6] border border-[#FFE2D6] p-3 rounded-2xl">
                  <div className="w-10 h-10 rounded-xl bg-[#FF6B4A]/10 flex items-center justify-center shrink-0">
                    <Flame className="w-6 h-6 text-[#FF6B4A] fill-[#FF6B4A]" />
                  </div>
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl font-extrabold text-[#E05333]">{huddle.currentStreakCount}</span>
                      <span className="text-xs font-semibold text-[#8A5B4D]">Day Streak</span>
                    </div>
                    <p className="text-[11px] text-[#A37466]">Best: {huddle.bestStreakCount} days</p>
                  </div>
                </div>

                {/* Member Avatar Ring Stack */}
                <div className="flex items-center justify-between py-2 border-t border-b border-[#F0F4EC] my-3">
                  <div className="flex items-center -space-x-2">
                    {huddle.members.slice(0, 5).map((m, idx) => (
                      <div
                        key={m.id || idx}
                        className="w-8 h-8 rounded-full bg-[#E2E7D8] border-2 border-white flex items-center justify-center text-sm shadow-2xs"
                        title={m.displayName}
                      >
                        {m.avatar}
                      </div>
                    ))}
                    {huddle.members.length > 5 && (
                      <div className="w-8 h-8 rounded-full bg-[#2E5A44] text-white border-2 border-white flex items-center justify-center text-xs font-bold">
                        +{huddle.members.length - 5}
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-[#5C6E60] font-medium">
                    {huddle.members.length} {huddle.members.length === 1 ? 'member' : 'members'}
                  </span>
                </div>

                {/* Next Reward Milestone */}
                {nextReward ? (
                  <div className="bg-[#FAFBF8] border border-[#E8EEE2] rounded-2xl p-3 text-xs flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <Gift className="w-4 h-4 text-[#FFD700] shrink-0" />
                      <span className="text-[#3D5243] font-medium truncate">{nextReward.rewardDescription}</span>
                    </div>
                    <span className="text-[11px] font-bold text-[#E05333] shrink-0 ml-2">
                      At {nextReward.streakThreshold} Days
                    </span>
                  </div>
                ) : (
                  <div className="bg-[#FAFBF8] border border-[#E8EEE2] rounded-2xl p-3 text-xs flex items-center justify-between mb-4 text-[#4A5D4E]">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Trophy className="w-4 h-4 text-[#FFD700]" />
                      All Reward Milestones Unlocked!
                    </span>
                  </div>
                )}
              </div>

              {/* Action Bar */}
              <div className="pt-2 flex items-center gap-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectHuddle(huddle);
                  }}
                  className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    activeSession
                      ? 'bg-[#E05333] hover:bg-[#C24125] text-white animate-pulse'
                      : 'bg-[#2E5A44] hover:bg-[#234735] text-white'
                  }`}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{activeSession ? 'Rejoin Lock Screen' : 'Enter Lobby & Lock In'}</span>
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenLadder(huddle);
                  }}
                  className="p-2.5 rounded-xl border border-[#D5DDD0] bg-white hover:bg-[#EBEFE6] text-[#3D5243] text-xs font-semibold transition-colors cursor-pointer shrink-0"
                  title="View Reward Ladder"
                >
                  <Gift className="w-4 h-4 text-[#FF6B4A]" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Session Recaps Section */}
      <div className="bg-white border border-[#E2E8D8] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#1C3A2B] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#FF6B4A]" />
              <span>Recent Session Recaps</span>
            </h2>
            <p className="text-xs text-[#5C6E60]">Shareable completion cards for your group chat or stories.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {huddles.filter(h => h.lastSession).map(huddle => {
            const lastSess = huddle.lastSession!;
            const isSuccess = lastSess.status === 'completed' || lastSess.streakContinued;

            return (
              <div
                key={lastSess.id}
                onClick={() => onOpenRecap(huddle, lastSess)}
                className="bg-[#F9FBF7] border border-[#E2E8D8] hover:border-[#2E5A44]/40 p-4 rounded-2xl flex items-center justify-between cursor-pointer transition-all hover:bg-white"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 font-bold text-sm ${
                    isSuccess ? 'bg-[#EDF2E8] text-[#2E5A44]' : 'bg-[#FFF0ED] text-[#E05333]'
                  }`}>
                    {isSuccess ? '✅' : '⚠️'}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#1C3A2B]">{huddle.name}</h4>
                    <p className="text-xs text-[#5C6E60]">
                      {lastSess.durationMinutes} min focus • {isSuccess ? 'Streak Continued 🔥' : `Disrupted by ${lastSess.brokenByUserName || 'a member'}`}
                    </p>
                  </div>
                </div>

                <button className="text-xs font-bold text-[#2E5A44] hover:bg-[#2E5A44]/10 px-3 py-1.5 rounded-xl border border-[#D0D9C6] transition-colors cursor-pointer">
                  Card 🎴
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
