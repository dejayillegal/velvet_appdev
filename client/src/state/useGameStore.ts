import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { RoomState, Player, ChatMessage } from '@shared/schema';

interface GameStore {
  isConnected: boolean;
  playerId: string | null;
  playerName: string;
  
  isAgeVerified: boolean;
  
  room: RoomState | null;
  
  lastRoomId: string | null;
  lastRoomCode: string | null;
  
  isLoading: boolean;
  error: string | null;
  
  setConnected: (connected: boolean) => void;
  setPlayerId: (id: string) => void;
  setPlayerName: (name: string) => void;
  setAgeVerified: (verified: boolean) => void;
  setRoom: (room: RoomState | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  updatePlayer: (playerId: string, updates: Partial<Player>) => void;
  addChatMessage: (message: ChatMessage) => void;
  
  reset: () => void;
}

const initialState = {
  isConnected: false,
  playerId: null,
  playerName: '',
  isAgeVerified: false,
  room: null,
  lastRoomId: null,
  lastRoomCode: null,
  isLoading: false,
  error: null,
};

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      setConnected: (isConnected) => set({ isConnected }),
      setPlayerId: (playerId) => set({ playerId }),
      setPlayerName: (playerName) => set({ playerName }),
      setAgeVerified: (isAgeVerified) => set({ isAgeVerified }),
      setRoom: (room) => {
        if (room) {
          // Merge with existing room to preserve optional fields like selectedGameId
          const existingRoom = get().room;
          if (existingRoom?.id === room.id) {
            // Same room - merge to preserve optional fields
            const mergedRoom = { 
              ...existingRoom, 
              ...room,
              // Only overwrite selectedGameId if explicitly provided in incoming room
              selectedGameId: room.selectedGameId !== undefined 
                ? room.selectedGameId 
                : existingRoom.selectedGameId
            };
            set({ 
              room: mergedRoom, 
              lastRoomId: room.id, 
              lastRoomCode: room.id 
            });
          } else {
            // Different room - use as-is
            set({ 
              room, 
              lastRoomId: room.id, 
              lastRoomCode: room.id 
            });
          }
        } else {
          set({ room });
        }
      },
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
      
      reset: () => set({ ...initialState, isAgeVerified: get().isAgeVerified }),
    }),
    {
      name: 'velvet-room-storage',
      partialize: (state) => ({ 
        isAgeVerified: state.isAgeVerified,
        playerName: state.playerName,
        lastRoomId: state.lastRoomId,
        lastRoomCode: state.lastRoomCode,
      }),
    }
  )
);

export const useCurrentPlayer = () => {
  const { room, playerId } = useGameStore();
  return room?.players.find(p => p.id === playerId);
};

export const useIsHost = () => {
  const player = useCurrentPlayer();
  return player?.isHost ?? false;
};
