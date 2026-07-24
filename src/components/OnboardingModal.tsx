import React, { useState } from 'react';
import { Shield, Lock, Users, Flame, ArrowRight, Check } from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onClose }) => {
  const [slideIndex, setSlideIndex] = useState(0);

  if (!isOpen) return null;

  const slides = [
    {
      icon: Shield,
      iconBg: 'bg-[#2E5A44]/10 text-[#2E5A44]',
      title: 'Welcome to Huddle',
      subtitle: 'Lock your phones down together. Break it, and everyone loses the streak.',
      description: 'Huddle turns phone discipline from a lonely personal struggle into a team sport nobody wants to be the one to ruin.',
      highlight: 'Shared phone-free focus for families, study groups & classrooms.',
    },
    {
      icon: Flame,
      iconBg: 'bg-[#FF6B4A]/10 text-[#FF6B4A]',
      title: 'The Shared Streak Rule',
      subtitle: 'One broken phone resets the whole group’s streak to zero.',
      description: 'When a Huddle session starts, everyone’s screen turns into a calm lock screen. If anyone switches apps or leaves, the server detects it and the streak resets for everyone.',
      highlight: 'Social accountability replaces fragile individual willpower.',
    },
    {
      icon: Users,
      iconBg: 'bg-[#4A7C59]/10 text-[#4A7C59]',
      title: 'Real World Rewards',
      subtitle: 'Set rewards your group actually cares about.',
      description: 'Parents and study leads can attach reward milestones like Friday Movie Night, Pizza Parties, or Extra Credit. Complete sessions together to unlock them!',
      highlight: 'Start a Family Pact, Study Hour, or Dorm Deep Work block today.',
    },
  ];

  const current = slides[slideIndex];
  const IconComponent = current.icon;

  const handleNext = () => {
    if (slideIndex < slides.length - 1) {
      setSlideIndex(slideIndex + 1);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#F9FBF7] border border-[#E0E7D8] rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative overflow-hidden flex flex-col justify-between min-h-[460px]">
        {/* Top bar with slide dots */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-1.5">
              {slides.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === slideIndex ? 'w-8 bg-[#2E5A44]' : 'w-2 bg-[#D0D9C6]'
                  }`}
                />
              ))}
            </div>
            <button
              onClick={onClose}
              className="text-xs font-semibold text-[#5C6E60] hover:text-[#1C3A2B] px-2 py-1 rounded-lg hover:bg-[#EBEFE6] transition-colors cursor-pointer"
            >
              Skip
            </button>
          </div>

          {/* Slide Visual Header */}
          <div className="flex flex-col items-center text-center my-4">
            <div className={`w-16 h-16 rounded-3xl ${current.iconBg} flex items-center justify-center mb-4 shadow-sm`}>
              <IconComponent className="w-8 h-8" />
            </div>

            <h2 className="text-2xl font-bold text-[#1C3A2B] mb-2">{current.title}</h2>
            <p className="text-sm font-semibold text-[#E05333] mb-3">{current.subtitle}</p>
            <p className="text-sm text-[#4A5D4E] leading-relaxed mb-4">{current.description}</p>

            <div className="bg-[#EDF2E8] border border-[#D5E0CC] rounded-2xl p-3 text-xs text-[#2E5A44] font-medium w-full flex items-center justify-center gap-2">
              <Lock className="w-4 h-4 text-[#4A7C59] shrink-0" />
              <span>{current.highlight}</span>
            </div>
          </div>
        </div>

        {/* Bottom CTA Button */}
        <div className="pt-4 mt-auto">
          <button
            onClick={handleNext}
            className="w-full py-3.5 px-6 rounded-2xl bg-[#2E5A44] hover:bg-[#234735] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer group"
          >
            <span>{slideIndex === slides.length - 1 ? "Let's Lock In" : 'Next'}</span>
            {slideIndex === slides.length - 1 ? (
              <Check className="w-4 h-4" />
            ) : (
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
