import { Server } from 'socket.io';
import type { Server as HttpServer } from 'http';
import { nanoid } from 'nanoid';
import type { 
  ClientEvent, 
  ServerEvent, 
  RoomState, 
  Player, 
  GameMode, 
  GameType, 
  RoomSettings,
  ChatMessage,
  GameAction
} from '@shared/schema';
import { GameEngine } from './game-engine';
import { CardEngine } from './card-engine';

interface ConnectedClient {
  socketId: string;
  playerId: string;
  roomId: string | null;
  playerName: string;
}

export class WebSocketServer {
  private io: Server;
  private rooms: Map<string, RoomState> = new Map();
  private clients: Map<string, ConnectedClient> = new Map();
  private gameEngines: Map<string, GameEngine> = new Map();
  private cardEngine: CardEngine = new CardEngine();

  constructor(httpServer: HttpServer) {
    this.io = new Server(httpServer, {
      path: '/ws',
      cors: {
        origin: '*',
        methods: ['GET', 'POST']
      }
    });

    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.io.on('connection', (socket) => {
      console.log(`Client connected: ${socket.id}`);
      
      this.clients.set(socket.id, {
        socketId: socket.id,
        playerId: nanoid(10),
        roomId: null,
        playerName: '',
      });

      socket.on('message', (data: string) => {
        try {
          const event: ClientEvent = JSON.parse(data);
          this.handleClientEvent(socket.id, event);
        } catch (e) {
          console.error('Failed to parse message:', e);
          this.sendError(socket.id, 'Invalid message format');
        }
      });

      socket.on('disconnect', () => {
        this.handleDisconnect(socket.id);
      });
    });
  }

  private handleClientEvent(socketId: string, event: ClientEvent) {
    const client = this.clients.get(socketId);
    if (!client) return;

    switch (event.type) {
      case 'ROOM_CREATE':
        this.handleRoomCreate(socketId, event.payload);
        break;
      case 'ROOM_JOIN':
        this.handleRoomJoin(socketId, event.payload);
        break;
      case 'ROOM_LEAVE':
        this.handleRoomLeave(socketId, event.payload);
        break;
      case 'PLAYER_READY':
        this.handlePlayerReady(socketId, event.payload);
        break;
      case 'GAME_SELECT':
        this.handleGameSelect(socketId, event.payload);
        break;
      case 'GAME_START':
        this.handleGameStart(socketId, event.payload);
        break;
      case 'ROUND_ACTION':
        this.handleRoundAction(socketId, event.payload);
        break;
      case 'CHAT_MESSAGE':
        this.handleChatMessage(socketId, event.payload);
        break;
      case 'EMOJI_REACT':
        this.handleEmojiReact(socketId, event.payload);
        break;
      case 'SAFE_SKIP':
        this.handleSafeSkip(socketId, event.payload);
        break;
      case 'SAFE_WORD':
        this.handleSafeWord(socketId, event.payload);
        break;
      case 'CONSENT_RESPONSE':
        this.handleConsentResponse(socketId, event.payload);
        break;
    }
  }

  private handleRoomCreate(socketId: string, payload: { 
    mode: GameMode; 
    playerName: string; 
    settings: Partial<RoomSettings> 
  }) {
    const client = this.clients.get(socketId);
    if (!client) return;

    const roomId = this.generateRoomCode();
    const playerId = client.playerId;

    const player: Player = {
      id: playerId,
      name: payload.playerName,
      avatar: '',
      isReady: false,
      isHost: true,
      isConnected: true,
      score: 0,
      safeSkipsRemaining: 3,
      repairTokens: 2,
      position: 0,
      drinks: 0,
    };

    const settings: RoomSettings = {
      intensity: payload.settings.intensity ?? 2,
      boundaries: payload.settings.boundaries ?? [],
      safeWordEnabled: payload.settings.safeWordEnabled ?? true,
      maxPlayers: payload.settings.maxPlayers ?? 4,
      isLocal: payload.settings.isLocal ?? false,
    };

    const room: RoomState = {
      id: roomId,
      mode: payload.mode,
      players: [player],
      activeGame: null,
      settings,
      chat: [],
      safeWordTriggered: false,
    };

    this.rooms.set(roomId, room);
    client.roomId = roomId;
    client.playerName = payload.playerName;

    this.joinSocketRoom(socketId, roomId);
    this.sendToSocket(socketId, {
      type: 'ROOM_CREATED',
      payload: { roomId, room }
    });
  }

  private handleRoomJoin(socketId: string, payload: { roomId: string; playerName: string }) {
    const client = this.clients.get(socketId);
    if (!client) return;

    const room = this.rooms.get(payload.roomId);
    if (!room) {
      this.sendError(socketId, 'Room not found');
      return;
    }

    if (room.players.length >= room.settings.maxPlayers) {
      this.sendError(socketId, 'Room is full');
      return;
    }

    const playerId = client.playerId;
    const player: Player = {
      id: playerId,
      name: payload.playerName,
      avatar: '',
      isReady: false,
      isHost: false,
      isConnected: true,
      score: 0,
      safeSkipsRemaining: 3,
      repairTokens: 2,
      position: 0,
      drinks: 0,
    };

    room.players.push(player);
    client.roomId = payload.roomId;
    client.playerName = payload.playerName;

    this.joinSocketRoom(socketId, payload.roomId);
    
    this.sendToSocket(socketId, {
      type: 'ROOM_JOINED',
      payload: { playerId, room }
    });

    this.broadcastToRoom(payload.roomId, {
      type: 'PLAYER_JOINED',
      payload: { player }
    }, socketId);

    this.broadcastRoomUpdate(payload.roomId);
  }

  private handleRoomLeave(socketId: string, payload: { roomId: string }) {
    this.removePlayerFromRoom(socketId, payload.roomId);
  }

  private handlePlayerReady(socketId: string, payload: { roomId: string }) {
    const client = this.clients.get(socketId);
    if (!client) return;

    const room = this.rooms.get(payload.roomId);
    if (!room) return;

    const player = room.players.find(p => p.id === client.playerId);
    if (player) {
      player.isReady = true;
      this.broadcastRoomUpdate(payload.roomId);
    }
  }

  private handleGameSelect(socketId: string, payload: { roomId: string; gameId: GameType }) {
    const client = this.clients.get(socketId);
    if (!client) return;

    const room = this.rooms.get(payload.roomId);
    if (!room) return;

    const player = room.players.find(p => p.id === client.playerId);
    if (!player?.isHost) {
      this.sendError(socketId, 'Only the host can select a game');
      return;
    }

    // Create the game engine but don't set room.activeGame yet
    // The game only becomes active after GAME_START is called
    const gameEngine = new GameEngine(payload.gameId, room, this.cardEngine);
    this.gameEngines.set(payload.roomId, gameEngine);

    // Store selected game info without making it "active" (which triggers navigation)
    room.selectedGameId = payload.gameId;
    
    this.broadcastRoomUpdate(payload.roomId);
  }

  private handleGameStart(socketId: string, payload: { roomId: string }) {
    const client = this.clients.get(socketId);
    if (!client) return;

    const room = this.rooms.get(payload.roomId);
    if (!room) return;

    const player = room.players.find(p => p.id === client.playerId);
    if (!player?.isHost) {
      this.sendError(socketId, 'Only the host can start the game');
      return;
    }

    const allReady = room.players.every(p => p.isReady);
    if (!allReady) {
      this.sendError(socketId, 'All players must be ready');
      return;
    }

    const gameEngine = this.gameEngines.get(payload.roomId);
    if (!gameEngine) {
      this.sendError(socketId, 'No game selected');
      return;
    }

    gameEngine.startGame();
    room.activeGame = gameEngine.getGameState();

    this.broadcastToRoom(payload.roomId, {
      type: 'GAME_STARTED',
      payload: { game: room.activeGame }
    });
  }

  private handleRoundAction(socketId: string, payload: { roomId: string; action: GameAction }) {
    const client = this.clients.get(socketId);
    if (!client) return;

    const room = this.rooms.get(payload.roomId);
    if (!room) return;

    const gameEngine = this.gameEngines.get(payload.roomId);
    if (!gameEngine) return;

    gameEngine.handleAction(client.playerId, payload.action);
    room.activeGame = gameEngine.getGameState();

    this.broadcastToRoom(payload.roomId, {
      type: 'GAME_STATE_UPDATE',
      payload: { game: room.activeGame }
    });
  }

  private handleChatMessage(socketId: string, payload: { roomId: string; message: string }) {
    const client = this.clients.get(socketId);
    if (!client) return;

    const room = this.rooms.get(payload.roomId);
    if (!room) return;

    const chatMessage: ChatMessage = {
      id: nanoid(8),
      playerId: client.playerId,
      playerName: client.playerName,
      message: payload.message,
      timestamp: Date.now(),
    };

    room.chat.push(chatMessage);

    this.broadcastToRoom(payload.roomId, {
      type: 'CHAT_UPDATE',
      payload: { message: chatMessage }
    });
  }

  private handleEmojiReact(socketId: string, payload: { roomId: string; emoji: string }) {
    const client = this.clients.get(socketId);
    if (!client) return;

    const gameEngine = this.gameEngines.get(payload.roomId);
    if (!gameEngine) return;

    gameEngine.handleEmojiReact(client.playerId, payload.emoji);
    
    const room = this.rooms.get(payload.roomId);
    if (room) {
      room.activeGame = gameEngine.getGameState();
      this.broadcastToRoom(payload.roomId, {
        type: 'GAME_STATE_UPDATE',
        payload: { game: room.activeGame }
      });
    }
  }

  private handleSafeSkip(socketId: string, payload: { roomId: string }) {
    const client = this.clients.get(socketId);
    if (!client) return;

    const room = this.rooms.get(payload.roomId);
    if (!room) return;

    const player = room.players.find(p => p.id === client.playerId);
    if (player && player.safeSkipsRemaining > 0) {
      player.safeSkipsRemaining--;
      
      const gameEngine = this.gameEngines.get(payload.roomId);
      if (gameEngine) {
        gameEngine.nextRound();
        room.activeGame = gameEngine.getGameState();
      }

      this.broadcastRoomUpdate(payload.roomId);
    }
  }

  private handleSafeWord(socketId: string, payload: { roomId: string }) {
    const client = this.clients.get(socketId);
    if (!client) return;

    const room = this.rooms.get(payload.roomId);
    if (!room || !room.settings.safeWordEnabled) return;

    room.safeWordTriggered = true;

    this.broadcastToRoom(payload.roomId, {
      type: 'SAFE_WORD_TRIGGERED',
      payload: { triggeredBy: client.playerId }
    });

    this.broadcastRoomUpdate(payload.roomId);
  }

  private handleConsentResponse(socketId: string, payload: { roomId: string; consented: boolean }) {
    const client = this.clients.get(socketId);
    if (!client) return;

    const gameEngine = this.gameEngines.get(payload.roomId);
    if (!gameEngine) return;

    gameEngine.handleConsent(client.playerId, payload.consented);
    
    const room = this.rooms.get(payload.roomId);
    if (room) {
      room.activeGame = gameEngine.getGameState();
      this.broadcastToRoom(payload.roomId, {
        type: 'GAME_STATE_UPDATE',
        payload: { game: room.activeGame }
      });
    }
  }

  private handleDisconnect(socketId: string) {
    const client = this.clients.get(socketId);
    if (!client) return;

    if (client.roomId) {
      const room = this.rooms.get(client.roomId);
      if (room) {
        const player = room.players.find(p => p.id === client.playerId);
        if (player) {
          player.isConnected = false;
          this.broadcastRoomUpdate(client.roomId);

          setTimeout(() => {
            const currentClient = this.clients.get(socketId);
            if (!currentClient || !currentClient.roomId) {
              this.removePlayerFromRoom(socketId, client.roomId!);
            }
          }, 30000);
        }
      }
    }

    this.clients.delete(socketId);
    console.log(`Client disconnected: ${socketId}`);
  }

  private removePlayerFromRoom(socketId: string, roomId: string) {
    const client = this.clients.get(socketId);
    const room = this.rooms.get(roomId);
    
    if (!room) return;

    if (client) {
      room.players = room.players.filter(p => p.id !== client.playerId);
      client.roomId = null;

      this.broadcastToRoom(roomId, {
        type: 'PLAYER_LEFT',
        payload: { playerId: client.playerId }
      });
    }

    if (room.players.length === 0) {
      this.rooms.delete(roomId);
      this.gameEngines.delete(roomId);
    } else if (room.players.length > 0 && !room.players.some(p => p.isHost)) {
      room.players[0].isHost = true;
    }

    this.broadcastRoomUpdate(roomId);
  }

  private generateRoomCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  private joinSocketRoom(socketId: string, roomId: string) {
    const socket = this.io.sockets.sockets.get(socketId);
    if (socket) {
      socket.join(roomId);
    }
  }

  private sendToSocket(socketId: string, event: ServerEvent) {
    const socket = this.io.sockets.sockets.get(socketId);
    if (socket) {
      socket.send(JSON.stringify(event));
    }
  }

  private sendError(socketId: string, message: string) {
    this.sendToSocket(socketId, {
      type: 'ERROR',
      payload: { message }
    });
  }

  private broadcastToRoom(roomId: string, event: ServerEvent, excludeSocket?: string) {
    const room = this.rooms.get(roomId);
    if (!room) return;

    this.io.to(roomId).emit('message', JSON.stringify(event));
  }

  private broadcastRoomUpdate(roomId: string) {
    const room = this.rooms.get(roomId);
    if (!room) return;

    this.broadcastToRoom(roomId, {
      type: 'ROOM_UPDATE',
      payload: { room }
    });
  }
}
