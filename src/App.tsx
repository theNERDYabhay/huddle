/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Huddle, Session, LeaderboardEntry, User } from './types';
import {
  fetchHuddles,
  createHuddle,
  joinHuddle,
  addRewardMilestone,
  deleteRewardMilestone,
  botSimulatorAction,
  startSession,
  reportSessionBreak,
  completeSession,
  exitSession,
  fetchLeaderboard,
  resetSeedData,
  subscribeToEvents,
} from './lib/api';

import { Navbar } from './components/Navbar';
import { OnboardingModal } from './components/OnboardingModal';
import { HomeView } from './components/HomeView';
import { CreateHuddleModal } from './components/CreateHuddleModal';
import { JoinHuddleModal } from './components/JoinHuddleModal';
import { WaitingRoomView } from './components/WaitingRoomView';
import { LockScreenView } from './components/LockScreenView';
import { SessionRecapView } from './components/SessionRecapView';
import { RecapCardModal } from './components/RecapCardModal';
import { RewardLadderView } from './components/RewardLadderView';
import { LeaderboardView } from './components/LeaderboardView';
import { PaywallModal } from './components/PaywallModal';
import { ProfileSettingsModal } from './components/ProfileSettingsModal';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User>({
    id: 'user-me',
    displayName: 'Alex',
    avatar: '🌱',
    role: 'admin',
    isPlus: false,
  });

  const [huddles, setHuddles] = useState<Huddle[]>([]);
  const [selectedHuddle, setSelectedHuddle] = useState<Huddle | null>(null);
  const [activeSession, setActiveSession] = useState<Session | null>(null);
  const [lastCompletedSession, setLastCompletedSession] = useState<Session | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  // Navigation state
  const [currentView, setCurrentView] = useState<
    'home' | 'waiting-room' | 'lock-screen' | 'session-recap' | 'reward-ladder' | 'leaderboard'
  >('home');

  // Modals state
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showCardModal, setShowCardModal] = useState(false);
  const [showPlusModal, setShowPlusModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Load Huddles on mount
  const loadInitialData = async () => {
    try {
      const data = await fetchHuddles();
      setHuddles(data);

      if (data.length > 0 && !selectedHuddle) {
        setSelectedHuddle(data[0]);
      }
    } catch (err) {
      console.error('Failed to load initial huddles:', err);
    }
  };

  useEffect(() => {
    loadInitialData();

    // Check onboarding
    const seenOnboarding = localStorage.getItem('huddle_onboarding_seen');
    if (!seenOnboarding) {
      setShowOnboarding(true);
      localStorage.setItem('huddle_onboarding_seen', 'true');
    }

    // Subscribe to SSE Realtime events
    const unsubscribe = subscribeToEvents((type, data) => {
      if (type === 'huddle:updated' || type === 'huddle:created' || type === 'huddle:reset') {
        loadInitialData();
      } else if (type === 'session:started') {
        loadInitialData();
      } else if (type === 'session:broken' || type === 'session:completed') {
        loadInitialData();
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Compute total streak days
  const totalStreakDays = huddles.reduce((acc, h) => acc + h.currentStreakCount, 0);

  // Handlers
  const handleSelectHuddle = (huddle: Huddle) => {
    setSelectedHuddle(huddle);
    if (huddle.currentSession) {
      setActiveSession(huddle.currentSession);
      setCurrentView('lock-screen');
    } else {
      setCurrentView('waiting-room');
    }
  };

  const handleCreateHuddle = async (data: any) => {
    try {
      const created = await createHuddle(data);
      await loadInitialData();
      setSelectedHuddle(created);
      setCurrentView('waiting-room');
    } catch (e) {
      console.error(e);
    }
  };

  const handleJoinHuddle = async (code: string, displayName: string, avatar: string) => {
    const joined = await joinHuddle(code, displayName, avatar);
    setCurrentUser(prev => ({ ...prev, displayName, avatar }));
    await loadInitialData();
    setSelectedHuddle(joined);
    setCurrentView('waiting-room');
  };

  const handleStartSession = async (durationMinutes: number) => {
    if (!selectedHuddle) return;
    try {
      const session = await startSession(selectedHuddle.id, durationMinutes);
      setActiveSession(session);
      setCurrentView('lock-screen');
      await loadInitialData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleReportBreak = async (userId?: string, userName?: string) => {
    if (!activeSession) return;
    try {
      const result = await reportSessionBreak(activeSession.id, userId || currentUser.id, userName || currentUser.displayName);
      setActiveSession(null);
      setLastCompletedSession(result.session);
      setSelectedHuddle(result.huddle);
      setCurrentView('session-recap');
      await loadInitialData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCompleteSession = async () => {
    if (!activeSession) return;
    try {
      const result = await completeSession(activeSession.id);
      setActiveSession(null);
      setLastCompletedSession(result.session);
      setSelectedHuddle(result.huddle);
      setCurrentView('session-recap');
      await loadInitialData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleEmergencyExit = async () => {
    if (!activeSession) return;
    try {
      await handleReportBreak(currentUser.id, currentUser.displayName);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddBot = async (botName: string, botAvatar: string) => {
    if (!selectedHuddle) return;
    try {
      const updated = await botSimulatorAction(selectedHuddle.id, 'add-bot', botName, botAvatar);
      setSelectedHuddle(updated);
      await loadInitialData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleTriggerBotBreak = async () => {
    if (!selectedHuddle || !activeSession) return;
    try {
      const updated = await botSimulatorAction(selectedHuddle.id, 'trigger-bot-break');
      setSelectedHuddle(updated);
      setActiveSession(null);
      if (updated.lastSession) {
        setLastCompletedSession(updated.lastSession);
      }
      setCurrentView('session-recap');
      await loadInitialData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddMilestone = async (threshold: number, rewardDescription: string) => {
    if (!selectedHuddle) return;
    const updated = await addRewardMilestone(selectedHuddle.id, { streakThreshold: threshold, rewardDescription });
    setSelectedHuddle(updated);
    await loadInitialData();
  };

  const handleDeleteMilestone = async (rewardId: string) => {
    if (!selectedHuddle) return;
    const updated = await deleteRewardMilestone(selectedHuddle.id, rewardId);
    setSelectedHuddle(updated);
    await loadInitialData();
  };

  const handleOpenLeaderboard = async () => {
    try {
      const data = await fetchLeaderboard();
      setLeaderboard(data);
      setCurrentView('leaderboard');
    } catch (e) {
      console.error(e);
    }
  };

  const handleResetData = async () => {
    const fresh = await resetSeedData();
    setHuddles(fresh);
    if (fresh.length > 0) setSelectedHuddle(fresh[0]);
    setCurrentView('home');
  };

  return (
    <div className="min-h-screen bg-[#F4F6F0] text-[#1C3A2B] font-sans antialiased flex flex-col selection:bg-[#2E5A44]/20">
      {/* Top Navbar */}
      <Navbar
        currentUser={currentUser}
        totalStreak={totalStreakDays}
        onOpenCreate={() => setShowCreateModal(true)}
        onOpenJoin={() => setShowJoinModal(true)}
        onOpenLeaderboard={handleOpenLeaderboard}
        onOpenPlus={() => setShowPlusModal(true)}
        onOpenSettings={() => setShowSettingsModal(true)}
        onHomeClick={() => setCurrentView('home')}
      />

      {/* Main View Router */}
      <main className="flex-1">
        {currentView === 'home' && (
          <HomeView
            huddles={huddles}
            onSelectHuddle={handleSelectHuddle}
            onOpenCreate={() => setShowCreateModal(true)}
            onOpenJoin={() => setShowJoinModal(true)}
            onOpenLadder={huddle => {
              setSelectedHuddle(huddle);
              setCurrentView('reward-ladder');
            }}
            onOpenRecap={(huddle, session) => {
              setSelectedHuddle(huddle);
              setLastCompletedSession(session);
              setCurrentView('session-recap');
            }}
          />
        )}

        {currentView === 'waiting-room' && selectedHuddle && (
          <WaitingRoomView
            huddle={selectedHuddle}
            onStartSession={handleStartSession}
            onAddBot={handleAddBot}
            onBack={() => setCurrentView('home')}
            onOpenLadder={() => setCurrentView('reward-ladder')}
          />
        )}

        {currentView === 'lock-screen' && selectedHuddle && activeSession && (
          <LockScreenView
            huddle={selectedHuddle}
            session={activeSession}
            onReportBreak={handleReportBreak}
            onCompleteSession={handleCompleteSession}
            onEmergencyExit={handleEmergencyExit}
            onTriggerBotBreak={handleTriggerBotBreak}
          />
        )}

        {currentView === 'session-recap' && selectedHuddle && lastCompletedSession && (
          <SessionRecapView
            huddle={selectedHuddle}
            session={lastCompletedSession}
            onOpenCardGenerator={() => setShowCardModal(true)}
            onStartAnother={() => setCurrentView('waiting-room')}
            onHomeClick={() => setCurrentView('home')}
          />
        )}

        {currentView === 'reward-ladder' && selectedHuddle && (
          <RewardLadderView
            huddle={selectedHuddle}
            onAddMilestone={handleAddMilestone}
            onDeleteMilestone={handleDeleteMilestone}
            onBack={() => setCurrentView('home')}
          />
        )}

        {currentView === 'leaderboard' && (
          <LeaderboardView
            entries={leaderboard}
            onBack={() => setCurrentView('home')}
          />
        )}
      </main>

      {/* Modals */}
      <OnboardingModal
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
      />

      <CreateHuddleModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreateHuddle}
      />

      <JoinHuddleModal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        onJoin={handleJoinHuddle}
      />

      {selectedHuddle && lastCompletedSession && (
        <RecapCardModal
          isOpen={showCardModal}
          onClose={() => setShowCardModal(false)}
          huddle={selectedHuddle}
          session={lastCompletedSession}
        />
      )}

      <PaywallModal
        isOpen={showPlusModal}
        onClose={() => setShowPlusModal(false)}
        onSubscribe={() => setCurrentUser(prev => ({ ...prev, isPlus: true }))}
      />

      <ProfileSettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        currentUser={currentUser}
        onUpdateUser={updated => setCurrentUser(prev => ({ ...prev, ...updated }))}
        onResetData={handleResetData}
        onOpenPlus={() => setShowPlusModal(true)}
      />
    </div>
  );
}
