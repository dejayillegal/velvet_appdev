import type { Player, CardTemplate } from '@shared/schema';

export type WouldYouRatherTier = 1 | 2 | 3 | 4 | 5;

export interface WouldYouRatherQuestion {
  id: string;
  tier: WouldYouRatherTier;
  optionA: string;
  optionB: string;
  followUp?: string;
}

export interface WouldYouRatherGameState {
  id: string;
  type: 'WOULD_YOU_RATHER';
  phase: 'LOBBY' | 'CHOOSING' | 'REVEAL' | 'DISCUSSION' | 'RESULT';
  round: number;
  currentPlayerIndex: number;
  players: (Player & { score: number; ready: boolean })[];
  currentCard: CardTemplate | null;
  data: {
    currentQuestion: WouldYouRatherQuestion | null;
    currentTier: WouldYouRatherTier;
    playerChoices: Record<string, 'A' | 'B'>;
    revealed: boolean;
    syncScore: number;
    totalMatches: number;
    followUpAsked: boolean;
    followUpQuestion: string | null;
    roundHistory: {
      question: WouldYouRatherQuestion;
      choices: Record<string, 'A' | 'B'>;
      matched: boolean;
    }[];
  };
  createdAt: number;
  version: number;
}

const QUESTIONS: WouldYouRatherQuestion[] = [
  { id: 'w1', tier: 1, optionA: "Have breakfast in bed every day", optionB: "Have a romantic dinner every night", followUp: "What would be your ideal menu?" },
  { id: 'w2', tier: 1, optionA: "Go on a beach vacation together", optionB: "Go on a mountain adventure together", followUp: "Describe your dream trip" },
  { id: 'w3', tier: 1, optionA: "Receive a surprise gift", optionB: "Plan surprises for each other", followUp: "What's the best surprise you've given or received?" },
  { id: 'w4', tier: 2, optionA: "Have more spontaneous dates", optionB: "Have more planned romantic evenings", followUp: "What's your most memorable date?" },
  { id: 'w5', tier: 2, optionA: "Always know what your partner is thinking", optionB: "Always know what makes them happy", followUp: "What do you think makes them happiest?" },
  { id: 'w6', tier: 2, optionA: "Take a couples dance class", optionB: "Take a couples cooking class", followUp: "What would you want to learn together?" },
  { id: 'w7', tier: 3, optionA: "Be serenaded by your partner", optionB: "Have your partner write you a love letter", followUp: "What would you want them to express?" },
  { id: 'w8', tier: 3, optionA: "Have a slow, romantic evening", optionB: "Have an exciting, adventurous night", followUp: "Describe your ideal scenario" },
  { id: 'w9', tier: 3, optionA: "Give a full body massage", optionB: "Receive a full body massage", followUp: "What's your favorite part of physical affection?" },
  { id: 'w10', tier: 4, optionA: "Try something new and exciting together", optionB: "Perfect something you already love doing together", followUp: "What would that be?" },
  { id: 'w11', tier: 4, optionA: "Spend a whole day just focused on intimacy", optionB: "Build anticipation over a week", followUp: "What builds the most anticipation for you?" },
  { id: 'w12', tier: 5, optionA: "Act out your partner's fantasy", optionB: "Have them act out yours", followUp: "What would that look like?" },
  { id: 'w13', tier: 5, optionA: "Try something completely new and adventurous", optionB: "Recreate your most passionate memory", followUp: "What moment stands out most?" },
];

export class WouldYouRatherGame {
  public state: WouldYouRatherGameState;
  private usedQuestionIds: Set<string> = new Set();

  constructor(gameId: string, players: Player[]) {
    this.state = {
      id: gameId,
      type: 'WOULD_YOU_RATHER',
      phase: 'LOBBY',
      round: 1,
      currentPlayerIndex: 0,
      players: players.map(p => ({ ...p, score: 0, ready: false })),
      currentCard: null,
      data: {
        currentQuestion: null,
        currentTier: 1,
        playerChoices: {},
        revealed: false,
        syncScore: 0,
        totalMatches: 0,
        followUpAsked: false,
        followUpQuestion: null,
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

  start(): WouldYouRatherGameState {
    this.drawQuestion();
    this.state.phase = 'CHOOSING';
    this.state.version++;
    return this.state;
  }

  private drawQuestion(): void {
    const availableQuestions = QUESTIONS.filter(
      q => q.tier <= this.state.data.currentTier + 1 && !this.usedQuestionIds.has(q.id)
    );
    
    if (availableQuestions.length === 0) {
      this.usedQuestionIds.clear();
      return this.drawQuestion();
    }
    
    const question = availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
    this.usedQuestionIds.add(question.id);
    this.state.data.currentQuestion = question;
  }

  makeChoice(playerId: string, choice: 'A' | 'B'): boolean {
    if (this.state.phase !== 'CHOOSING') return false;
    
    const player = this.state.players.find(p => p.id === playerId);
    if (!player) return false;

    this.state.data.playerChoices[playerId] = choice;
    this.state.version++;

    if (Object.keys(this.state.data.playerChoices).length >= 2) {
      this.revealChoices();
    }
    
    return true;
  }

  private revealChoices(): void {
    this.state.data.revealed = true;
    this.state.phase = 'REVEAL';
    
    const choices = Object.values(this.state.data.playerChoices);
    const matched = choices.length >= 2 && choices.every(c => c === choices[0]);
    
    if (matched) {
      this.state.data.syncScore += 10;
      this.state.data.totalMatches++;
      this.state.players.forEach(p => p.score += 10);
      
      if (this.state.data.currentQuestion?.followUp) {
        this.state.data.followUpQuestion = this.state.data.currentQuestion.followUp;
      }

      if (this.state.data.currentTier < 5 && this.state.data.totalMatches % 2 === 0) {
        this.state.data.currentTier = Math.min(5, this.state.data.currentTier + 1) as WouldYouRatherTier;
      }
    }

    this.state.data.roundHistory.push({
      question: this.state.data.currentQuestion!,
      choices: { ...this.state.data.playerChoices },
      matched
    });
    
    this.state.version++;
  }

  askFollowUp(): void {
    if (this.state.data.followUpQuestion) {
      this.state.data.followUpAsked = true;
      this.state.phase = 'DISCUSSION';
      this.state.version++;
    }
  }

  nextRound(): void {
    this.state.round++;
    this.state.data.playerChoices = {};
    this.state.data.revealed = false;
    this.state.data.followUpAsked = false;
    this.state.data.followUpQuestion = null;
    this.drawQuestion();
    this.state.phase = 'CHOOSING';
    this.state.version++;
  }

  getState(): WouldYouRatherGameState {
    return this.state;
  }
}
