import type { Player, CardTemplate } from '@shared/schema';

export type TruthOrDareChoice = 'TRUTH' | 'DARE';
export type TruthOrDareTier = 1 | 2 | 3 | 4 | 5;

export interface TruthOrDarePrompt {
  id: string;
  type: TruthOrDareChoice;
  tier: TruthOrDareTier;
  prompt: string;
  alternatives?: string[];
}

export interface TruthOrDareGameState {
  id: string;
  type: 'TRUTH_OR_DARE';
  phase: 'LOBBY' | 'CHOOSING' | 'PROMPT' | 'RESPONSE' | 'RESULT';
  round: number;
  currentPlayerIndex: number;
  players: (Player & { score: number; ready: boolean })[];
  currentCard: CardTemplate | null;
  data: {
    currentChoice: TruthOrDareChoice | null;
    currentPrompt: TruthOrDarePrompt | null;
    currentTier: TruthOrDareTier;
    responses: Record<string, { completed: boolean; skipped: boolean }>;
    partnerResponse: 'accept' | 'reject' | 'modify' | null;
    modifiedDare: string | null;
    roundHistory: {
      playerId: string;
      choice: TruthOrDareChoice;
      prompt: string;
      completed: boolean;
    }[];
  };
  createdAt: number;
  version: number;
}

const TRUTH_PROMPTS: TruthOrDarePrompt[] = [
  { id: 't1', type: 'TRUTH', tier: 1, prompt: "What's your favorite thing about your partner?" },
  { id: 't2', type: 'TRUTH', tier: 1, prompt: "When did you first realize you had feelings for them?" },
  { id: 't3', type: 'TRUTH', tier: 1, prompt: "What's the sweetest thing they've ever done for you?" },
  { id: 't4', type: 'TRUTH', tier: 2, prompt: "What's something they do that drives you wild?" },
  { id: 't5', type: 'TRUTH', tier: 2, prompt: "Describe your perfect romantic evening together" },
  { id: 't6', type: 'TRUTH', tier: 2, prompt: "What's a secret fantasy you've never shared?" },
  { id: 't7', type: 'TRUTH', tier: 3, prompt: "Where's the most adventurous place you'd want to be intimate?" },
  { id: 't8', type: 'TRUTH', tier: 3, prompt: "What's your favorite physical feature of your partner?" },
  { id: 't9', type: 'TRUTH', tier: 4, prompt: "Describe in detail your hottest memory together" },
  { id: 't10', type: 'TRUTH', tier: 4, prompt: "What's something you want to try but haven't asked?" },
  { id: 't11', type: 'TRUTH', tier: 5, prompt: "What's your deepest, most intimate desire?" },
  { id: 't12', type: 'TRUTH', tier: 5, prompt: "Confess something you've been too shy to say" },
];

const DARE_PROMPTS: TruthOrDarePrompt[] = [
  { id: 'd1', type: 'DARE', tier: 1, prompt: "Give your partner a 30-second shoulder massage" },
  { id: 'd2', type: 'DARE', tier: 1, prompt: "Hold hands and look into their eyes for 1 minute" },
  { id: 'd3', type: 'DARE', tier: 1, prompt: "Whisper something sweet in their ear" },
  { id: 'd4', type: 'DARE', tier: 2, prompt: "Kiss their neck for 10 seconds" },
  { id: 'd5', type: 'DARE', tier: 2, prompt: "Give them a slow, sensual kiss" },
  { id: 'd6', type: 'DARE', tier: 2, prompt: "Trace your fingers along their arm while maintaining eye contact" },
  { id: 'd7', type: 'DARE', tier: 3, prompt: "Sit on their lap and whisper a fantasy" },
  { id: 'd8', type: 'DARE', tier: 3, prompt: "Give a 2-minute full body massage" },
  { id: 'd9', type: 'DARE', tier: 4, prompt: "Remove one article of clothing of their choice" },
  { id: 'd10', type: 'DARE', tier: 4, prompt: "Demonstrate your favorite kissing technique" },
  { id: 'd11', type: 'DARE', tier: 5, prompt: "Act out a scene from your fantasy" },
  { id: 'd12', type: 'DARE', tier: 5, prompt: "Dare of your partner's choice - no limits" },
];

export class TruthOrDareGame {
  public state: TruthOrDareGameState;
  private turnIndex: number = 0;

  constructor(gameId: string, players: Player[]) {
    this.state = {
      id: gameId,
      type: 'TRUTH_OR_DARE',
      phase: 'LOBBY',
      round: 1,
      currentPlayerIndex: 0,
      players: players.map(p => ({ ...p, score: 0, ready: false })),
      currentCard: null,
      data: {
        currentChoice: null,
        currentPrompt: null,
        currentTier: 1,
        responses: {},
        partnerResponse: null,
        modifiedDare: null,
        roundHistory: []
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
    return this.state.players.every(p => p.ready);
  }

  start(): TruthOrDareGameState {
    this.state.phase = 'CHOOSING';
    this.state.version++;
    return this.state;
  }

  makeChoice(playerId: string, choice: TruthOrDareChoice): TruthOrDarePrompt | null {
    const currentPlayer = this.state.players[this.state.currentPlayerIndex];
    if (!currentPlayer || currentPlayer.id !== playerId) return null;

    this.state.data.currentChoice = choice;
    
    const prompts = choice === 'TRUTH' ? TRUTH_PROMPTS : DARE_PROMPTS;
    const tierPrompts = prompts.filter(p => p.tier <= this.state.data.currentTier + 1);
    const randomPrompt = tierPrompts[Math.floor(Math.random() * tierPrompts.length)];
    
    this.state.data.currentPrompt = randomPrompt;
    this.state.phase = 'PROMPT';
    this.state.version++;
    
    return randomPrompt;
  }

  partnerRespond(playerId: string, response: 'accept' | 'reject' | 'modify', modifiedDare?: string): void {
    const currentPlayer = this.state.players[this.state.currentPlayerIndex];
    if (currentPlayer && currentPlayer.id === playerId) return;

    this.state.data.partnerResponse = response;
    if (response === 'modify' && modifiedDare) {
      this.state.data.modifiedDare = modifiedDare;
    }
    this.state.phase = 'RESPONSE';
    this.state.version++;
  }

  completePrompt(playerId: string, completed: boolean): void {
    const currentPlayer = this.state.players[this.state.currentPlayerIndex];
    if (!currentPlayer || currentPlayer.id !== playerId) return;

    this.state.data.responses[playerId] = { completed, skipped: !completed };
    
    if (completed) {
      currentPlayer.score += this.state.data.currentTier * 10;
      if (this.state.data.currentTier < 5 && this.state.round % 3 === 0) {
        this.state.data.currentTier = Math.min(5, this.state.data.currentTier + 1) as TruthOrDareTier;
      }
    }

    this.state.data.roundHistory.push({
      playerId,
      choice: this.state.data.currentChoice!,
      prompt: this.state.data.currentPrompt?.prompt || '',
      completed
    });

    this.state.phase = 'RESULT';
    this.state.version++;
  }

  nextRound(): void {
    this.turnIndex = (this.turnIndex + 1) % this.state.players.length;
    this.state.currentPlayerIndex = this.turnIndex;
    this.state.round++;
    this.state.data.currentChoice = null;
    this.state.data.currentPrompt = null;
    this.state.data.partnerResponse = null;
    this.state.data.modifiedDare = null;
    this.state.phase = 'CHOOSING';
    this.state.version++;
  }

  getState(): TruthOrDareGameState {
    return this.state;
  }
}
