import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useGameStore } from '../store/gameStore';

export function useSocket() {
  const socketRef = useRef<Socket | null>(null);
  const { setRoom, setGameState, setWsConnected, setSelf } = useGameStore();

  useEffect(() => {
    if (socketRef.current) return;

    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000', {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5
    });

    socket.on('connect', () => {
      console.log('✅ WebSocket connected');
      setWsConnected(true);
    });

    socket.on('ROOM_JOINED', (data) => {
      console.log('🚪 Room joined:', data);
      const { roomId, playerId, players, code } = data;
      setRoom({ 
        id: roomId, 
        code, 
        mode: 'COUPLES_REMOTE', 
        players, 
        settings: { intensity: 3, boundaries: [], safeWordEnabled: true },
        createdAt: Date.now(),
        activeGame: null
      } as any);
      setSelf(playerId, players.find((p: any) => p.id === playerId)?.name || 'Player');
    });

    socket.on('ROOM_UPDATE', (room) => {
      console.log('📥 Room update:', room);
      setRoom(room);
    });

    socket.on('GAME_STARTED', (data) => {
      console.log('🎮 Game started:', data);
      setGameState(data.gameState);
    });

    socket.on('GAME_STATE_UPDATE', (data) => {
      console.log('🔄 Game state update:', data);
      setGameState(data.gameState);
    });

    socket.on('GAME_PHASE_CHANGE', (data) => {
      console.log('📍 Phase change:', data);
      setGameState(data.gameState);
    });

    socket.on('ERROR', (data) => {
      console.error('❌ Socket error:', data.message);
    });

    socket.on('disconnect', () => {
      console.log('❌ WebSocket disconnected');
      setWsConnected(false);
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [setRoom, setGameState, setWsConnected, setSelf]);

  return socketRef.current;
}
