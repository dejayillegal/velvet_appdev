import type { GameType, GameMode, GameState, GamePhase, GameAction, Player, RoomSettings, CardTemplate } from '../../schema';

export interface GameMetadata {
  id: GameType;
  name: string;
  description: string;
  minPlayers: number;
  maxPlayers: number;
  supportedModes: GameMode[];
  icon: string;
  defaultPhases: GamePhase[];
  features: {
    hasConsent: boolean;
    hasDualReveal: boolean;
    hasBoard: boolean;
    hasTimer: boolean;
    hasDrinking: boolean;
  };
}

export interface GameConfig {
  metadata: GameMetadata;
  initialState: (players: Player[], settings: RoomSettings) => GameState;
  getNextPhase: (currentPhase: GamePhase, state: GameState) => GamePhase | null;
  handleAction: (state: GameState, playerId: string, action: GameAction) => GameState;
  clientComponentKey: string;
}

const registry: Map<GameType, GameConfig> = new Map();

export const GameRegistry = {
  register(gameType: GameType, config: GameConfig) {
    registry.set(gameType, config);
  },

  get(gameType: GameType): GameConfig | undefined {
    return registry.get(gameType);
  },

  getMetadata(gameType: GameType): GameMetadata | undefined {
    return registry.get(gameType)?.metadata;
  },

  getAllGames(): GameConfig[] {
    return Array.from(registry.values());
  },

  getGamesForMode(mode: GameMode): GameConfig[] {
    return Array.from(registry.values()).filter(
      config => config.metadata.supportedModes.includes(mode)
    );
  },

  isRegistered(gameType: GameType): boolean {
    return registry.has(gameType);
  },
};

export const GAME_METADATA: Record<GameType, GameMetadata> = {
  DEEP_SYNC: {
    id: 'DEEP_SYNC',
    name: 'Deep Sync',
    description: 'Build intimacy through dual reveals and emotional mirroring',
    minPlayers: 2,
    maxPlayers: 2,
    supportedModes: ['COUPLES_LOCAL', 'COUPLES_REMOTE'],
    icon: 'heart',
    defaultPhases: ['LOBBY', 'ROUND', 'REVEAL', 'MIRRORING', 'RESULT'],
    features: {
      hasConsent: false,
      hasDualReveal: true,
      hasBoard: false,
      hasTimer: false,
      hasDrinking: false,
    },
  },
  REMOTE_HEATWAVE: {
    id: 'REMOTE_HEATWAVE',
    name: 'Remote Heatwave',
    description: 'Long-distance passion with consent gates and story building',
    minPlayers: 2,
    maxPlayers: 2,
    supportedModes: ['COUPLES_REMOTE'],
    icon: 'flame',
    defaultPhases: ['LOBBY', 'ROUND', 'VOTING', 'RESULT'],
    features: {
      hasConsent: true,
      hasDualReveal: false,
      hasBoard: false,
      hasTimer: true,
      hasDrinking: false,
    },
  },
  DIRTY_CONFESSION: {
    id: 'DIRTY_CONFESSION',
    name: 'Dirty Confession Roulette',
    description: 'Spin the wheel and choose: answer, dare, or drink!',
    minPlayers: 3,
    maxPlayers: 6,
    supportedModes: ['FRIENDS_LOCAL', 'FRIENDS_ONLINE', 'PARTY_LOCAL', 'PARTY_ONLINE'],
    icon: 'shuffle',
    defaultPhases: ['LOBBY', 'ROUND', 'VOTING', 'REVEAL', 'RESULT'],
    features: {
      hasConsent: false,
      hasDualReveal: false,
      hasBoard: false,
      hasTimer: false,
      hasDrinking: true,
    },
  },
  KINKY_CHARADES: {
    id: 'KINKY_CHARADES',
    name: 'Kinky Charades',
    description: 'Act it out with hidden roles and emoji reactions',
    minPlayers: 3,
    maxPlayers: 6,
    supportedModes: ['FRIENDS_LOCAL', 'FRIENDS_ONLINE', 'PARTY_LOCAL', 'PARTY_ONLINE'],
    icon: 'theater',
    defaultPhases: ['LOBBY', 'ROUND', 'VOTING', 'RESULT'],
    features: {
      hasConsent: false,
      hasDualReveal: false,
      hasBoard: false,
      hasTimer: true,
      hasDrinking: false,
    },
  },
  NAUGHTY_LADDER: {
    id: 'NAUGHTY_LADDER',
    name: 'Naughty Ladder',
    description: 'Race through zones from Safe to Wild on the board',
    minPlayers: 2,
    maxPlayers: 6,
    supportedModes: ['COUPLES_LOCAL', 'COUPLES_REMOTE', 'FRIENDS_LOCAL', 'FRIENDS_ONLINE', 'PARTY_LOCAL', 'PARTY_ONLINE'],
    icon: 'grid',
    defaultPhases: ['LOBBY', 'ROUND', 'RESULT'],
    features: {
      hasConsent: false,
      hasDualReveal: false,
      hasBoard: true,
      hasTimer: false,
      hasDrinking: false,
    },
  },
  BLUSH_OR_DRINK: {
    id: 'BLUSH_OR_DRINK',
    name: 'Blush or Drink',
    description: 'Answer honestly or take a sip - the group decides!',
    minPlayers: 3,
    maxPlayers: 6,
    supportedModes: ['FRIENDS_LOCAL', 'FRIENDS_ONLINE', 'PARTY_LOCAL', 'PARTY_ONLINE'],
    icon: 'glass',
    defaultPhases: ['LOBBY', 'ROUND', 'VOTING', 'REVEAL', 'RESULT'],
    features: {
      hasConsent: false,
      hasDualReveal: false,
      hasBoard: false,
      hasTimer: false,
      hasDrinking: true,
    },
  },
};
