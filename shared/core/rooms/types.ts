import type { GameMode, Player, RoomSettings, GameType, GamePhase, GameState, ChatMessage } from '../../schema';

export interface RoomState {
  id: string;
  mode: GameMode;
  players: Player[];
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

export interface RoomActions {
  joinRoom: (roomId: string, player: Player) => RoomState | null;
  leaveRoom: (roomId: string, playerId: string) => RoomState | null;
  updateSettings: (roomId: string, settings: Partial<RoomSettings>) => RoomState | null;
  setPlayerReady: (roomId: string, playerId: string, isReady: boolean) => RoomState | null;
  startGame: (roomId: string, gameType: GameType) => RoomState | null;
  triggerSafeWord: (roomId: string) => RoomState | null;
}

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function createInitialPlayer(id: string, name: string, isHost: boolean = false): Player {
  return {
    id,
    name,
    avatar: '',
    isReady: false,
    isHost,
    isConnected: true,
    score: 0,
    safeSkipsRemaining: 3,
    repairTokens: 2,
    position: 0,
    drinks: 0,
  };
}

export function createDefaultSettings(mode: GameMode): RoomSettings {
  const isLocal = mode.includes('LOCAL');
  const isCouples = mode.includes('COUPLES');
  
  return {
    intensity: 2,
    boundaries: [],
    safeWordEnabled: true,
    maxPlayers: isCouples ? 2 : 4,
    isLocal,
  };
}
