import { GameState, GamePlayer } from '@shared/types/game';
import { cardEngine } from '../services/cardEngine';

export class DeepSyncGame {
  public state: GameState;
  private roundTimer: NodeJS.Timeout | null = null;

  constructor(gameId: string, players: GamePlayer[]) {
    this.state = {
      id: gameId,
      type: 'deepSync',
      phase: 'LOBBY',
      round: 1,
      maxRounds: 5,
      currentPlayerIndex: 0,
      players: players.map(p => ({ ...p, score: 0, ready: false })),
      currentCard: null,
      data: {
        answers: new Map<string, string>(),
        syncScores: [] as number[],
        tier: 1,
        intimacyMeter: 0
      },
      createdAt: Date.now(),
      version: 0
    };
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

  start(): GameState {
    this.state.phase = 'ROUND_START';
    this.state.currentCard = cardEngine.getCard('deepSync', this.state.data.tier);
    this.state.data.answers = new Map<string, string>();
    this.state.version++;
    return this.state;
  }

  submitAnswer(playerId: string, answer: string): boolean {
    if (this.state.phase !== 'PLAYING') {
      throw new Error('Cannot submit answer in current phase');
    }

    (this.state.data.answers as Map<string, string>).set(playerId, answer);
    this.state.version++;

    if ((this.state.data.answers as Map<string, string>).size === this.state.players.length) {
      this.state.phase = 'ROUND_RESULT';
      this.calculateSyncScore();
    }

    return true;
  }

  private calculateSyncScore(): void {
    const answers = Array.from((this.state.data.answers as Map<string, string>).values());
    
    if (answers.length === 2) {
      const similarity = this.stringSimilarity(answers[0], answers[1]);
      const score = Math.round(similarity * 100);
      
      (this.state.data.syncScores as number[]).push(score);
      this.state.data.intimacyMeter += score;
      
      this.state.players.forEach((p: GamePlayer) => {
        p.score += Math.round(score / 10);
      });

      if (this.state.data.intimacyMeter > 200 * this.state.data.tier) {
        this.state.data.tier = Math.min(5, this.state.data.tier + 1);
      }
    }
  }

  private stringSimilarity(s1: string, s2: string): number {
    const longer = s1.length > s2.length ? s1 : s2;
    const shorter = s1.length > s2.length ? s2 : s1;
    const editDistance = this.levenshteinDistance(longer, shorter);
    return longer.length === 0 ? 1 : (longer.length - editDistance) / longer.length;
  }

  private levenshteinDistance(s1: string, s2: string): number {
    const costs: number[] = [];
    for (let i = 0; i <= s1.length; i++) {
      let lastValue = i;
      for (let j = 0; j <= s2.length; j++) {
        if (i === 0) {
          costs[j] = j;
        } else if (j > 0) {
          let newValue = costs[j - 1];
          if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
            newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
          }
          costs[j - 1] = lastValue;
          lastValue = newValue;
        }
      }
      if (i > 0) costs[s2.length] = lastValue;
    }
    return costs[s2.length];
  }

  nextRound(): GameState {
    if (this.state.round < this.state.maxRounds) {
      this.state.round++;
      this.state.phase = 'ROUND_START';
      this.state.currentCard = cardEngine.getCard('deepSync', this.state.data.tier);
      this.state.data.answers = new Map<string, string>();
      this.state.players.forEach((p: GamePlayer) => (p.ready = false));
      this.state.version++;
      return this.state;
    } else {
      this.state.phase = 'GAME_END';
      this.state.version++;
      return this.state;
    }
  }

  getState(): GameState {
    return this.state;
  }

  cleanup(): void {
    if (this.roundTimer) clearTimeout(this.roundTimer);
  }
}
