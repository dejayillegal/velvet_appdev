import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Database tables
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const rooms = pgTable("rooms", {
  id: varchar("id", { length: 6 }).primaryKey(),
  mode: text("mode").notNull(),
  hostId: varchar("host_id").notNull(),
  settings: jsonb("settings").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Game Mode Types
export type GameMode = 
  | 'COUPLES_LOCAL' 
  | 'COUPLES_REMOTE' 
  | 'FRIENDS_LOCAL' 
  | 'FRIENDS_ONLINE' 
  | 'PARTY_LOCAL' 
  | 'PARTY_ONLINE';

export type GamePhase = 'LOBBY' | 'ROUND' | 'VOTING' | 'RESULT' | 'REVEAL' | 'MIRRORING';

export type GameType = 
  | 'DEEP_SYNC' 
  | 'REMOTE_HEATWAVE' 
  | 'DIRTY_CONFESSION' 
  | 'KINKY_CHARADES' 
  | 'NAUGHTY_LADDER' 
  | 'BLUSH_OR_DRINK'
  | 'TRUTH_OR_DARE'
  | 'WOULD_YOU_RATHER';

// Player interface
export interface Player {
  id: string;
  name: string;
  avatar: string;
  isReady: boolean;
  isHost: boolean;
  isConnected: boolean;
  score: number;
  safeSkipsRemaining: number;
  repairTokens: number;
  position?: number; // For board games
  drinks?: number;
}

// Room Settings
export interface RoomSettings {
  intensity: number; // 1-4
  boundaries: string[];
  safeWordEnabled: boolean;
  maxPlayers: number;
  isLocal: boolean;
}

// Card Mechanic Flags
export interface MechanicFlags {
  dualReveal?: boolean;
  tieredVulnerability?: boolean;
  mirroring?: boolean;
  answerDareDrink?: boolean;
  groupVote?: boolean;
  riskLadder?: boolean;
  hiddenRoles?: boolean;
  anonymousPool?: boolean;
  emojiHeat?: boolean;
  consentGate?: boolean;
  safeSkips?: boolean;
  repairTokens?: boolean;
  boundaryFiltered?: boolean;
  boardEffect?: boolean;
  comboChain?: boolean;
  unlockableDeck?: boolean;
  calibrationSliders?: boolean;
  storyRelay?: boolean;
}

// Card Template
export interface CardTemplate {
  id: string;
  tags: string[];
  type: 'QUESTION' | 'DARE' | 'CHALLENGE' | 'VOTE' | 'BOARD';
  mechanics: MechanicFlags;
  prompt: string;
  alternatives: string[];
  tier: number; // 1-4 intensity
  zone?: 'SAFE' | 'FLIRTY' | 'SPICY' | 'WILD';
}

// Game-specific state types
export interface DeepSyncState {
  currentTier: number;
  intimacyMeter: number;
  currentCard: CardTemplate | null;
  playerAnswers: Record<string, string>;
  revealedAnswers: Record<string, string>;
  syncScore: number;
  mirroringPlayer: string | null;
  mirrorText: string;
}

export interface RemoteHeatwaveState {
  category: 'verbal' | 'fantasy' | 'tease';
  currentCard: CardTemplate | null;
  consents: Record<string, boolean>;
  consentTimer: number;
  heatMeter: number;
  storyParts: { playerId: string; text: string }[];
  currentStoryteller: string | null;
  calibrationSliders: Record<string, number>;
}

export interface DirtyConfessionState {
  currentCard: CardTemplate | null;
  targetPlayer: string | null;
  chosenAction: 'answer' | 'dare' | 'drink' | null;
  votes: Record<string, boolean>;
  riskLadder: Record<string, number>;
  anonymousConfessions: { id: string; text: string; authorId: string }[];
  guessingPhase: boolean;
}

export interface KinkyCharadesState {
  currentCard: CardTemplate | null;
  actorId: string | null;
  roleModifier: string;
  hintText: string;
  timer: number;
  emojiHeat: number;
  guesses: Record<string, string>;
  isBluffRound: boolean;
}

export interface NaughtyLadderState {
  playerPositions: Record<string, number>;
  currentPlayer: string | null;
  diceValue: number | null;
  currentCard: CardTemplate | null;
  ladders: { from: number; to: number }[];
  snakes: { from: number; to: number }[];
  comboActive: string | null;
}

export interface BlushOrDrinkState {
  currentCard: CardTemplate | null;
  playerAnswers: Record<string, string>;
  revealedAnswers: string[];
  blushVotes: Record<string, Record<string, number>>;
  currentTier: number;
  drinkCounts: Record<string, number>;
}

export interface TruthOrDareState {
  currentChoice: 'TRUTH' | 'DARE' | null;
  currentPrompt: { id: string; type: 'TRUTH' | 'DARE'; tier: number; prompt: string } | null;
  currentTier: 1 | 2 | 3 | 4 | 5;
  responses: Record<string, { completed: boolean; skipped: boolean }>;
  partnerResponse: 'accept' | 'reject' | 'modify' | null;
  modifiedDare: string | null;
  roundHistory: { playerId: string; choice: 'TRUTH' | 'DARE'; prompt: string; completed: boolean }[];
}

export interface WouldYouRatherState {
  currentQuestion: { id: string; tier: number; optionA: string; optionB: string; followUp?: string } | null;
  currentTier: 1 | 2 | 3 | 4 | 5;
  playerChoices: Record<string, 'A' | 'B'>;
  revealed: boolean;
  syncScore: number;
  totalMatches: number;
  followUpAsked: boolean;
  followUpQuestion: string | null;
}

// Union type for all game states
export type GameState = 
  | { type: 'DEEP_SYNC'; data: DeepSyncState }
  | { type: 'REMOTE_HEATWAVE'; data: RemoteHeatwaveState }
  | { type: 'DIRTY_CONFESSION'; data: DirtyConfessionState }
  | { type: 'KINKY_CHARADES'; data: KinkyCharadesState }
  | { type: 'NAUGHTY_LADDER'; data: NaughtyLadderState }
  | { type: 'BLUSH_OR_DRINK'; data: BlushOrDrinkState }
  | { type: 'TRUTH_OR_DARE'; data: TruthOrDareState }
  | { type: 'WOULD_YOU_RATHER'; data: WouldYouRatherState };

// Room State
export interface RoomState {
  id: string;
  mode: GameMode;
  players: Player[];
  selectedGameId?: GameType; // Game selected by host but not yet started
  activeGame: {
    id: GameType;
    phase: GamePhase;
    state: GameState;
    round: number;
  } | null;
  settings: RoomSettings;
  chat: ChatMessage[];
  safeWordTriggered: boolean;
}

// Chat Message
export interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  message: string;
  timestamp: number;
  isEmoji?: boolean;
}

// WebSocket Event Types
export type ClientEvent = 
  | { type: 'ROOM_CREATE'; payload: { mode: GameMode; playerName: string; settings: Partial<RoomSettings> } }
  | { type: 'ROOM_JOIN'; payload: { roomId: string; playerName: string } }
  | { type: 'ROOM_LEAVE'; payload: { roomId: string } }
  | { type: 'PLAYER_READY'; payload: { roomId: string } }
  | { type: 'GAME_SELECT'; payload: { roomId: string; gameId: GameType } }
  | { type: 'GAME_START'; payload: { roomId: string } }
  | { type: 'ROUND_ACTION'; payload: { roomId: string; action: GameAction } }
  | { type: 'CHAT_MESSAGE'; payload: { roomId: string; message: string } }
  | { type: 'EMOJI_REACT'; payload: { roomId: string; emoji: string } }
  | { type: 'SAFE_SKIP'; payload: { roomId: string } }
  | { type: 'SAFE_WORD'; payload: { roomId: string } }
  | { type: 'CONSENT_RESPONSE'; payload: { roomId: string; consented: boolean } };

export type ServerEvent = 
  | { type: 'ROOM_CREATED'; payload: { roomId: string; room: RoomState } }
  | { type: 'ROOM_JOINED'; payload: { playerId: string; room: RoomState } }
  | { type: 'ROOM_UPDATE'; payload: { room: RoomState } }
  | { type: 'PLAYER_JOINED'; payload: { player: Player } }
  | { type: 'PLAYER_LEFT'; payload: { playerId: string } }
  | { type: 'GAME_STARTED'; payload: { game: RoomState['activeGame'] } }
  | { type: 'GAME_STATE_UPDATE'; payload: { game: RoomState['activeGame'] } }
  | { type: 'ROUND_RESULT'; payload: { result: any } }
  | { type: 'CHAT_UPDATE'; payload: { message: ChatMessage } }
  | { type: 'SAFE_WORD_TRIGGERED'; payload: { triggeredBy: string } }
  | { type: 'ERROR'; payload: { message: string } };

// Game Actions
export type GameAction = 
  | { type: 'SUBMIT_ANSWER'; answer: string }
  | { type: 'SUBMIT_MIRROR'; text: string }
  | { type: 'SUBMIT_VOTE'; vote: boolean | number }
  | { type: 'CHOOSE_ACTION'; action: 'answer' | 'dare' | 'drink' }
  | { type: 'SUBMIT_GUESS'; guess: string }
  | { type: 'SUBMIT_HINT'; hint: string }
  | { type: 'ROLL_DICE' }
  | { type: 'MOVE_PLAYER' }
  | { type: 'COMPLETE_ACTION' }
  | { type: 'USE_REPAIR_TOKEN' }
  | { type: 'SUBMIT_STORY_PART'; text: string }
  | { type: 'SUBMIT_CONFESSION'; confession: string }
  | { type: 'GUESS_AUTHOR'; confessionId: string; authorId: string }
  | { type: 'UPDATE_SLIDER'; sliderId: string; value: number }
  | { type: 'CHOOSE_TRUTH_OR_DARE'; choice: 'TRUTH' | 'DARE' }
  | { type: 'PARTNER_RESPOND'; response: 'accept' | 'reject' | 'modify'; modifiedDare?: string }
  | { type: 'COMPLETE_PROMPT'; completed: boolean }
  | { type: 'MAKE_CHOICE'; choice: 'A' | 'B' }
  | { type: 'NEXT_ROUND' };

// Game info for display
export interface GameInfo {
  id: GameType;
  name: string;
  description: string;
  minPlayers: number;
  maxPlayers: number;
  modes: GameMode[];
  icon: string;
}

export const GAMES: GameInfo[] = [
  {
    id: 'DEEP_SYNC',
    name: 'Deep Sync',
    description: 'Build intimacy through dual reveals and emotional mirroring',
    minPlayers: 2,
    maxPlayers: 2,
    modes: ['COUPLES_LOCAL', 'COUPLES_REMOTE'],
    icon: 'heart'
  },
  {
    id: 'REMOTE_HEATWAVE',
    name: 'Remote Heatwave',
    description: 'Long-distance passion with consent gates and story building',
    minPlayers: 2,
    maxPlayers: 2,
    modes: ['COUPLES_REMOTE'],
    icon: 'flame'
  },
  {
    id: 'DIRTY_CONFESSION',
    name: 'Dirty Confession Roulette',
    description: 'Spin the wheel and choose: answer, dare, or drink!',
    minPlayers: 3,
    maxPlayers: 6,
    modes: ['FRIENDS_LOCAL', 'FRIENDS_ONLINE', 'PARTY_LOCAL', 'PARTY_ONLINE'],
    icon: 'shuffle'
  },
  {
    id: 'KINKY_CHARADES',
    name: 'Kinky Charades',
    description: 'Act it out with hidden roles and emoji reactions',
    minPlayers: 3,
    maxPlayers: 6,
    modes: ['FRIENDS_LOCAL', 'FRIENDS_ONLINE', 'PARTY_LOCAL', 'PARTY_ONLINE'],
    icon: 'theater'
  },
  {
    id: 'NAUGHTY_LADDER',
    name: 'Naughty Ladder',
    description: 'Race through zones from Safe to Wild on the board',
    minPlayers: 2,
    maxPlayers: 6,
    modes: ['COUPLES_LOCAL', 'COUPLES_REMOTE', 'FRIENDS_LOCAL', 'FRIENDS_ONLINE', 'PARTY_LOCAL', 'PARTY_ONLINE'],
    icon: 'grid'
  },
  {
    id: 'BLUSH_OR_DRINK',
    name: 'Blush or Drink',
    description: 'Answer honestly or take a sip - the group decides!',
    minPlayers: 3,
    maxPlayers: 6,
    modes: ['FRIENDS_LOCAL', 'FRIENDS_ONLINE', 'PARTY_LOCAL', 'PARTY_ONLINE'],
    icon: 'glass'
  },
  {
    id: 'TRUTH_OR_DARE',
    name: 'Truth or Dare',
    description: 'Classic couples edition with escalating intensity tiers',
    minPlayers: 2,
    maxPlayers: 2,
    modes: ['COUPLES_LOCAL', 'COUPLES_REMOTE'],
    icon: 'target'
  },
  {
    id: 'WOULD_YOU_RATHER',
    name: 'Would You Rather',
    description: 'Pick between impossible choices and discover your sync!',
    minPlayers: 2,
    maxPlayers: 2,
    modes: ['COUPLES_LOCAL', 'COUPLES_REMOTE'],
    icon: 'help-circle'
  }
];
