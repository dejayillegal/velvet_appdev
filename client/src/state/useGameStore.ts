import { create } from 'zustand';
import type { RoomState, Player, GameType, GameMode, ChatMessage, GameAction, ClientEvent, ServerEvent } from '@shared/schema';

interface GameStore {
  // Connection state
  socket: WebSocket | null;
  isConnected: boolean;
  playerId: string | null;
  playerName: string;
  
  // Age verification
  isAgeVerified: boolean;
  
  // Room state
  room: RoomState | null;
  
  // UI state
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setSocket: (socket: WebSocket | null) => void;
  setConnected: (connected: boolean) => void;
  setPlayerId: (id: string) => void;
  setPlayerName: (name: string) => void;
  setAgeVerified: (verified: boolean) => void;
  setRoom: (room: RoomState | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Room actions
  updatePlayer: (playerId: string, updates: Partial<Player>) => void;
  addChatMessage: (message: ChatMessage) => void;
  
  // Reset
  reset: () => void;
}

const initialState = {
  socket: null,
  isConnected: false,
  playerId: null,
  playerName: '',
  isAgeVerified: false,
  room: null,
  isLoading: false,
  error: null,
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState,
  
  setSocket: (socket) => set({ socket }),
  setConnected: (isConnected) => set({ isConnected }),
  setPlayerId: (playerId) => set({ playerId }),
  setPlayerName: (playerName) => set({ playerName }),
  setAgeVerified: (isAgeVerified) => set({ isAgeVerified }),
  setRoom: (room) => set({ room }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  
  updatePlayer: (playerId, updates) => {
    const room = get().room;
    if (!room) return;
    
    set({
      room: {
        ...room,
        players: room.players.map(p => 
          p.id === playerId ? { ...p, ...updates } : p
        )
      }
    });
  },
  
  addChatMessage: (message) => {
    const room = get().room;
    if (!room) return;
    
    set({
      room: {
        ...room,
        chat: [...room.chat, message]
      }
    });
  },
  
  reset: () => set(initialState),
}));

// Helper to get current player
export const useCurrentPlayer = () => {
  const { room, playerId } = useGameStore();
  return room?.players.find(p => p.id === playerId);
};

// Helper to check if current player is host
export const useIsHost = () => {
  const player = useCurrentPlayer();
  return player?.isHost ?? false;
};
