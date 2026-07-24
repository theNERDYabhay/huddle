import React from 'react';
import { Shield, Flame, Plus, KeyRound, Award, Settings, Sparkles } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  currentUser: User;
  totalStreak: number;
  onOpenCreate: () => void;
  onOpenJoin: () => void;
  onOpenLeaderboard: () => void;
  onOpenPlus: () => void;
  onOpenSettings: () => void;
  onHomeClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  totalStreak,
  onOpenCreate,
  onOpenJoin,
  onOpenLeaderboard,
  onOpenPlus,
  onOpenSettings,
  onHomeClick,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#F4F6F0]/90 backdrop-blur-md border-b border-[#E2E7D8] px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand / Logo */}
        <button
          onClick={onHomeClick}
          className="flex items-center gap-2.5 group focus:outline-none cursor-pointer"
        >
          <div className="w-10 h-10 rounded-2xl bg-[#2E5A44] flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-105">
            <Shield className="w-5 h-5 text-[#A3C9A8]" />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-xl tracking-tight text-[#1C3A2B]">Huddle</span>
              <span className="text-[10px] font-semibold bg-[#2E5A44]/10 text-[#2E5A44] px-1.5 py-0.5 rounded-full uppercase tracking-wider">
                Pact
              </span>
            </div>
            <p className="text-xs text-[#5C6E60] hidden sm:block font-medium">Shared Phone Discipline</p>
          </div>
        </button>

        {/* Global Streak Pill & Navigation Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Total Streak Badge */}
          <div className="flex items-center gap-1.5 bg-[#FFF8F5] border border-[#FFD3C4] px-3 py-1.5 rounded-full shadow-2xs">
            <Flame className="w-4 h-4 text-[#FF6B4A] fill-[#FF6B4A]" />
            <span className="font-bold text-sm text-[#E05333]">{totalStreak}</span>
            <span className="text-xs text-[#8A5B4D] font-medium hidden md:inline">Group Days</span>
          </div>

          {/* Join Code CTA */}
          <button
            onClick={onOpenJoin}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#D5DDD0] bg-white text-[#2C4233] text-xs sm:text-sm font-semibold hover:bg-[#EBEFE6] transition-colors cursor-pointer"
          >
            <KeyRound className="w-4 h-4 text-[#4A7C59]" />
            <span className="hidden sm:inline">Join Code</span>
          </button>

          {/* Leaderboard CTA */}
          <button
            onClick={onOpenLeaderboard}
            className="p-2 sm:px-3 sm:py-1.5 rounded-xl border border-[#D5DDD0] bg-white text-[#2C4233] text-xs sm:text-sm font-semibold hover:bg-[#EBEFE6] transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Huddle Leaderboard"
          >
            <Award className="w-4 h-4 text-[#E05333]" />
            <span className="hidden md:inline">Leaderboard</span>
          </button>

          {/* Huddle Plus / Upgrade */}
          <button
            onClick={onOpenPlus}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#2E5A44] to-[#1C3A2B] text-white text-xs sm:text-sm font-semibold shadow-xs hover:opacity-95 transition-opacity cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#FFD700]" />
            <span>Plus</span>
          </button>

          {/* Create Huddle CTA */}
          <button
            onClick={onOpenCreate}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#2E5A44] text-white text-xs sm:text-sm font-semibold hover:bg-[#234735] transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Huddle</span>
          </button>

          {/* User Settings */}
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl bg-white border border-[#D5DDD0] text-[#3D5243] hover:bg-[#EBEFE6] transition-colors cursor-pointer flex items-center justify-center"
            title="Settings & Profile"
          >
            <span className="text-base leading-none mr-1 sm:mr-0">{currentUser.avatar}</span>
            <Settings className="w-4 h-4 hidden sm:inline text-[#5C6E60]" />
          </button>
        </div>
      </div>
    </header>
  );
};
