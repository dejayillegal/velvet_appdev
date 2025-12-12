import { create } from 'zustand';
import { GameState, RoomState } from '@shared/types/game';

interface GameStoreState {
  roomId: string | null;
  roomCode: string | null;
  room: RoomState | null;
  playerId: string | null;
  playerName: string | null;
  gameState: GameState | null;
  gameHistory: any[];
  wsConnected: boolean;
  setRoom: (room: RoomState) => void;
  setGameState: (state: GameState) => void;
  setWsConnected: (connected: boolean) => void;
  clearGame: () => void;
  setSelf: (playerId: string, playerName: string) => void;
}

export const useGameStore = create<GameStoreState>((set) => ({
  roomId: null,
  roomCode: null,
  room: null,
  playerId: null,
  playerName: null,
  gameState: null,
  gameHistory: [],
  wsConnected: false,

  setRoom: (room) => set({ room, roomId: room.id, roomCode: room.code }),
  setGameState: (state) => set({ gameState: state }),
  setWsConnected: (connected) => set({ wsConnected: connected }),
  clearGame: () => set({ gameState: null, gameHistory: [] }),
  setSelf: (playerId, playerName) => set({ playerId, playerName })
}));
