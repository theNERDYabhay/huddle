import { Huddle, Session, LeaderboardEntry, UserAnalytics } from '../types';

export async function fetchHuddles(): Promise<Huddle[]> {
  const res = await fetch('/api/huddles');
  if (!res.ok) throw new Error('Failed to fetch huddles');
  return res.json();
}

export async function createHuddle(data: {
  name: string;
  category: string;
  durationMinutes: number;
  rewards: { streakThreshold: number; rewardDescription: string }[];
  isRecurring?: boolean;
  recurrenceSchedule?: string;
}): Promise<Huddle> {
  const res = await fetch('/api/huddles', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to create huddle');
  return res.json();
}

export async function joinHuddle(joinCode: string, displayName?: string, avatar?: string): Promise<Huddle> {
  const res = await fetch('/api/huddles/join', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ joinCode, displayName, avatar }),
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error || 'Invalid join code');
  }
  return res.json();
}

export async function addRewardMilestone(huddleId: string, data: { streakThreshold: number; rewardDescription: string; iconName?: string }): Promise<Huddle> {
  const res = await fetch(`/api/huddles/${huddleId}/rewards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Failed to add reward milestone');
  return res.json();
}

export async function deleteRewardMilestone(huddleId: string, rewardId: string): Promise<Huddle> {
  const res = await fetch(`/api/huddles/${huddleId}/rewards/${rewardId}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete reward milestone');
  return res.json();
}

export async function botSimulatorAction(huddleId: string, action: 'add-bot' | 'trigger-bot-break', botName?: string, botAvatar?: string): Promise<Huddle> {
  const res = await fetch(`/api/huddles/${huddleId}/bot-action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, botName, botAvatar }),
  });
  if (!res.ok) throw new Error('Failed simulator action');
  return res.json();
}

export async function startSession(huddleId: string, durationMinutes: number): Promise<Session> {
  const res = await fetch('/api/sessions/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ huddleId, durationMinutes }),
  });
  if (!res.ok) throw new Error('Failed to start session');
  return res.json();
}

export async function reportSessionBreak(sessionId: string, userId?: string, userName?: string): Promise<{ huddle: Huddle; session: Session }> {
  const res = await fetch(`/api/sessions/${sessionId}/break`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, userName }),
  });
  if (!res.ok) throw new Error('Failed to report break');
  return res.json();
}

export async function completeSession(sessionId: string): Promise<{ huddle: Huddle; session: Session }> {
  const res = await fetch(`/api/sessions/${sessionId}/complete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  if (!res.ok) throw new Error('Failed to complete session');
  return res.json();
}

export async function exitSession(sessionId: string): Promise<void> {
  await fetch(`/api/sessions/${sessionId}/exit`, {
    method: 'POST',
  });
}

export async function fetchLeaderboard(): Promise<LeaderboardEntry[]> {
  const res = await fetch('/api/leaderboard');
  if (!res.ok) throw new Error('Failed to fetch leaderboard');
  return res.json();
}

export async function fetchAnalytics(): Promise<UserAnalytics> {
  const res = await fetch('/api/analytics');
  if (!res.ok) throw new Error('Failed to fetch analytics');
  return res.json();
}

export async function resetSeedData(): Promise<Huddle[]> {
  const res = await fetch('/api/seed-reset', { method: 'POST' });
  const data = await res.json();
  return data.huddles;
}

// SSE Subscription Hook Helper
export function subscribeToEvents(onEvent: (type: string, data: any) => void): () => void {
  const eventSource = new EventSource('/api/events');

  const handler = (event: MessageEvent, eventName: string) => {
    try {
      const data = JSON.parse(event.data);
      onEvent(eventName, data);
    } catch (e) {
      // JSON parse error
    }
  };

  eventSource.addEventListener('huddle:created', e => handler(e, 'huddle:created'));
  eventSource.addEventListener('huddle:updated', e => handler(e, 'huddle:updated'));
  eventSource.addEventListener('huddle:reset', e => handler(e, 'huddle:reset'));
  eventSource.addEventListener('session:started', e => handler(e, 'session:started'));
  eventSource.addEventListener('session:broken', e => handler(e, 'session:broken'));
  eventSource.addEventListener('session:completed', e => handler(e, 'session:completed'));

  return () => {
    eventSource.close();
  };
}
