export type GameMode = 'COUPLES_REMOTE' | 'COUPLES_LOCAL' | 'FRIENDS' | 'PARTY';
export type GameType = 'deepSync' | 'remoteHeatwave' | 'dirtyConfession' | 'kinkyCharades' | 'naughtyLadder' | 'blushOrDrink';
export type GamePhase = 'LOBBY' | 'READY_CHECK' | 'ROUND_START' | 'PLAYING' | 'ROUND_RESULT' | 'GAME_END';
export type CardType = 'QUESTION' | 'DARE' | 'VOTE' | 'BOARD' | 'CONFESSION';

export interface Card {
  id: string;
  type: CardType;
  tags: string[];
  intensity: 1 | 2 | 3 | 4 | 5;
  prompt: string;
  alternatives: string[];
  mechanics: Record<string, boolean>;
}

export interface GamePlayer {
  id: string;
  name: string;
  score: number;
  ready: boolean;
  position?: number;
}

export interface GameState {
  id: string;
  type: GameType;
  phase: GamePhase;
  round: number;
  maxRounds: number;
  currentPlayerIndex: number;
  players: GamePlayer[];
  currentCard: Card | null;
  data: Record<string, any>;
  createdAt: number;
  version: number;
}

export interface RoomState {
  id: string;
  code: string;
  mode: GameMode;
  players: GamePlayer[];
  activeGame: GameState | null;
  settings: {
    intensity: number;
    boundaries: string[];
    safeWordEnabled: boolean;
  };
  createdAt: number;
}

export interface GameAction {
  id: string;
  gameId: string;
  playerId: string;
  type: string;
  payload: any;
  timestamp: number;
}
