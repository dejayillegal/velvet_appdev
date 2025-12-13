import type { Player, CardTemplate } from '@shared/schema';
import { boardGameEngine, BoardSquare } from '../services/boardGameEngine';

export interface PlayerPosition {
  playerId: string;
  position: number;
  diceValue: number;
  lastMove: {
    from: number;
    to: number;
    jumped: boolean;
    timestamp: number;
  } | null;
}

export interface NaughtyLadderGameState {
  id: string;
  type: 'NAUGHTY_LADDER';
  phase: 'LOBBY' | 'PLAYING' | 'ACTION' | 'GAME_END';
  round: number;
  currentPlayerIndex: number;
  players: (Player & { score: number; ready: boolean })[];
  currentCard: CardTemplate | null;
  data: {
    board: BoardSquare[];
    playerPositions: Record<string, number>;
    diceHistory: number[];
    currentDiceValue: number;
    winner: string | null;
    lastAction: {
      playerId: string;
      from: number;
      to: number;
      jumped: boolean;
      square: BoardSquare;
    } | null;
  };
  createdAt: number;
  version: number;
}

export class NaughtyLadderGame {
  public state: NaughtyLadderGameState;
  public board: BoardSquare[];
  private playerPositions: Map<string, PlayerPosition> = new Map();
  private turnIndex: number = 0;

  constructor(gameId: string, players: Player[]) {
    this.board = boardGameEngine.generateNaughtyLadderBoard();

    this.state = {
      id: gameId,
      type: 'NAUGHTY_LADDER',
      phase: 'LOBBY',
      round: 1,
      currentPlayerIndex: 0,
      players: players.map(p => ({ ...p, score: 0, ready: false })),
      currentCard: null,
      data: {
        board: this.board,
        playerPositions: {},
        diceHistory: [],
        currentDiceValue: 0,
        winner: null,
        lastAction: null
      },
      createdAt: Date.now(),
      version: 0
    };

    players.forEach(player => {
      this.playerPositions.set(player.id, {
        playerId: player.id,
        position: 0,
        diceValue: 0,
        lastMove: null
      });
      this.state.data.playerPositions[player.id] = 0;
    });
  }

  playerReady(playerId: string): boolean {
    const player = this.state.players.find(p => p.id === playerId);
    if (!player) return false;
    player.ready = true;
    this.state.version++;
    return this.allPlayersReady();
  }

  private allPlayersReady(): boolean {
    return this.state.players.every(p => p.ready);
  }

  start(): NaughtyLadderGameState {
    this.state.phase = 'PLAYING';
    this.state.version++;
    return this.state;
  }

  rollDice(): {
    diceValue: number;
    playerId: string;
    playerName: string;
    isValid: boolean;
  } {
    if (this.state.phase !== 'PLAYING') {
      return {
        diceValue: 0,
        playerId: '',
        playerName: '',
        isValid: false
      };
    }

    const currentPlayer = this.state.players[this.state.currentPlayerIndex];
    if (!currentPlayer) {
      return {
        diceValue: 0,
        playerId: '',
        playerName: '',
        isValid: false
      };
    }

    const diceValue = boardGameEngine.rollDice();
    
    if (diceValue === -1) {
      return {
        diceValue: 0,
        playerId: currentPlayer.id,
        playerName: currentPlayer.name,
        isValid: false
      };
    }

    this.state.data.currentDiceValue = diceValue;
    this.state.data.diceHistory.push(diceValue);
    this.state.version++;

    return {
      diceValue,
      playerId: currentPlayer.id,
      playerName: currentPlayer.name,
      isValid: true
    };
  }

  movePlayer(playerId: string): {
    from: number;
    to: number;
    square: BoardSquare;
    jumped: boolean;
    action: string | null;
  } {
    const playerPos = this.playerPositions.get(playerId);
    if (!playerPos) throw new Error('Player not found');

    const diceValue = this.state.data.currentDiceValue;
    if (diceValue === 0) throw new Error('No valid dice roll');

    const { newPos, square, jumped } = boardGameEngine.movePlayer(
      playerPos.position,
      diceValue,
      this.board
    );

    const from = playerPos.position;
    playerPos.position = newPos;
    playerPos.diceValue = diceValue;
    playerPos.lastMove = {
      from,
      to: newPos,
      jumped,
      timestamp: Date.now()
    };

    const player = this.state.players.find(p => p.id === playerId);
    if (player) {
      player.score += diceValue * 10;
      if (jumped) player.score += 50;
      if (newPos >= 20) player.score += 500;
    }

    this.state.data.playerPositions[playerId] = newPos;
    this.state.data.lastAction = {
      playerId,
      from,
      to: newPos,
      jumped,
      square
    };

    this.state.phase = 'ACTION';

    if (newPos >= 20) {
      this.state.data.winner = playerId;
      this.state.phase = 'GAME_END';
    }

    this.state.version++;

    return {
      from,
      to: newPos,
      square,
      jumped,
      action: square?.action || null
    };
  }

  completeAction(): void {
    if (this.state.phase !== 'ACTION') return;
    
    this.turnIndex = (this.turnIndex + 1) % this.state.players.length;
    this.state.currentPlayerIndex = this.turnIndex;
    this.state.data.currentDiceValue = 0;
    this.state.phase = 'PLAYING';
    this.state.round++;
    this.state.version++;
  }

  getState(): NaughtyLadderGameState {
    return this.state;
  }

  getBoard(): BoardSquare[] {
    return this.board;
  }

  getPlayerPositions(): Record<string, number> {
    const positions: Record<string, number> = {};
    this.playerPositions.forEach((pos, playerId) => {
      positions[playerId] = pos.position;
    });
    return positions;
  }
}
