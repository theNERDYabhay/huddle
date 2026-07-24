import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { Huddle, Session, ParticipantStatus, HuddleMember, RewardMilestone, LeaderboardEntry, UserAnalytics } from './src/types';

const app = express();
const PORT = 3000;

app.use(express.json());

// In-Memory Data Store
let huddles: Huddle[] = [];
let activeSSEClients: Response[] = [];

// Helper to broadcast events to all SSE clients
function broadcastEvent(eventType: string, data: any) {
  const payload = `event: ${eventType}\ndata: ${JSON.stringify(data)}\n\n`;
  activeSSEClients.forEach(client => {
    try {
      client.write(payload);
    } catch (err) {
      // client disconnected
    }
  });
}

// Generate unique 6-character uppercase join code
function generateJoinCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Seed initial data
function seedInitialData() {
  const now = new Date().toISOString();

  const familyHuddle: Huddle = {
    id: 'huddle-family-1',
    name: 'Family Dinner Pact 🍽️',
    category: 'Family',
    joinCode: 'HUD789',
    adminUserId: 'user-me',
    adminName: 'You (Mom/Dad)',
    currentStreakCount: 7,
    bestStreakCount: 14,
    totalFocusedMinutes: 630,
    completedSessionsCount: 14,
    isRecurring: true,
    recurrenceSchedule: 'Every weekday at 6:30 PM',
    createdAt: now,
    members: [
      { id: 'm-1', huddleId: 'huddle-family-1', userId: 'user-me', displayName: 'Alex (You)', avatar: '🌱', role: 'admin', joinedAt: now },
      { id: 'm-2', huddleId: 'huddle-family-1', userId: 'bot-dad', displayName: 'David (Dad)', avatar: '☕', role: 'member', isBot: true, joinedAt: now },
      { id: 'm-3', huddleId: 'huddle-family-1', userId: 'bot-leo', displayName: 'Leo (14 yrs)', avatar: '🎧', role: 'member', isBot: true, joinedAt: now },
      { id: 'm-4', huddleId: 'huddle-family-1', userId: 'bot-maya', displayName: 'Maya (11 yrs)', avatar: '🎨', role: 'member', isBot: true, joinedAt: now },
    ],
    rewards: [
      { id: 'r-1', huddleId: 'huddle-family-1', streakThreshold: 5, rewardDescription: 'Friday Pizza & Movie Night 🍕🎬', iconName: 'Film', achieved: true, achievedAt: now },
      { id: 'r-2', huddleId: 'huddle-family-1', streakThreshold: 10, rewardDescription: 'Weekend Amusement Park Trip 🎡', iconName: 'Ticket', achieved: false },
      { id: 'r-3', huddleId: 'huddle-family-1', streakThreshold: 20, rewardDescription: 'New Board Game Choice 🎲', iconName: 'Gamepad', achieved: false },
    ],
  };

  const classHuddle: Huddle = {
    id: 'huddle-class-1',
    name: 'AP Bio Exam Study Group 📚',
    category: 'Classroom',
    joinCode: 'BIO404',
    adminUserId: 'bot-teacher',
    adminName: 'Ms. Rivera',
    currentStreakCount: 4,
    bestStreakCount: 8,
    totalFocusedMinutes: 360,
    completedSessionsCount: 8,
    isRecurring: true,
    recurrenceSchedule: 'Mon/Wed/Fri at 7:00 PM',
    createdAt: now,
    members: [
      { id: 'm-10', huddleId: 'huddle-class-1', userId: 'user-me', displayName: 'Alex (You)', avatar: '🌱', role: 'member', joinedAt: now },
      { id: 'm-11', huddleId: 'huddle-class-1', userId: 'bot-teacher', displayName: 'Ms. Rivera', avatar: '🔬', role: 'admin', isBot: true, joinedAt: now },
      { id: 'm-12', huddleId: 'huddle-class-1', userId: 'bot-sam', displayName: 'Sam W.', avatar: '🛹', role: 'member', isBot: true, joinedAt: now },
      { id: 'm-13', huddleId: 'huddle-class-1', userId: 'bot-priya', displayName: 'Priya K.', avatar: '📚', role: 'member', isBot: true, joinedAt: now },
      { id: 'm-14', huddleId: 'huddle-class-1', userId: 'bot-charlie', displayName: 'Charlie B.', avatar: '⚽', role: 'member', isBot: true, joinedAt: now },
    ],
    rewards: [
      { id: 'r-10', huddleId: 'huddle-class-1', streakThreshold: 5, rewardDescription: 'Extra Credit Bonus Points 🌟', iconName: 'Award', achieved: false },
      { id: 'r-11', huddleId: 'huddle-class-1', streakThreshold: 10, rewardDescription: 'Class Donut Breakfast 🍩', iconName: 'Coffee', achieved: false },
    ],
  };

  const friendsHuddle: Huddle = {
    id: 'huddle-friends-1',
    name: 'Dorm Unplug & Deep Work 🏠',
    category: 'Friends',
    joinCode: 'DORM99',
    adminUserId: 'user-me',
    adminName: 'Alex (You)',
    currentStreakCount: 12,
    bestStreakCount: 12,
    totalFocusedMinutes: 1080,
    completedSessionsCount: 24,
    isRecurring: false,
    createdAt: now,
    members: [
      { id: 'm-20', huddleId: 'huddle-friends-1', userId: 'user-me', displayName: 'Alex (You)', avatar: '🌱', role: 'admin', joinedAt: now },
      { id: 'm-21', huddleId: 'huddle-friends-1', userId: 'bot-jordan', displayName: 'Jordan P.', avatar: '🎸', role: 'member', isBot: true, joinedAt: now },
      { id: 'm-22', huddleId: 'huddle-friends-1', userId: 'bot-taylor', displayName: 'Taylor R.', avatar: '☕', role: 'member', isBot: true, joinedAt: now },
    ],
    rewards: [
      { id: 'r-20', huddleId: 'huddle-friends-1', streakThreshold: 10, rewardDescription: 'Late Night Tacos Covered by Group 🌮', iconName: 'Utensils', achieved: true, achievedAt: now },
      { id: 'r-21', huddleId: 'huddle-friends-1', streakThreshold: 15, rewardDescription: 'Weekend Camping Trip ⛺', iconName: 'Compass', achieved: false },
    ],
  };

  huddles = [familyHuddle, classHuddle, friendsHuddle];
}

seedInitialData();

// REST API ROUTES

// 1. SSE Real-Time Stream
app.get('/api/events', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  activeSSEClients.push(res);

  // Send initial ping
  res.write(`event: connected\ndata: ${JSON.stringify({ time: new Date().toISOString() })}\n\n`);

  req.on('close', () => {
    activeSSEClients = activeSSEClients.filter(c => c !== res);
  });
});

// 2. Get All Huddles
app.get('/api/huddles', (req: Request, res: Response) => {
  res.json(huddles);
});

// 3. Create Huddle
app.post('/api/huddles', (req: Request, res: Response) => {
  const { name, category, durationMinutes, rewards, isRecurring, recurrenceSchedule } = req.body;
  const now = new Date().toISOString();

  const newHuddle: Huddle = {
    id: `huddle-${Date.now()}`,
    name: name || 'New Huddle Pact',
    category: category || 'Family',
    joinCode: generateJoinCode(),
    adminUserId: 'user-me',
    adminName: 'You',
    currentStreakCount: 0,
    bestStreakCount: 0,
    totalFocusedMinutes: 0,
    completedSessionsCount: 0,
    isRecurring: !!isRecurring,
    recurrenceSchedule: recurrenceSchedule || '',
    createdAt: now,
    members: [
      { id: `m-${Date.now()}-1`, huddleId: '', userId: 'user-me', displayName: 'You', avatar: '🌱', role: 'admin', joinedAt: now },
    ],
    rewards: Array.isArray(rewards) ? rewards.map((r: any, idx: number) => ({
      id: `r-${Date.now()}-${idx}`,
      huddleId: '',
      streakThreshold: Number(r.streakThreshold) || (idx + 1) * 5,
      rewardDescription: r.rewardDescription || 'Group Celebration 🎉',
      iconName: 'Gift',
      achieved: false
    })) : [
      { id: `r-${Date.now()}-0`, huddleId: '', streakThreshold: 5, rewardDescription: 'Group Reward 🎉', iconName: 'Gift', achieved: false }
    ],
  };

  newHuddle.members.forEach(m => m.huddleId = newHuddle.id);
  newHuddle.rewards.forEach(r => r.huddleId = newHuddle.id);

  huddles.unshift(newHuddle);
  broadcastEvent('huddle:created', newHuddle);
  res.status(201).json(newHuddle);
});

// 4. Join Huddle via Code
app.post('/api/huddles/join', (req: Request, res: Response) => {
  const { joinCode, displayName, avatar } = req.body;
  const code = (joinCode || '').trim().toUpperCase();

  const huddle = huddles.find(h => h.joinCode === code);
  if (!huddle) {
    return res.status(404).json({ error: 'Invalid join code. Please check and try again.' });
  }

  const existingMember = huddle.members.find(m => m.userId === 'user-me');
  if (!existingMember) {
    const newMember: HuddleMember = {
      id: `m-${Date.now()}`,
      huddleId: huddle.id,
      userId: 'user-me',
      displayName: displayName || 'You',
      avatar: avatar || '🌱',
      role: 'member',
      joinedAt: new Date().toISOString()
    };
    huddle.members.push(newMember);
    broadcastEvent('huddle:updated', huddle);
  }

  res.json(huddle);
});

// 5. Manage Rewards
app.post('/api/huddles/:id/rewards', (req: Request, res: Response) => {
  const { id } = req.params;
  const { streakThreshold, rewardDescription, iconName } = req.body;

  const huddle = huddles.find(h => h.id === id);
  if (!huddle) return res.status(404).json({ error: 'Huddle not found' });

  const newReward: RewardMilestone = {
    id: `r-${Date.now()}`,
    huddleId: id,
    streakThreshold: Number(streakThreshold) || 5,
    rewardDescription: rewardDescription || 'Custom Group Reward',
    iconName: iconName || 'Gift',
    achieved: huddle.currentStreakCount >= Number(streakThreshold)
  };

  huddle.rewards.push(newReward);
  huddle.rewards.sort((a, b) => a.streakThreshold - b.streakThreshold);

  broadcastEvent('huddle:updated', huddle);
  res.json(huddle);
});

app.delete('/api/huddles/:id/rewards/:rewardId', (req: Request, res: Response) => {
  const { id, rewardId } = req.params;
  const huddle = huddles.find(h => h.id === id);
  if (!huddle) return res.status(404).json({ error: 'Huddle not found' });

  huddle.rewards = huddle.rewards.filter(r => r.id !== rewardId);
  broadcastEvent('huddle:updated', huddle);
  res.json(huddle);
});

// 6. Bot Simulator Actions (For easy testing by single user)
app.post('/api/huddles/:id/bot-action', (req: Request, res: Response) => {
  const { id } = req.params;
  const { action, botName, botAvatar } = req.body;

  const huddle = huddles.find(h => h.id === id);
  if (!huddle) return res.status(404).json({ error: 'Huddle not found' });

  if (action === 'add-bot') {
    const newBot: HuddleMember = {
      id: `bot-${Date.now()}`,
      huddleId: id,
      userId: `bot-user-${Date.now()}`,
      displayName: botName || 'Friend Bot 🤖',
      avatar: botAvatar || '🤖',
      role: 'member',
      isBot: true,
      joinedAt: new Date().toISOString()
    };
    huddle.members.push(newBot);

    // If active session, add to participant status
    if (huddle.currentSession && (huddle.currentSession.status === 'waiting' || huddle.currentSession.status === 'active')) {
      huddle.currentSession.participants.push({
        id: `p-${newBot.id}`,
        sessionId: huddle.currentSession.id,
        userId: newBot.userId,
        displayName: newBot.displayName,
        avatar: newBot.avatar,
        isBot: true,
        status: 'locked_in'
      });
    }
  } else if (action === 'trigger-bot-break') {
    // Simulate a bot breaking the session
    if (huddle.currentSession && huddle.currentSession.status === 'active') {
      const targetBot = huddle.currentSession.participants.find(p => p.isBot && p.status === 'locked_in');
      if (targetBot) {
        targetBot.status = 'broken';
        targetBot.brokeAt = new Date().toISOString();

        huddle.currentSession.status = 'failed';
        huddle.currentSession.streakContinued = false;
        huddle.currentSession.brokenByUserId = targetBot.userId;
        huddle.currentSession.brokenByUserName = targetBot.displayName;

        // RESET GROUP STREAK TO ZERO
        huddle.currentStreakCount = 0;
      }
    }
  }

  broadcastEvent('huddle:updated', huddle);
  res.json(huddle);
});

// 7. Start Session (Transition to Waiting Room or Active Lock Screen)
app.post('/api/sessions/start', (req: Request, res: Response) => {
  const { huddleId, durationMinutes } = req.body;
  const huddle = huddles.find(h => h.id === huddleId);
  if (!huddle) return res.status(404).json({ error: 'Huddle not found' });

  const now = new Date().toISOString();
  const duration = Number(durationMinutes) || 25;

  const participants: ParticipantStatus[] = huddle.members.map(m => ({
    id: `p-${m.id}-${Date.now()}`,
    sessionId: `sess-${Date.now()}`,
    userId: m.userId,
    displayName: m.displayName,
    avatar: m.avatar,
    isBot: m.isBot,
    status: 'locked_in'
  }));

  const newSession: Session = {
    id: `sess-${Date.now()}`,
    huddleId: huddle.id,
    huddleName: huddle.name,
    durationMinutes: duration,
    scheduledStart: now,
    startedAt: now,
    status: 'active',
    participants
  };

  huddle.currentSession = newSession;
  broadcastEvent('session:started', { huddleId: huddle.id, session: newSession });
  broadcastEvent('huddle:updated', huddle);

  res.json(newSession);
});

// 8. Report Participant Break (Page Visibility / Blur trigger)
app.post('/api/sessions/:id/break', (req: Request, res: Response) => {
  const { id } = req.params;
  const { userId, userName } = req.body;

  let targetHuddle: Huddle | null = null;
  let targetSession: Session | null = null;

  for (const h of huddles) {
    if (h.currentSession && h.currentSession.id === id) {
      targetHuddle = h;
      targetSession = h.currentSession;
      break;
    }
  }

  if (!targetSession || !targetHuddle) {
    return res.status(404).json({ error: 'Active session not found' });
  }

  const participant = targetSession.participants.find(p => p.userId === (userId || 'user-me'));
  if (participant) {
    participant.status = 'broken';
    participant.brokeAt = new Date().toISOString();
  }

  targetSession.status = 'failed';
  targetSession.streakContinued = false;
  targetSession.brokenByUserId = userId || 'user-me';
  targetSession.brokenByUserName = userName || participant?.displayName || 'A group member';

  // RESET GROUP STREAK TO 0
  targetHuddle.currentStreakCount = 0;
  targetHuddle.lastSession = { ...targetSession };

  broadcastEvent('session:broken', { huddleId: targetHuddle.id, session: targetSession });
  broadcastEvent('huddle:updated', targetHuddle);

  res.json({ success: true, huddle: targetHuddle, session: targetSession });
});

// 9. Complete Session (Timer Expires Successfully)
app.post('/api/sessions/:id/complete', (req: Request, res: Response) => {
  const { id } = req.params;

  let targetHuddle: Huddle | null = null;
  let targetSession: Session | null = null;

  for (const h of huddles) {
    if (h.currentSession && h.currentSession.id === id) {
      targetHuddle = h;
      targetSession = h.currentSession;
      break;
    }
  }

  if (!targetSession || !targetHuddle) {
    return res.status(404).json({ error: 'Active session not found' });
  }

  // Check if any participant broke
  const brokenParticipant = targetSession.participants.find(p => p.status === 'broken');

  if (brokenParticipant) {
    targetSession.status = 'failed';
    targetSession.streakContinued = false;
    targetHuddle.currentStreakCount = 0;
  } else {
    // EVERYONE LOCKED IN! STREAK CONTINUES
    targetSession.status = 'completed';
    targetSession.streakContinued = true;
    targetSession.participants.forEach(p => p.status = 'completed');

    targetHuddle.currentStreakCount += 1;
    if (targetHuddle.currentStreakCount > targetHuddle.bestStreakCount) {
      targetHuddle.bestStreakCount = targetHuddle.currentStreakCount;
    }

    targetHuddle.totalFocusedMinutes += targetSession.durationMinutes;
    targetHuddle.completedSessionsCount += 1;

    // Check reward milestones
    targetHuddle.rewards.forEach(r => {
      if (!r.achieved && targetHuddle!.currentStreakCount >= r.streakThreshold) {
        r.achieved = true;
        r.achievedAt = new Date().toISOString();
      }
    });
  }

  targetSession.endedAt = new Date().toISOString();
  targetHuddle.lastSession = { ...targetSession };
  targetHuddle.currentSession = undefined;

  broadcastEvent('session:completed', { huddleId: targetHuddle.id, session: targetSession, streak: targetHuddle.currentStreakCount });
  broadcastEvent('huddle:updated', targetHuddle);

  res.json({ success: true, huddle: targetHuddle, session: targetSession });
});

// 10. Exit / End Session manually
app.post('/api/sessions/:id/exit', (req: Request, res: Response) => {
  const { id } = req.params;
  for (const h of huddles) {
    if (h.currentSession && h.currentSession.id === id) {
      h.currentSession = undefined;
      broadcastEvent('huddle:updated', h);
      break;
    }
  }
  res.json({ success: true });
});

// 11. Leaderboard
app.get('/api/leaderboard', (req: Request, res: Response) => {
  const leaderboard: LeaderboardEntry[] = huddles
    .slice()
    .sort((a, b) => b.currentStreakCount - a.currentStreakCount || b.totalFocusedMinutes - a.totalFocusedMinutes)
    .map((h, idx) => ({
      huddleId: h.id,
      name: h.name,
      category: h.category,
      currentStreakCount: h.currentStreakCount,
      totalFocusedMinutes: h.totalFocusedMinutes,
      memberCount: h.members.length,
      adminName: h.adminName,
      rank: idx + 1
    }));

  res.json(leaderboard);
});

// 12. User Analytics
app.get('/api/analytics', (req: Request, res: Response) => {
  const totalMinutes = huddles.reduce((acc, h) => acc + h.totalFocusedMinutes, 0);
  const totalSessions = huddles.reduce((acc, h) => acc + h.completedSessionsCount, 0);
  const maxStreak = Math.max(...huddles.map(h => h.currentStreakCount), 0);

  const analytics: UserAnalytics = {
    totalFocusHours: Math.round((totalMinutes / 60) * 10) / 10,
    totalSessions,
    currentActiveHuddles: huddles.length,
    longestGroupStreak: maxStreak,
    weeklyFocusMinutes: [
      { day: 'Mon', minutes: 45 },
      { day: 'Tue', minutes: 60 },
      { day: 'Wed', minutes: 90 },
      { day: 'Thu', minutes: 75 },
      { day: 'Fri', minutes: 120 },
      { day: 'Sat', minutes: 150 },
      { day: 'Sun', minutes: 90 },
    ]
  };

  res.json(analytics);
});

// 13. Reset Data
app.post('/api/seed-reset', (req: Request, res: Response) => {
  seedInitialData();
  broadcastEvent('huddle:reset', huddles);
  res.json({ message: 'Database reset to initial state', huddles });
});


async function startServer() {
  // Mount Vite middleware for development or static serving for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Huddle server running on http://localhost:${PORT}`);
  });
}

startServer();
