import type { 
  GameType, 
  GamePhase, 
  GameState, 
  RoomState, 
  GameAction,
  CardTemplate,
  DeepSyncState,
  RemoteHeatwaveState,
  DirtyConfessionState,
  KinkyCharadesState,
  NaughtyLadderState,
  BlushOrDrinkState
} from '@shared/schema';
import { CardEngine } from './card-engine';

export class GameEngine {
  private gameType: GameType;
  private room: RoomState;
  private cardEngine: CardEngine;
  private state: GameState;
  private phase: GamePhase = 'LOBBY';
  private round: number = 0;

  constructor(gameType: GameType, room: RoomState, cardEngine: CardEngine) {
    this.gameType = gameType;
    this.room = room;
    this.cardEngine = cardEngine;
    this.state = this.initializeState();
  }

  private initializeState(): GameState {
    switch (this.gameType) {
      case 'DEEP_SYNC':
        return {
          type: 'DEEP_SYNC',
          data: {
            currentTier: 1,
            intimacyMeter: 0,
            currentCard: null,
            playerAnswers: {},
            revealedAnswers: {},
            syncScore: 0,
            mirroringPlayer: null,
            mirrorText: '',
          }
        };
      
      case 'REMOTE_HEATWAVE':
        return {
          type: 'REMOTE_HEATWAVE',
          data: {
            category: 'verbal',
            currentCard: null,
            consents: {},
            consentTimer: 10,
            heatMeter: 0,
            storyParts: [],
            currentStoryteller: null,
            calibrationSliders: {},
          }
        };
      
      case 'DIRTY_CONFESSION':
        return {
          type: 'DIRTY_CONFESSION',
          data: {
            currentCard: null,
            targetPlayer: null,
            chosenAction: null,
            votes: {},
            riskLadder: Object.fromEntries(this.room.players.map(p => [p.id, 0])),
            anonymousConfessions: [],
            guessingPhase: false,
          }
        };
      
      case 'KINKY_CHARADES':
        return {
          type: 'KINKY_CHARADES',
          data: {
            currentCard: null,
            actorId: null,
            roleModifier: '',
            hintText: '',
            timer: 60,
            emojiHeat: 0,
            guesses: {},
            isBluffRound: false,
          }
        };
      
      case 'NAUGHTY_LADDER':
        return {
          type: 'NAUGHTY_LADDER',
          data: {
            playerPositions: Object.fromEntries(this.room.players.map(p => [p.id, 1])),
            currentPlayer: null,
            diceValue: null,
            currentCard: null,
            ladders: this.generateLadders(),
            snakes: this.generateSnakes(),
            comboActive: null,
          }
        };
      
      case 'BLUSH_OR_DRINK':
        return {
          type: 'BLUSH_OR_DRINK',
          data: {
            currentCard: null,
            playerAnswers: {},
            revealedAnswers: [],
            blushVotes: {},
            currentTier: 1,
            drinkCounts: Object.fromEntries(this.room.players.map(p => [p.id, 0])),
          }
        };
    }
  }

  private generateLadders(): { from: number; to: number }[] {
    return [
      { from: 4, to: 14 },
      { from: 9, to: 31 },
      { from: 20, to: 38 },
      { from: 28, to: 36 },
    ];
  }

  private generateSnakes(): { from: number; to: number }[] {
    return [
      { from: 17, to: 7 },
      { from: 54, to: 34 },
      { from: 62, to: 19 },
      { from: 87, to: 24 },
    ];
  }

  startGame() {
    this.phase = 'ROUND';
    this.round = 1;
    this.drawNewCard();
    this.initializeRound();
  }

  private initializeRound() {
    switch (this.state.type) {
      case 'DEEP_SYNC':
        this.state.data.playerAnswers = {};
        this.state.data.revealedAnswers = {};
        break;
      
      case 'REMOTE_HEATWAVE':
        this.state.data.consents = {};
        const categories: ('verbal' | 'fantasy' | 'tease')[] = ['verbal', 'fantasy', 'tease'];
        this.state.data.category = categories[Math.floor(Math.random() * categories.length)];
        this.state.data.currentStoryteller = this.room.players[0]?.id || null;
        break;
      
      case 'DIRTY_CONFESSION':
        const playerIndex = (this.round - 1) % this.room.players.length;
        this.state.data.targetPlayer = this.room.players[playerIndex]?.id || null;
        this.state.data.chosenAction = null;
        this.state.data.votes = {};
        break;
      
      case 'KINKY_CHARADES':
        const actorIndex = (this.round - 1) % this.room.players.length;
        this.state.data.actorId = this.room.players[actorIndex]?.id || null;
        this.state.data.timer = 60;
        this.state.data.guesses = {};
        this.state.data.hintText = '';
        this.state.data.emojiHeat = 0;
        const roleModifiers = ['Seductive', 'Shy', 'Dramatic', 'Whispered', 'Bold'];
        this.state.data.roleModifier = roleModifiers[Math.floor(Math.random() * roleModifiers.length)];
        break;
      
      case 'NAUGHTY_LADDER':
        const turnIndex = (this.round - 1) % this.room.players.length;
        this.state.data.currentPlayer = this.room.players[turnIndex]?.id || null;
        this.state.data.diceValue = null;
        break;
      
      case 'BLUSH_OR_DRINK':
        this.state.data.playerAnswers = {};
        this.state.data.revealedAnswers = [];
        this.state.data.blushVotes = {};
        break;
    }
  }

  private drawNewCard() {
    const intensity = this.room.settings.intensity;
    const boundaries = this.room.settings.boundaries;
    
    let gameTag: string;
    switch (this.state.type) {
      case 'DEEP_SYNC':
        gameTag = 'deep-sync';
        break;
      case 'REMOTE_HEATWAVE':
        gameTag = `heatwave-${(this.state.data as RemoteHeatwaveState).category}`;
        break;
      case 'DIRTY_CONFESSION':
        gameTag = 'confession';
        break;
      case 'KINKY_CHARADES':
        gameTag = 'charades';
        break;
      case 'NAUGHTY_LADDER':
        const position = this.state.data.currentPlayer 
          ? (this.state.data as NaughtyLadderState).playerPositions[this.state.data.currentPlayer] || 1
          : 1;
        if (position <= 10) gameTag = 'ladder-safe';
        else if (position <= 20) gameTag = 'ladder-flirty';
        else if (position <= 30) gameTag = 'ladder-spicy';
        else gameTag = 'ladder-wild';
        break;
      case 'BLUSH_OR_DRINK':
        gameTag = 'blush';
        break;
      default:
        gameTag = 'general';
    }

    const card = this.cardEngine.drawCard(gameTag, intensity, boundaries);
    
    switch (this.state.type) {
      case 'DEEP_SYNC':
        (this.state.data as DeepSyncState).currentCard = card;
        break;
      case 'REMOTE_HEATWAVE':
        (this.state.data as RemoteHeatwaveState).currentCard = card;
        break;
      case 'DIRTY_CONFESSION':
        (this.state.data as DirtyConfessionState).currentCard = card;
        break;
      case 'KINKY_CHARADES':
        (this.state.data as KinkyCharadesState).currentCard = card;
        break;
      case 'NAUGHTY_LADDER':
        (this.state.data as NaughtyLadderState).currentCard = card;
        break;
      case 'BLUSH_OR_DRINK':
        (this.state.data as BlushOrDrinkState).currentCard = card;
        break;
    }
  }

  handleAction(playerId: string, action: GameAction) {
    switch (action.type) {
      case 'SUBMIT_ANSWER':
        this.handleSubmitAnswer(playerId, action.answer);
        break;
      case 'SUBMIT_MIRROR':
        this.handleSubmitMirror(playerId, action.text);
        break;
      case 'SUBMIT_VOTE':
        this.handleSubmitVote(playerId, action.vote);
        break;
      case 'CHOOSE_ACTION':
        this.handleChooseAction(playerId, action.action);
        break;
      case 'SUBMIT_GUESS':
        this.handleSubmitGuess(playerId, action.guess);
        break;
      case 'SUBMIT_HINT':
        this.handleSubmitHint(playerId, action.hint);
        break;
      case 'ROLL_DICE':
        this.handleRollDice(playerId);
        break;
      case 'USE_REPAIR_TOKEN':
        this.handleUseRepairToken(playerId);
        break;
      case 'SUBMIT_STORY_PART':
        this.handleSubmitStoryPart(playerId, action.text);
        break;
      case 'SUBMIT_CONFESSION':
        this.handleSubmitConfession(playerId, action.confession);
        break;
      case 'GUESS_AUTHOR':
        this.handleGuessAuthor(playerId, action.confessionId, action.authorId);
        break;
      case 'UPDATE_SLIDER':
        this.handleUpdateSlider(playerId, action.sliderId, action.value);
        break;
    }
  }

  private handleSubmitAnswer(playerId: string, answer: string) {
    if (this.state.type === 'DEEP_SYNC') {
      const data = this.state.data as DeepSyncState;
      data.playerAnswers[playerId] = answer;
      
      if (Object.keys(data.playerAnswers).length >= 2) {
        this.phase = 'REVEAL';
        data.revealedAnswers = { ...data.playerAnswers };
        data.syncScore = this.calculateSyncScore(data.playerAnswers);
        data.intimacyMeter = Math.min(100, data.intimacyMeter + data.syncScore / 2);
        
        if (data.intimacyMeter >= 25 * data.currentTier && data.currentTier < 4) {
          data.currentTier++;
        }
        
        setTimeout(() => {
          this.phase = 'MIRRORING';
          data.mirroringPlayer = this.room.players[this.round % 2]?.id || null;
        }, 5000);
      }
    } else if (this.state.type === 'BLUSH_OR_DRINK') {
      const data = this.state.data as BlushOrDrinkState;
      data.playerAnswers[playerId] = answer;
      
      if (Object.keys(data.playerAnswers).length >= this.room.players.length) {
        this.phase = 'VOTING';
        data.revealedAnswers = Object.keys(data.playerAnswers);
      }
    }
  }

  private handleSubmitMirror(playerId: string, text: string) {
    if (this.state.type === 'DEEP_SYNC') {
      const data = this.state.data as DeepSyncState;
      data.mirrorText = text;
      this.nextRound();
    }
  }

  private handleSubmitVote(playerId: string, vote: boolean | number) {
    if (this.state.type === 'DIRTY_CONFESSION') {
      const data = this.state.data as DirtyConfessionState;
      data.votes[playerId] = vote as boolean;
      
      const nonTargetPlayers = this.room.players.filter(p => p.id !== data.targetPlayer);
      if (Object.keys(data.votes).length >= nonTargetPlayers.length) {
        this.phase = 'RESULT';
        setTimeout(() => this.nextRound(), 3000);
      }
    } else if (this.state.type === 'BLUSH_OR_DRINK') {
      const data = this.state.data as BlushOrDrinkState;
      if (!data.blushVotes[playerId]) {
        data.blushVotes[playerId] = {};
      }
      
      const allVoted = Object.keys(data.blushVotes).length >= this.room.players.length;
      if (allVoted) {
        this.phase = 'RESULT';
        this.calculateDrinks();
        setTimeout(() => this.nextRound(), 5000);
      }
    }
  }

  private handleChooseAction(playerId: string, action: 'answer' | 'dare' | 'drink') {
    if (this.state.type === 'DIRTY_CONFESSION') {
      const data = this.state.data as DirtyConfessionState;
      data.chosenAction = action;
      
      if (action === 'drink') {
        data.riskLadder[playerId] = (data.riskLadder[playerId] || 0) + 1;
        this.nextRound();
      } else {
        this.phase = 'VOTING';
      }
    }
  }

  private handleSubmitGuess(playerId: string, guess: string) {
    if (this.state.type === 'KINKY_CHARADES') {
      const data = this.state.data as KinkyCharadesState;
      data.guesses[playerId] = guess;
      
      const isCorrect = data.currentCard?.prompt.toLowerCase().includes(guess.toLowerCase());
      if (isCorrect) {
        const player = this.room.players.find(p => p.id === playerId);
        if (player) player.score += 10;
        
        const actor = this.room.players.find(p => p.id === data.actorId);
        if (actor) actor.score += 5;
        
        this.phase = 'RESULT';
        setTimeout(() => this.nextRound(), 3000);
      }
    }
  }

  private handleSubmitHint(playerId: string, hint: string) {
    if (this.state.type === 'KINKY_CHARADES') {
      const data = this.state.data as KinkyCharadesState;
      if (playerId === data.actorId) {
        data.hintText = hint;
      }
    }
  }

  private handleRollDice(playerId: string) {
    if (this.state.type === 'NAUGHTY_LADDER') {
      const data = this.state.data as NaughtyLadderState;
      if (playerId !== data.currentPlayer) return;
      
      const diceValue = Math.floor(Math.random() * 6) + 1;
      data.diceValue = diceValue;
      
      let newPosition = (data.playerPositions[playerId] || 1) + diceValue;
      
      const ladder = data.ladders.find(l => l.from === newPosition);
      if (ladder) newPosition = ladder.to;
      
      const snake = data.snakes.find(s => s.from === newPosition);
      if (snake) newPosition = snake.to;
      
      newPosition = Math.min(40, Math.max(1, newPosition));
      data.playerPositions[playerId] = newPosition;
      
      if (newPosition >= 40) {
        this.phase = 'RESULT';
      } else {
        this.drawNewCard();
        setTimeout(() => this.nextRound(), 3000);
      }
    }
  }

  private handleUseRepairToken(playerId: string) {
    const player = this.room.players.find(p => p.id === playerId);
    if (player && player.repairTokens > 0) {
      player.repairTokens--;
      this.nextRound();
    }
  }

  private handleSubmitStoryPart(playerId: string, text: string) {
    if (this.state.type === 'REMOTE_HEATWAVE') {
      const data = this.state.data as RemoteHeatwaveState;
      data.storyParts.push({ playerId, text });
      data.heatMeter = Math.min(100, data.heatMeter + 10);
      
      const currentIndex = this.room.players.findIndex(p => p.id === data.currentStoryteller);
      const nextIndex = (currentIndex + 1) % this.room.players.length;
      data.currentStoryteller = this.room.players[nextIndex]?.id || null;
      
      if (data.storyParts.length >= 10) {
        this.phase = 'RESULT';
        setTimeout(() => this.nextRound(), 5000);
      }
    }
  }

  private handleSubmitConfession(playerId: string, confession: string) {
    if (this.state.type === 'DIRTY_CONFESSION') {
      const data = this.state.data as DirtyConfessionState;
      data.anonymousConfessions.push({
        id: `${Date.now()}`,
        text: confession,
        authorId: playerId,
      });
      
      if (data.anonymousConfessions.length >= this.room.players.length) {
        data.guessingPhase = true;
      }
    }
  }

  private handleGuessAuthor(playerId: string, confessionId: string, authorId: string) {
    if (this.state.type === 'DIRTY_CONFESSION') {
      const data = this.state.data as DirtyConfessionState;
      const confession = data.anonymousConfessions.find(c => c.id === confessionId);
      
      if (confession && confession.authorId === authorId) {
        const player = this.room.players.find(p => p.id === playerId);
        if (player) player.score += 10;
      }
    }
  }

  private handleUpdateSlider(playerId: string, sliderId: string, value: number) {
    if (this.state.type === 'REMOTE_HEATWAVE') {
      const data = this.state.data as RemoteHeatwaveState;
      data.calibrationSliders[`${playerId}-${sliderId}`] = value;
    }
  }

  handleEmojiReact(playerId: string, emoji: string) {
    if (this.state.type === 'KINKY_CHARADES') {
      const data = this.state.data as KinkyCharadesState;
      data.emojiHeat = Math.min(100, data.emojiHeat + 5);
    }
  }

  handleConsent(playerId: string, consented: boolean) {
    if (this.state.type === 'REMOTE_HEATWAVE') {
      const data = this.state.data as RemoteHeatwaveState;
      data.consents[playerId] = consented;
      
      const allConsented = Object.values(data.consents).every(c => c === true);
      const allResponded = Object.keys(data.consents).length >= 2;
      
      if (allResponded) {
        if (allConsented) {
          this.phase = 'ROUND';
        } else {
          this.nextRound();
        }
      }
    }
  }

  private calculateSyncScore(answers: Record<string, string>): number {
    const answerList = Object.values(answers);
    if (answerList.length < 2) return 0;
    
    const words1 = new Set(answerList[0].toLowerCase().split(/\s+/));
    const words2 = new Set(answerList[1].toLowerCase().split(/\s+/));
    
    let matches = 0;
    words1.forEach(word => {
      if (words2.has(word) && word.length > 3) matches++;
    });
    
    return Math.min(100, matches * 15 + Math.floor(Math.random() * 20) + 30);
  }

  private calculateDrinks() {
    if (this.state.type === 'BLUSH_OR_DRINK') {
      const data = this.state.data as BlushOrDrinkState;
      
      const avgScores: { playerId: string; avg: number }[] = [];
      
      for (const answerId of data.revealedAnswers) {
        const votes = Object.values(data.blushVotes)
          .map(v => v[answerId])
          .filter(v => v !== undefined);
        
        const avg = votes.length > 0 
          ? votes.reduce((a, b) => a + b, 0) / votes.length 
          : 50;
        
        avgScores.push({ playerId: answerId, avg });
      }
      
      avgScores.sort((a, b) => a.avg - b.avg);
      const bottomHalf = avgScores.slice(0, Math.ceil(avgScores.length / 2));
      
      for (const { playerId } of bottomHalf) {
        data.drinkCounts[playerId] = (data.drinkCounts[playerId] || 0) + 1;
      }
    }
  }

  nextRound() {
    this.round++;
    this.phase = 'ROUND';
    this.drawNewCard();
    this.initializeRound();
  }

  getGameState(): RoomState['activeGame'] {
    return {
      id: this.gameType,
      phase: this.phase,
      state: this.state,
      round: this.round,
    };
  }
}
