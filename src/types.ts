export type HuddleCategory = 'Family' | 'Friends' | 'Classroom' | 'Work' | 'Custom';

export type ParticipantRole = 'admin' | 'member';

export type ParticipantSessionStatus = 'waiting' | 'locked_in' | 'broken' | 'completed';

export type SessionStatus = 'scheduled' | 'waiting' | 'active' | 'completed' | 'failed';

export interface User {
  id: string;
  displayName: string;
  avatar: string;
  role: ParticipantRole;
  isPlus: boolean;
  email?: string;
}

export interface RewardMilestone {
  id: string;
  huddleId: string;
  streakThreshold: number;
  rewardDescription: string;
  iconName?: string;
  achieved: boolean;
  achievedAt?: string;
}

export interface HuddleMember {
  id: string;
  huddleId: string;
  userId: string;
  displayName: string;
  avatar: string;
  role: ParticipantRole;
  isBot?: boolean;
  joinedAt: string;
}

export interface ParticipantStatus {
  id: string;
  sessionId: string;
  userId: string;
  displayName: string;
  avatar: string;
  isBot?: boolean;
  status: ParticipantSessionStatus;
  brokeAt?: string;
  graceWarnings?: number;
}

export interface Session {
  id: string;
  huddleId: string;
  huddleName: string;
  durationMinutes: number;
  scheduledStart: string;
  startedAt?: string;
  endedAt?: string;
  status: SessionStatus;
  streakContinued?: boolean;
  brokenByUserId?: string;
  brokenByUserName?: string;
  participants: ParticipantStatus[];
}

export interface Huddle {
  id: string;
  name: string;
  category: HuddleCategory;
  joinCode: string;
  adminUserId: string;
  adminName: string;
  currentStreakCount: number;
  bestStreakCount: number;
  totalFocusedMinutes: number;
  completedSessionsCount: number;
  isRecurring: boolean;
  recurrenceSchedule?: string;
  createdAt: string;
  members: HuddleMember[];
  rewards: RewardMilestone[];
  currentSession?: Session;
  lastSession?: Session;
}

export interface LeaderboardEntry {
  huddleId: string;
  name: string;
  category: HuddleCategory;
  currentStreakCount: number;
  totalFocusedMinutes: number;
  memberCount: number;
  adminName: string;
  rank: number;
}

export interface UserAnalytics {
  totalFocusHours: number;
  totalSessions: number;
  currentActiveHuddles: number;
  longestGroupStreak: number;
  weeklyFocusMinutes: { day: string; minutes: number }[];
}
