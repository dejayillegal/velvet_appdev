import type { 
  GameMode, 
  GameType, 
  RoomSettings, 
  RoomState, 
  Player, 
  ChatMessage, 
  GameAction 
} from '../../schema';

export type ClientEventType =
  | 'ROOM_CREATE'
  | 'ROOM_JOIN'
  | 'ROOM_LEAVE'
  | 'PLAYER_READY'
  | 'GAME_SELECT'
  | 'GAME_START'
  | 'ROUND_ACTION'
  | 'CHAT_MESSAGE'
  | 'EMOJI_REACT'
  | 'SAFE_SKIP'
  | 'SAFE_WORD'
  | 'CONSENT_RESPONSE';

export type ServerEventType =
  | 'ROOM_CREATED'
  | 'ROOM_JOINED'
  | 'ROOM_UPDATE'
  | 'PLAYER_JOINED'
  | 'PLAYER_LEFT'
  | 'GAME_STARTED'
  | 'GAME_STATE_UPDATE'
  | 'ROUND_RESULT'
  | 'CHAT_UPDATE'
  | 'SAFE_WORD_TRIGGERED'
  | 'ERROR';

export interface ClientEventPayloads {
  ROOM_CREATE: { mode: GameMode; playerName: string; settings: Partial<RoomSettings> };
  ROOM_JOIN: { roomId: string; playerName: string };
  ROOM_LEAVE: { roomId: string };
  PLAYER_READY: { roomId: string };
  GAME_SELECT: { roomId: string; gameId: GameType };
  GAME_START: { roomId: string };
  ROUND_ACTION: { roomId: string; action: GameAction };
  CHAT_MESSAGE: { roomId: string; message: string };
  EMOJI_REACT: { roomId: string; emoji: string };
  SAFE_SKIP: { roomId: string };
  SAFE_WORD: { roomId: string };
  CONSENT_RESPONSE: { roomId: string; consented: boolean };
}

export interface ServerEventPayloads {
  ROOM_CREATED: { roomId: string; room: RoomState };
  ROOM_JOINED: { playerId: string; room: RoomState };
  ROOM_UPDATE: { room: RoomState };
  PLAYER_JOINED: { player: Player };
  PLAYER_LEFT: { playerId: string };
  GAME_STARTED: { game: RoomState['activeGame'] };
  GAME_STATE_UPDATE: { game: RoomState['activeGame'] };
  ROUND_RESULT: { result: unknown };
  CHAT_UPDATE: { message: ChatMessage };
  SAFE_WORD_TRIGGERED: { triggeredBy: string };
  ERROR: { message: string };
}

export type TypedClientEvent<T extends ClientEventType> = {
  type: T;
  payload: ClientEventPayloads[T];
};

export type TypedServerEvent<T extends ServerEventType> = {
  type: T;
  payload: ServerEventPayloads[T];
};

export function createClientEvent<T extends ClientEventType>(
  type: T,
  payload: ClientEventPayloads[T]
): TypedClientEvent<T> {
  return { type, payload };
}

export function createServerEvent<T extends ServerEventType>(
  type: T,
  payload: ServerEventPayloads[T]
): TypedServerEvent<T> {
  return { type, payload };
}

export function isClientEvent<T extends ClientEventType>(
  event: unknown,
  type: T
): event is TypedClientEvent<T> {
  return (
    typeof event === 'object' &&
    event !== null &&
    'type' in event &&
    event.type === type
  );
}

export function isServerEvent<T extends ServerEventType>(
  event: unknown,
  type: T
): event is TypedServerEvent<T> {
  return (
    typeof event === 'object' &&
    event !== null &&
    'type' in event &&
    event.type === type
  );
}
