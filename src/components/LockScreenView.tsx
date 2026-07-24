import React, { useState, useEffect, useRef } from 'react';
import { Huddle, Session, ParticipantStatus } from '../types';
import { Shield, Flame, AlertTriangle, Eye, EyeOff, Moon, Check, X, LogOut, Sparkles } from 'lucide-react';
import { soundManager } from '../lib/sound';

interface LockScreenViewProps {
  huddle: Huddle;
  session: Session;
  onReportBreak: (userId?: string, userName?: string) => void;
  onCompleteSession: () => void;
  onEmergencyExit: () => void;
  onTriggerBotBreak?: () => void;
}

export const LockScreenView: React.FC<LockScreenViewProps> = ({
  huddle,
  session,
  onReportBreak,
  onCompleteSession,
  onEmergencyExit,
  onTriggerBotBreak,
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState(() => {
    return session.durationMinutes * 60;
  });

  const [graceSeconds, setGraceSeconds] = useState<number | null>(null);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [showDNDGuide, setShowDNDGuide] = useState(false);
  const [userHasBroken, setUserHasBroken] = useState(false);

  const graceTimerRef = useRef<any>(null);

  // Timer countdown
  useEffect(() => {
    if (secondsRemaining <= 0) {
      soundManager.playCompletionChime();
      onCompleteSession();
      return;
    }

    const interval = setInterval(() => {
      setSecondsRemaining(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          soundManager.playCompletionChime();
          onCompleteSession();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [secondsRemaining, onCompleteSession]);

  // Page Visibility API & Window Blur Break Detection
  useEffect(() => {
    const handleVisibilityOrBlur = () => {
      if (document.hidden || !document.hasFocus()) {
        // User switched tabs or navigated away!
        if (userHasBroken || session.status === 'failed' || secondsRemaining <= 0) return;

        if (graceSeconds === null) {
          soundManager.playWarningTone();
          setGraceSeconds(3);

          graceTimerRef.current = setInterval(() => {
            setGraceSeconds(prev => {
              if (prev === null) return null;
              if (prev <= 1) {
                clearInterval(graceTimerRef.current);
                setUserHasBroken(true);
                onReportBreak('user-me', 'You');
                return null;
              }
              return prev - 1;
            });
          }, 1000);
        }
      } else {
        // User returned to tab!
        if (graceSeconds !== null && graceSeconds > 0) {
          clearInterval(graceTimerRef.current);
          setGraceSeconds(null);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrBlur);
    window.addEventListener('blur', handleVisibilityOrBlur);
    window.addEventListener('focus', handleVisibilityOrBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityOrBlur);
      window.removeEventListener('blur', handleVisibilityOrBlur);
      window.removeEventListener('focus', handleVisibilityOrBlur);
      if (graceTimerRef.current) clearInterval(graceTimerRef.current);
    };
  }, [graceSeconds, userHasBroken, session.status, secondsRemaining, onReportBreak]);

  // Format seconds to MM:SS
  const mins = Math.floor(secondsRemaining / 60);
  const secs = secondsRemaining % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const progressPercent = Math.max(0, Math.min(100, ((session.durationMinutes * 60 - secondsRemaining) / (session.durationMinutes * 60)) * 100));

  const brokenParticipant = session.participants.find(p => p.status === 'broken');

  return (
    <div className="fixed inset-0 z-50 bg-[#1C3026] text-[#F0F4EC] flex flex-col justify-between p-6 sm:p-10 select-none overflow-hidden">
      {/* Background Calm Breathing Ring Pulse */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
        <div className="w-[500px] h-[500px] rounded-full border border-[#88B04B] animate-ping duration-[4000ms]" />
        <div className="w-[300px] h-[300px] rounded-full border border-[#4A7C59] absolute" />
      </div>

      {/* Top Header Bar */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#2E5A44] flex items-center justify-center border border-white/10">
            <Shield className="w-4 h-4 text-[#A3C9A8]" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white tracking-wide">{session.huddleName}</h2>
            <p className="text-[11px] text-[#A3C9A8]">Huddle Locked • Shared Phone Pact</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* DND / Grayscale Helper */}
          <button
            onClick={() => setShowDNDGuide(!showDNDGuide)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold text-[#D0E2D4] transition-colors cursor-pointer"
          >
            <Moon className="w-3.5 h-3.5 text-[#FFD700]" />
            <span className="hidden sm:inline">Grayscale Guide</span>
          </button>

          {/* Emergency Exit */}
          <button
            onClick={() => setShowExitConfirm(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-950/40 hover:bg-red-900/50 border border-red-500/20 text-xs font-semibold text-red-300 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Exit</span>
          </button>
        </div>
      </div>

      {/* Main Center Timer Display */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center my-auto py-8">
        {/* Streak Flame Badge */}
        <div className="flex items-center gap-2 bg-[#FF6B4A]/10 border border-[#FF6B4A]/30 px-4 py-1.5 rounded-full mb-6">
          <Flame className="w-4 h-4 text-[#FF6B4A] fill-[#FF6B4A]" />
          <span className="text-xs font-extrabold text-[#FF8C66] tracking-wider uppercase">
            {huddle.currentStreakCount} Day Streak at Stake
          </span>
        </div>

        {/* Big Minimal Timer */}
        <div className="text-6xl sm:text-8xl font-black font-mono tracking-tight text-white mb-4 drop-shadow-md">
          {formattedTime}
        </div>

        {/* Progress Bar */}
        <div className="w-64 max-w-full h-2 bg-white/10 rounded-full overflow-hidden mb-8 border border-white/5">
          <div
            className="h-full bg-gradient-to-r from-[#4A7C59] to-[#88B04B] transition-all duration-1000 ease-linear"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Status Alert if Disrupted */}
        {brokenParticipant ? (
          <div className="bg-red-900/80 border border-red-500/50 p-4 rounded-2xl max-w-md w-full text-center space-y-1 animate-bounce">
            <div className="flex items-center justify-center gap-2 text-red-200 font-bold text-sm">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <span>Huddle Pact Disrupted!</span>
            </div>
            <p className="text-xs text-red-100">
              {brokenParticipant.displayName} switched apps or exited. The group streak has been reset to 0.
            </p>
          </div>
        ) : (
          <p className="text-xs sm:text-sm text-[#A3C9A8] font-medium max-w-sm">
            Keep this screen open. Leaving the app will trigger a break and reset your group's streak.
          </p>
        )}
      </div>

      {/* Bottom Participant Huddle Ring */}
      <div className="relative z-10 bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-4 sm:p-6 space-y-3 max-w-2xl mx-auto w-full">
        <div className="flex items-center justify-between text-xs text-[#A3C9A8] font-medium">
          <span className="flex items-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-[#88B04B]" />
            <span>Group Locked-In Status</span>
          </span>

          {/* Simulator button for test reviewers */}
          {onTriggerBotBreak && !brokenParticipant && (
            <button
              onClick={onTriggerBotBreak}
              className="text-[10px] font-bold text-amber-300 bg-amber-950/50 border border-amber-500/30 px-2.5 py-1 rounded-lg hover:bg-amber-900/50 transition-colors cursor-pointer"
            >
              ⚡ Test: Simulate Bot Break
            </button>
          )}
        </div>

        {/* Participant Avatars */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {session.participants.map(p => {
            const isBroken = p.status === 'broken';

            return (
              <div
                key={p.id}
                className={`p-2.5 rounded-2xl border flex items-center gap-2.5 transition-all ${
                  isBroken
                    ? 'bg-red-950/60 border-red-500/40 text-red-200'
                    : 'bg-white/5 border-white/10 text-white'
                }`}
              >
                <div className="relative shrink-0">
                  <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-base">
                    {p.avatar}
                  </div>
                  <div
                    className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                      isBroken ? 'bg-red-500 text-white' : 'bg-[#88B04B] text-[#1C3026]'
                    }`}
                  >
                    {isBroken ? '✕' : '✓'}
                  </div>
                </div>

                <div className="overflow-hidden">
                  <p className="text-xs font-bold truncate">{p.displayName}</p>
                  <p className="text-[10px] text-[#A3C9A8] truncate">
                    {isBroken ? 'App Switched' : 'Locked In'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Grace Period Warning Overlay */}
      {graceSeconds !== null && (
        <div className="fixed inset-0 z-50 bg-red-950/90 backdrop-blur-md flex items-center justify-center p-6 text-center animate-fade-in">
          <div className="bg-[#2D1212] border-2 border-red-500 rounded-3xl max-w-sm w-full p-6 text-white space-y-4 shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center mx-auto animate-pulse">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <h3 className="text-2xl font-black text-red-300">Return to Huddle!</h3>
            <p className="text-xs text-red-200 leading-relaxed">
              You navigated away or switched tabs. Return immediately or your group's streak resets!
            </p>

            <div className="text-5xl font-black font-mono text-red-400 py-2">
              00:0{graceSeconds}
            </div>

            <p className="text-[11px] text-red-300/80">Grace period remaining...</p>
          </div>
        </div>
      )}

      {/* Grayscale / Focus Guide Modal */}
      {showDNDGuide && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#23382D] border border-[#3E5C4B] rounded-3xl max-w-md w-full p-6 text-white space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Moon className="w-5 h-5 text-[#FFD700]" />
                <h3 className="font-bold text-base">Enable Grayscale / Focus Mode</h3>
              </div>
              <button onClick={() => setShowDNDGuide(false)} className="text-white/60 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#A3C9A8] leading-relaxed">
              Adding grayscale mode removes colorful app triggers and makes your phone dramatically less tempting during Huddles:
            </p>

            <div className="space-y-2 text-xs">
              <div className="bg-white/5 p-3 rounded-2xl border border-white/10">
                <p className="font-bold text-white mb-1">📱 iPhone / iOS:</p>
                <p className="text-[#A3C9A8]">Settings → Accessibility → Display & Text Size → Color Filters → Grayscale (Triple-click side button shortcut).</p>
              </div>

              <div className="bg-white/5 p-3 rounded-2xl border border-white/10">
                <p className="font-bold text-white mb-1">🤖 Android:</p>
                <p className="text-[#A3C9A8]">Settings → Digital Wellbeing & Parental Controls → Bedtime Mode / Focus Mode → Grayscale.</p>
              </div>
            </div>

            <button
              onClick={() => setShowDNDGuide(false)}
              className="w-full py-2.5 rounded-xl bg-[#4A7C59] text-white font-bold text-xs hover:bg-[#3D684A] transition-colors cursor-pointer"
            >
              Got It, Back to Huddle
            </button>
          </div>
        </div>
      )}

      {/* Exit Confirmation Modal */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#23382D] border border-red-500/30 rounded-3xl max-w-md w-full p-6 text-white space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-bold text-lg text-white">Exit Session Early?</h3>
            </div>

            <p className="text-xs text-[#D0E2D4] leading-relaxed">
              Exiting now will count as a break and reset your group's <strong>{huddle.currentStreakCount}-day streak</strong> to 0 for everyone. Are you sure?
            </p>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowExitConfirm(false)}
                className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                Stay Locked In
              </button>

              <button
                onClick={() => {
                  setShowExitConfirm(false);
                  onEmergencyExit();
                }}
                className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors cursor-pointer"
              >
                Exit & Reset Streak
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
