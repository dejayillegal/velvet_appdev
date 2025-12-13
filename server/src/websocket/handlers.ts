import { Server as SocketIOServer, Socket } from 'socket.io';
import { DeepSyncGame } from '../games/deepSync';
import { NaughtyLadderGame } from '../games/naughtyLadder';
import { TruthOrDareGame, TruthOrDareChoice } from '../games/truthOrDare';
import { WouldYouRatherGame } from '../games/wouldYouRather';
import { nanoid } from 'nanoid';

const rooms = new Map<string, any>();
const games = new Map<string, any>();

export function setupWebSocketHandlers(io: SocketIOServer) {
  io.on('connection', (socket: Socket) => {
    console.log(`Player connected: ${socket.id}`);

    let currentRoomId: string | null = null;
    let currentPlayerId: string | null = null;

    socket.on('ROOM_JOIN', (data) => {
      try {
        const { roomCode, playerName } = data;
        
        let room = Array.from(rooms.values()).find(r => r.code === roomCode);
        
        if (!room) {
          const roomId = nanoid(10);
          room = {
            id: roomId,
            code: roomCode,
            mode: 'COUPLES_REMOTE',
            players: [],
            settings: { intensity: 3, boundaries: [], safeWordEnabled: true },
            createdAt: Date.now()
          };
          rooms.set(roomId, room);
        }

        const playerId = nanoid(8);
        const player = {
          id: playerId,
          name: playerName || 'Player',
          score: 0,
          ready: false,
          position: 0
        };

        room.players.push(player);
        currentRoomId = room.id;
        currentPlayerId = playerId;

        socket.join(room.id);
        socket.emit('ROOM_JOINED', { roomId: room.id, playerId, players: room.players, code: room.code });
        io.to(room.id).emit('ROOM_UPDATE', room);

        console.log(`${playerName} joined room ${room.code}`);
      } catch (error) {
        socket.emit('ERROR', { message: 'Failed to join room' });
      }
    });

    socket.on('GAME_SELECT', (data) => {
      try {
        const { gameType } = data;
        if (!currentRoomId) throw new Error('Not in room');

        const room = rooms.get(currentRoomId);
        if (!room) throw new Error('Room not found');

        const gameId = nanoid(10);
        let gameInstance: any;

        switch (gameType) {
          case 'deepSync':
          case 'DEEP_SYNC':
            gameInstance = new DeepSyncGame(gameId, room.players);
            break;
          case 'naughtyLadder':
          case 'NAUGHTY_LADDER':
            gameInstance = new NaughtyLadderGame(gameId, room.players);
            break;
          case 'truthOrDare':
          case 'TRUTH_OR_DARE':
            gameInstance = new TruthOrDareGame(gameId, room.players);
            break;
          case 'wouldYouRather':
          case 'WOULD_YOU_RATHER':
            gameInstance = new WouldYouRatherGame(gameId, room.players);
            break;
          default:
            throw new Error(`Unsupported game type: ${gameType}`);
        }

        games.set(gameId, { instance: gameInstance, type: gameType, roomId: currentRoomId });
        room.activeGame = gameId;

        const gameState = gameInstance.getState();
        io.to(currentRoomId).emit('GAME_STARTED', { gameId, gameState });

        console.log(`Game started: ${gameType} (${gameId})`);
      } catch (error: any) {
        socket.emit('ERROR', { message: error.message });
      }
    });

    socket.on('PLAYER_READY', (data) => {
      try {
        const { gameId } = data;
        if (!currentRoomId || !currentPlayerId) throw new Error('Not in game');

        const gameData = games.get(gameId);
        if (!gameData) throw new Error('Game not found');

        const gameInstance = gameData.instance;
        gameInstance.playerReady(currentPlayerId);

        const gameState = gameInstance.getState();
        io.to(currentRoomId).emit('GAME_STATE_UPDATE', { gameState });

        if (gameState.players.every((p: any) => p.ready)) {
          gameInstance.state.phase = 'PLAYING';
          gameInstance.state.version++;
          io.to(currentRoomId).emit('GAME_PHASE_CHANGE', { 
            phase: 'PLAYING',
            gameState: gameInstance.getState()
          });
        }

        console.log(`✅ ${currentPlayerId} ready`);
      } catch (error: any) {
        socket.emit('ERROR', { message: error.message });
      }
    });

    socket.on('GAME_ACTION', (data) => {
      try {
        const { gameId, action, payload } = data;
        if (!currentRoomId || !currentPlayerId) throw new Error('Not in game');

        const gameData = games.get(gameId);
        if (!gameData) throw new Error('Game not found');

        const gameInstance = gameData.instance;

        if (action === 'SUBMIT_ANSWER') {
          gameInstance.submitAnswer(currentPlayerId, payload.answer);
        } else {
          throw new Error('Unsupported action');
        }

        const gameState = gameInstance.getState();
        io.to(currentRoomId).emit('GAME_STATE_UPDATE', { gameState });

        console.log(`🎯 Action: ${action}`);
      } catch (error: any) {
        socket.emit('ERROR', { message: error.message });
      }
    });

    socket.on('NEXT_ROUND', (data) => {
      try {
        const { gameId } = data;
        const gameData = games.get(gameId);
        if (!gameData) throw new Error('Game not found');

        const gameInstance = gameData.instance;
        const gameState = gameInstance.nextRound();

        io.to(currentRoomId as string).emit('GAME_STATE_UPDATE', { gameState });
      } catch (error: any) {
        socket.emit('ERROR', { message: error.message });
      }
    });

    socket.on('disconnect', () => {
      if (currentRoomId) {
        const room = rooms.get(currentRoomId);
        if (room) {
          room.players = room.players.filter((p: any) => p.id !== currentPlayerId);
          io.to(currentRoomId).emit('ROOM_UPDATE', room);
        }
      }
      console.log(`❌ Player disconnected: ${socket.id}`);
    });
  });
}
