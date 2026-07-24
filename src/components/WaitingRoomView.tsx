import React, { useState } from 'react';
import { Huddle } from '../types';
import { Shield, Play, Users, Flame, Copy, Check, Share2, Plus, Bot, ArrowLeft, Clock, Gift } from 'lucide-react';

interface WaitingRoomViewProps {
  huddle: Huddle;
  onStartSession: (durationMinutes: number) => void;
  onAddBot: (botName: string, botAvatar: string) => void;
  onBack: () => void;
  onOpenLadder: () => void;
}

export const WaitingRoomView: React.FC<WaitingRoomViewProps> = ({
  huddle,
  onStartSession,
  onAddBot,
  onBack,
  onOpenLadder,
}) => {
  const [duration, setDuration] = useState(25);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showSimulator, setShowSimulator] = useState(false);
  const [customBotName, setCustomBotName] = useState('');

  const copyCode = () => {
    navigator.clipboard.writeText(huddle.joinCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const presetBots = [
    { name: 'Dad (David)', avatar: '☕' },
    { name: 'Mom (Sarah)', avatar: '🎨' },
    { name: 'Leo (14 yrs)', avatar: '🎧' },
    { name: 'Priya K.', avatar: '📚' },
    { name: 'Sam W.', avatar: '🛹' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 lg:px-8 py-6 space-y-6">
      {/* Top Back Navigation & Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-bold text-[#5C6E60] hover:text-[#1C3A2B] bg-white border border-[#D5DDD0] px-3.5 py-2 rounded-xl transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenLadder}
            className="flex items-center gap-1.5 text-xs font-bold text-[#E05333] bg-[#FFF8F5] border border-[#FFD3C4] px-3.5 py-2 rounded-xl hover:bg-[#FFEAE2] transition-colors cursor-pointer"
          >
            <Gift className="w-4 h-4" />
            <span>Reward Ladder</span>
          </button>
        </div>
      </div>

      {/* Main Waiting Room Lobby Card */}
      <div className="bg-white border border-[#E2E8D8] rounded-3xl p-6 sm:p-8 shadow-md space-y-6">
        {/* Header Title & Category */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-[#F0F4EC]">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider bg-[#EDF2E8] text-[#2E5A44] px-2.5 py-1 rounded-lg">
              {huddle.category} Lobby
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C3A2B] mt-2">{huddle.name}</h1>
            <p className="text-xs text-[#5C6E60] mt-1">Waiting room open. Everyone locks in when you tap start.</p>
          </div>

          {/* Join Code Copy Box */}
          <div className="bg-[#FAFBF8] border border-[#D8E0CC] p-3 rounded-2xl flex items-center gap-3 shrink-0">
            <div>
              <p className="text-[10px] font-bold uppercase text-[#5C6E60]">Invite Code</p>
              <p className="text-lg font-mono font-extrabold text-[#1C3A2B] tracking-wider">{huddle.joinCode}</p>
            </div>

            <button
              onClick={copyCode}
              className="p-2.5 rounded-xl bg-[#2E5A44] hover:bg-[#234735] text-white transition-colors cursor-pointer"
              title="Copy join code"
            >
              {copiedCode ? <Check className="w-4 h-4 text-[#A3C9A8]" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Current Streak & Session Setup */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#FFF9F6] border border-[#FFE2D6] p-4 rounded-2xl flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#FF6B4A]/10 flex items-center justify-center shrink-0">
              <Flame className="w-7 h-7 text-[#FF6B4A] fill-[#FF6B4A]" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#8A5B4D]">Group Streak at Stake</p>
              <p className="text-2xl font-extrabold text-[#E05333]">{huddle.currentStreakCount} Days</p>
              <p className="text-[11px] text-[#A37466]">Must finish session with 0 breaks to advance streak</p>
            </div>
          </div>

          <div className="bg-[#FAFBF8] border border-[#E2E8D8] p-4 rounded-2xl space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#3D5243]">
              Session Duration
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[15, 25, 45, 60].map(mins => (
                <button
                  key={mins}
                  onClick={() => setDuration(mins)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    duration === mins
                      ? 'bg-[#2E5A44] text-white'
                      : 'bg-white border border-[#D5DDD0] text-[#3D5243] hover:bg-[#EBEFE6]'
                  }`}
                >
                  {mins}m
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Joined Members Ring Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#1C3A2B] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#2E5A44]" />
              <span>Joined Members ({huddle.members.length})</span>
            </h3>

            <button
              onClick={() => setShowSimulator(!showSimulator)}
              className="text-xs font-semibold text-[#2E5A44] bg-[#EDF2E8] hover:bg-[#E2E9DB] px-3 py-1.5 rounded-xl border border-[#C5D3BC] transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>{showSimulator ? 'Hide Test Bots' : 'Simulate Family/Friends'}</span>
            </button>
          </div>

          {/* Test Bots Simulator Drawer */}
          {showSimulator && (
            <div className="bg-[#F0F4EC] border border-[#C8D6BE] p-4 rounded-2xl space-y-3">
              <p className="text-xs text-[#2E5A44] font-medium">
                <strong>Testing solo?</strong> Add mock family or friends to test how group streak resets and real-time break detection work:
              </p>

              <div className="flex flex-wrap gap-2">
                {presetBots.map(bot => (
                  <button
                    key={bot.name}
                    onClick={() => onAddBot(bot.name, bot.avatar)}
                    className="px-3 py-1.5 rounded-xl bg-white border border-[#B8C8AD] hover:bg-[#2E5A44] hover:text-white text-xs font-semibold text-[#1C3A2B] transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
                  >
                    <span>{bot.avatar}</span>
                    <span>+ {bot.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Member Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {huddle.members.map(member => (
              <div
                key={member.id}
                className="bg-[#F9FBF7] border border-[#E2E8D8] p-3 rounded-2xl flex items-center gap-2.5"
              >
                <div className="w-10 h-10 rounded-2xl bg-white border border-[#D5DDD0] flex items-center justify-center text-lg shrink-0 shadow-2xs">
                  {member.avatar}
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs font-bold text-[#1C3A2B] truncate">{member.displayName}</p>
                  <p className="text-[10px] text-[#5C6E60] font-medium flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4A7C59]" />
                    <span>Ready</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Big Lock In CTA */}
        <div className="pt-4 border-t border-[#F0F4EC]">
          <button
            onClick={() => onStartSession(duration)}
            className="w-full py-4 rounded-2xl bg-[#2E5A44] hover:bg-[#234735] text-white font-extrabold text-base shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer group"
          >
            <Shield className="w-5 h-5 text-[#A3C9A8]" />
            <span>Lock In Together ({duration} Minutes)</span>
            <Play className="w-4 h-4 fill-current transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
};
