import React from 'react';
import { Huddle, Session } from '../types';
import { Shield, Flame, Trophy, Share2, ArrowRight, RotateCcw, AlertTriangle, Check, Gift } from 'lucide-react';

interface SessionRecapViewProps {
  huddle: Huddle;
  session: Session;
  onOpenCardGenerator: () => void;
  onStartAnother: () => void;
  onHomeClick: () => void;
}

export const SessionRecapView: React.FC<SessionRecapViewProps> = ({
  huddle,
  session,
  onOpenCardGenerator,
  onStartAnother,
  onHomeClick,
}) => {
  const isSuccess = session.status === 'completed' || session.streakContinued;
  const brokenParticipant = session.participants.find(p => p.status === 'broken');

  // Check if any reward unlocked
  const unlockedRewards = huddle.rewards.filter(r => r.streakThreshold === huddle.currentStreakCount && r.achieved);

  return (
    <div className="max-w-3xl mx-auto px-4 lg:px-8 py-8 space-y-6">
      {/* Top Main Result Card */}
      <div className={`border rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-xl relative overflow-hidden ${
        isSuccess
          ? 'bg-gradient-to-b from-[#2E5A44] to-[#1C3A2B] text-white border-[#3E6C54]'
          : 'bg-gradient-to-b from-[#2D1414] to-[#1A0A0A] text-white border-red-900/50'
      }`}>
        {/* Status Icon */}
        <div className={`w-16 h-16 rounded-3xl mx-auto flex items-center justify-center text-3xl shadow-lg ${
          isSuccess ? 'bg-[#4A7C59] text-white' : 'bg-red-900/80 text-red-300'
        }`}>
          {isSuccess ? '🔥' : '⚠️'}
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
          {isSuccess ? 'Session Complete! Streak Continued!' : 'Huddle Disrupted! Streak Reset'}
        </h1>

        <p className="text-sm font-medium opacity-90 max-w-lg mx-auto leading-relaxed">
          {isSuccess
            ? `Everyone locked in for the full ${session.durationMinutes} minutes without breaking. Great team discipline!`
            : `Session ended early because ${session.brokenByUserName || brokenParticipant?.displayName || 'a member'} switched apps.`
          }
        </p>

        {/* Big Streak Number */}
        <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/15 px-6 py-3 rounded-2xl my-2">
          <Flame className={`w-7 h-7 fill-current ${isSuccess ? 'text-[#FF6B4A]' : 'text-gray-400'}`} />
          <div className="text-left">
            <p className="text-xs font-semibold uppercase tracking-wider opacity-80">Current Group Streak</p>
            <p className="text-3xl font-black">{huddle.currentStreakCount} Days</p>
          </div>
        </div>

        {/* Newly Unlocked Reward Milestone Pop-Up Banner */}
        {isSuccess && unlockedRewards.length > 0 && (
          <div className="bg-[#FFD700]/20 border border-[#FFD700]/40 p-4 rounded-2xl max-w-md mx-auto text-left flex items-center gap-3 animate-pulse">
            <Trophy className="w-8 h-8 text-[#FFD700] shrink-0" />
            <div>
              <p className="text-xs font-bold text-[#FFD700] uppercase tracking-wider">🎉 Milestone Perk Unlocked!</p>
              <p className="text-sm font-extrabold text-white">{unlockedRewards[0].rewardDescription}</p>
            </div>
          </div>
        )}
      </div>

      {/* Participant Completion List */}
      <div className="bg-white border border-[#E2E8D8] rounded-3xl p-6 space-y-4 shadow-xs">
        <h3 className="text-sm font-bold text-[#1C3A2B] flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#2E5A44]" />
          <span>Participant Completion Breakdown</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {session.participants.map(p => {
            const completed = p.status === 'completed' || p.status === 'locked_in';

            return (
              <div
                key={p.id}
                className={`p-3 rounded-2xl border flex items-center justify-between ${
                  completed
                    ? 'bg-[#F9FBF7] border-[#E2E8D8]'
                    : 'bg-[#FFF0ED] border-[#FFC5B8]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white border border-[#D5DDD0] flex items-center justify-center text-base shadow-2xs">
                    {p.avatar}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#1C3A2B]">{p.displayName}</p>
                    <p className="text-[10px] text-[#5C6E60]">
                      {completed ? `${session.durationMinutes} mins focused` : 'App Switched'}
                    </p>
                  </div>
                </div>

                <div className={`px-2.5 py-1 rounded-xl text-[11px] font-bold flex items-center gap-1 ${
                  completed ? 'bg-[#EDF2E8] text-[#2E5A44]' : 'bg-red-100 text-[#E05333]'
                }`}>
                  {completed ? <Check className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                  <span>{completed ? 'Locked In' : 'Broken'}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action CTA Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          onClick={onOpenCardGenerator}
          className="py-3.5 px-4 rounded-2xl bg-[#FF6B4A] hover:bg-[#E05333] text-white font-bold text-xs sm:text-sm shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <Share2 className="w-4 h-4" />
          <span>Share Recap Card</span>
        </button>

        <button
          onClick={onStartAnother}
          className="py-3.5 px-4 rounded-2xl bg-[#2E5A44] hover:bg-[#234735] text-white font-bold text-xs sm:text-sm shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Start Another Session</span>
        </button>

        <button
          onClick={onHomeClick}
          className="py-3.5 px-4 rounded-2xl bg-white border border-[#D5DDD0] hover:bg-[#EBEFE6] text-[#3D5243] font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Return Home</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
