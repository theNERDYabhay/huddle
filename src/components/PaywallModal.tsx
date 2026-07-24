import React, { useState } from 'react';
import { Sparkles, Check, X, Shield, Star, Heart } from 'lucide-react';

interface PaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubscribe: () => void;
}

export const PaywallModal: React.FC<PaywallModalProps> = ({ isOpen, onClose, onSubscribe }) => {
  const [billingCycle, setBillingCycle] = useState<'annual' | 'monthly'>('annual');

  if (!isOpen) return null;

  const features = [
    'Unlimited Huddles & Member Seats (Family, Friends, Classrooms)',
    'Custom Reward Ladder Templates & Unlimited Milestone Perks',
    'Recurring & Scheduled Huddles with Smart Group Nudges',
    'Advanced Focus Analytics & Weekly Discipline Reports',
    'Premium HD Recap Card Themes ("Midnight Focus", "Golden Perk")',
    'School & Teacher Class-Wide Roster Management Mode',
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#FAFBF8] border border-[#E0E7D8] rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        {/* Top Decorative Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#E2E8D8] mb-6">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-r from-[#2E5A44] to-[#1C3A2B] text-[#FFD700] flex items-center justify-center shadow-xs">
              <Sparkles className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#1C3A2B]">Huddle Plus</h2>
              <p className="text-xs text-[#5C6E60]">Elevate your family or class phone discipline pact.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-[#5C6E60] hover:bg-[#EBEFE6] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pricing Toggle */}
        <div className="bg-[#EDF2E8] p-1.5 rounded-2xl flex items-center mb-6">
          <button
            onClick={() => setBillingCycle('annual')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              billingCycle === 'annual'
                ? 'bg-[#2E5A44] text-white shadow-xs'
                : 'text-[#3D5243] hover:text-[#1C3A2B]'
            }`}
          >
            <span>Annual $29.99/yr</span>
            <span className="bg-[#FF6B4A] text-white text-[9px] uppercase px-1.5 py-0.5 rounded-md">Save 50%</span>
          </button>

          <button
            onClick={() => setBillingCycle('monthly')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              billingCycle === 'monthly'
                ? 'bg-[#2E5A44] text-white shadow-xs'
                : 'text-[#3D5243] hover:text-[#1C3A2B]'
            }`}
          >
            <span>Monthly $4.99/mo</span>
          </button>
        </div>

        {/* Feature List */}
        <div className="space-y-3 mb-6">
          {features.map((feat, idx) => (
            <div key={idx} className="flex items-start gap-2.5 text-xs text-[#2C4233]">
              <div className="w-5 h-5 rounded-full bg-[#EDF2E8] text-[#2E5A44] flex items-center justify-center shrink-0 font-bold text-[10px] mt-0.5">
                ✓
              </div>
              <span className="font-semibold leading-relaxed">{feat}</span>
            </div>
          ))}
        </div>

        {/* Subscribe CTA */}
        <button
          onClick={() => {
            onSubscribe();
            onClose();
          }}
          className="w-full py-4 rounded-2xl bg-[#FF6B4A] hover:bg-[#E05333] text-white font-extrabold text-sm shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-[#FFD700]" />
          <span>Start 7-Day Free Trial ({billingCycle === 'annual' ? '$29.99/yr' : '$4.99/mo'})</span>
        </button>

        <p className="text-[11px] text-center text-[#5C6E60] mt-3">
          No ads ever • Cancel anytime in Settings • Guaranteed parent-approved trust
        </p>
      </div>
    </div>
  );
};
