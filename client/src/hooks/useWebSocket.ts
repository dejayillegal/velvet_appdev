import { useCallback, useRef } from 'react';
import { useGameStore } from '@/state/useGameStore';
import type { ClientEvent, ServerEvent } from '@shared/schema';

export function useWebSocket() {
  const reconnectAttempts = useRef(0);
  const maxReconnectAttempts = 5;
  const isConnecting = useRef(false);
  
  const connect = useCallback(() => {
    const { socket, setSocket, setConnected, setError } = useGameStore.getState();
    
    if (socket?.readyState === WebSocket.OPEN || isConnecting.current) return;
    
    isConnecting.current = true;
    
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
      isConnecting.current = false;
      setConnected(true);
      setSocket(ws);
      reconnectAttempts.current = 0;
      console.log('WebSocket connected');
    };
    
    ws.onclose = () => {
      isConnecting.current = false;
      setConnected(false);
      setSocket(null);
      
      if (reconnectAttempts.current < maxReconnectAttempts) {
        reconnectAttempts.current++;
        const delay = Math.min(1000 * Math.pow(2, reconnectAttempts.current), 30000);
        setTimeout(() => {
          const state = useGameStore.getState();
          if (!state.socket && !isConnecting.current) {
            connect();
          }
        }, delay);
      }
    };
    
    ws.onerror = (error) => {
      isConnecting.current = false;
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
  }, []);
  
  const handleServerEvent = (event: ServerEvent) => {
    const { 
      setRoom, 
      setPlayerId, 
      setError, 
      setLoading, 
      addChatMessage 
    } = useGameStore.getState();
    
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
  };
  
  const send = useCallback((event: ClientEvent) => {
    const ws = useGameStore.getState().socket;
    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(event));
    } else {
      console.error('WebSocket not connected');
    }
  }, []);
  
  const disconnect = useCallback(() => {
    const { socket, setSocket, setConnected } = useGameStore.getState();
    socket?.close();
    setSocket(null);
    setConnected(false);
  }, []);
  
  return { connect, disconnect, send };
}
