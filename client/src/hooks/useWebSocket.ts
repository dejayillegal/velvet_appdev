import { useCallback, useRef, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { useGameStore } from '@/state/useGameStore';
import type { ClientEvent, ServerEvent } from '@shared/schema';

let socketInstance: Socket | null = null;

export function useWebSocket() {
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;
  const isConnecting = useRef(false);
  
  const handleServerEvent = useCallback((event: ServerEvent) => {
    const { 
      setRoom, 
      setPlayerId, 
      setError, 
      setLoading, 
      addChatMessage 
    } = useGameStore.getState();
    
    switch (event.type) {
      case 'ROOM_CREATED':
        if (event.payload.room.players[0]?.id) {
          setPlayerId(event.payload.room.players[0].id);
        }
        setRoom(event.payload.room);
        setLoading(false);
        break;
        
      case 'ROOM_JOINED':
        setPlayerId(event.payload.playerId);
        setRoom(event.payload.room);
        setLoading(false);
        break;
        
      case 'ROOM_UPDATE':
        setRoom(event.payload.room);
        break;
        
      case 'GAME_STARTED':
      case 'GAME_STATE_UPDATE':
        const currentRoom = useGameStore.getState().room;
        if (currentRoom) {
          setRoom({
            ...currentRoom,
            activeGame: event.payload.game
          });
        }
        break;
        
      case 'CHAT_UPDATE':
        addChatMessage(event.payload.message);
        break;
        
      case 'SAFE_WORD_TRIGGERED':
        const room = useGameStore.getState().room;
        if (room) {
          setRoom({ ...room, safeWordTriggered: true });
        }
        break;
        
      case 'ERROR':
        setError(event.payload.message);
        setLoading(false);
        break;
    }
  }, []);
  
  const connect = useCallback(() => {
    const { setConnected, setError } = useGameStore.getState();
    
    if (socketInstance?.connected || isConnecting.current) return;
    
    isConnecting.current = true;
    
    socketInstance = io({
      path: '/ws',
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: maxReconnectAttempts,
      reconnectionDelay: 1000,
    });
    
    socketInstance.on('connect', () => {
      isConnecting.current = false;
      setConnected(true);
      reconnectAttempts.current = 0;
      console.log('Socket.IO connected');
    });
    
    socketInstance.on('disconnect', () => {
      isConnecting.current = false;
      setConnected(false);
      console.log('Socket.IO disconnected');
    });
    
    socketInstance.on('connect_error', (error) => {
      isConnecting.current = false;
      console.error('Socket.IO connection error:', error);
      setError('Connection error. Retrying...');
    });
    
    socketInstance.on('message', (data: string) => {
      try {
        const message: ServerEvent = JSON.parse(data);
        handleServerEvent(message);
      } catch (e) {
        console.error('Failed to parse message:', e);
      }
    });
  }, [handleServerEvent]);
  
  const send = useCallback((event: ClientEvent) => {
    if (socketInstance?.connected) {
      socketInstance.emit('message', JSON.stringify(event));
    } else {
      console.error('Socket.IO not connected, attempting to connect...');
      connect();
      setTimeout(() => {
        if (socketInstance?.connected) {
          socketInstance.emit('message', JSON.stringify(event));
        }
      }, 500);
    }
  }, [connect]);
  
  const disconnect = useCallback(() => {
    const { setConnected } = useGameStore.getState();
    socketInstance?.disconnect();
    socketInstance = null;
    setConnected(false);
  }, []);
  
  const isConnected = useCallback(() => {
    return socketInstance?.connected ?? false;
  }, []);
  
  return { connect, disconnect, send, isConnected };
}
