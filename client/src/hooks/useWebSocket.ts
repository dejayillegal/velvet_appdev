import { useEffect, useCallback, useRef } from 'react';
import { useGameStore } from '@/state/useGameStore';
import type { ClientEvent, ServerEvent } from '@shared/schema';

export function useWebSocket() {
  const { 
    socket, 
    setSocket, 
    setConnected, 
    setRoom, 
    setPlayerId,
    setError,
    setLoading,
    addChatMessage 
  } = useGameStore();
  
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;
  
  const connect = useCallback(() => {
    if (socket?.readyState === WebSocket.OPEN) return;
    
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
      setConnected(true);
      setSocket(ws);
      reconnectAttempts.current = 0;
      console.log('WebSocket connected');
    };
    
    ws.onclose = () => {
      setConnected(false);
      setSocket(null);
      
      // Attempt reconnection
      if (reconnectAttempts.current < maxReconnectAttempts) {
        reconnectAttempts.current++;
        const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
        setTimeout(connect, delay);
      }
    };
    
    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setError('Connection error. Retrying...');
    };
    
    ws.onmessage = (event) => {
      try {
        const message: ServerEvent = JSON.parse(event.data);
        handleServerEvent(message);
      } catch (e) {
        console.error('Failed to parse message:', e);
      }
    };
    
    setSocket(ws);
  }, [socket, setSocket, setConnected, setError]);
  
  const handleServerEvent = useCallback((event: ServerEvent) => {
    switch (event.type) {
      case 'ROOM_CREATED':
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
  }, [setRoom, setPlayerId, setError, setLoading, addChatMessage]);
  
  const send = useCallback((event: ClientEvent) => {
    const ws = useGameStore.getState().socket;
    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(event));
    } else {
      console.error('WebSocket not connected');
    }
  }, []);
  
  const disconnect = useCallback(() => {
    socket?.close();
    setSocket(null);
    setConnected(false);
  }, [socket, setSocket, setConnected]);
  
  return { connect, disconnect, send };
}
