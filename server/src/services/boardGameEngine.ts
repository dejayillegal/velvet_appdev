import crypto from 'crypto';

export interface BoardSquare {
  id: number;
  position: number;
  type: 'normal' | 'ladder' | 'snake' | 'special';
  intensity: 1 | 2 | 3 | 4 | 5;
  title: string;
  description: string;
  action?: string;
  jumpTo?: number;
  jumpType?: 'up' | 'down';
}

export interface DiceRoll {
  value: number;
  timestamp: number;
  seed: string;
}

export class BoardGameEngine {
  private diceRolls: DiceRoll[] = [];
  private lastRollTime: number = 0;
  private readonly MIN_ROLL_INTERVAL = 500;

  rollDice(): number {
    const now = Date.now();
    
    if (now - this.lastRollTime < this.MIN_ROLL_INTERVAL) {
      console.warn('Dice roll too soon, blocked');
      return -1;
    }

    this.lastRollTime = now;

    const seed = crypto.randomBytes(16).toString('hex');
    const random = parseInt(seed.substring(0, 8), 16);
    const value = (random % 6) + 1;

    this.diceRolls.push({ value, timestamp: now, seed });

    if (this.diceRolls.length > 100) {
      this.diceRolls.shift();
    }

    console.log(`Dice rolled: ${value}`);
    return value;
  }

  getRecentRolls(count: number = 10): DiceRoll[] {
    return this.diceRolls.slice(-count);
  }

  movePlayer(currentPos: number, diceValue: number, board: BoardSquare[]): {
    newPos: number;
    square: BoardSquare;
    jumped: boolean;
  } {
    let newPos = Math.min(currentPos + diceValue, 20);

    const square = board.find(s => s.position === newPos);
    let jumped = false;

    if (square && square.jumpTo) {
      console.log(`Jump triggered: ${newPos} -> ${square.jumpTo} (${square.jumpType})`);
      newPos = square.jumpTo;
      jumped = true;
    }

    return { newPos, square: board.find(s => s.position === newPos) || square!, jumped };
  }

  generateNaughtyLadderBoard(): BoardSquare[] {
    const board: BoardSquare[] = [
      {
        id: 1,
        position: 1,
        type: 'normal',
        intensity: 1,
        title: 'Welcome to the Party',
        description: 'Hold hands for 10 seconds',
        action: 'HOLD_HANDS'
      },
      {
        id: 2,
        position: 2,
        type: 'normal',
        intensity: 1,
        title: 'Eye Contact',
        description: 'Look into their eyes & compliment them',
        action: 'COMPLIMENT'
      },
      {
        id: 3,
        position: 3,
        type: 'ladder',
        intensity: 1,
        title: 'Ladder of Love',
        description: 'Your genuine compliment earned you a jump!',
        jumpTo: 8,
        jumpType: 'up'
      },
      {
        id: 4,
        position: 4,
        type: 'normal',
        intensity: 1,
        title: 'Truth Time',
        description: 'Share your first crush story',
        action: 'TRUTH_SHARE'
      },
      {
        id: 5,
        position: 5,
        type: 'normal',
        intensity: 2,
        title: 'Shoulder Massage',
        description: 'Give a 30-second shoulder massage',
        action: 'MASSAGE'
      },
      {
        id: 6,
        position: 6,
        type: 'normal',
        intensity: 2,
        title: 'Whisper',
        description: 'Whisper something sweet in their ear',
        action: 'WHISPER'
      },
      {
        id: 7,
        position: 7,
        type: 'snake',
        intensity: 2,
        title: 'Cold Feet',
        description: 'You got nervous... slide back!',
        jumpTo: 2,
        jumpType: 'down'
      },
      {
        id: 8,
        position: 8,
        type: 'normal',
        intensity: 2,
        title: 'Neck Kiss',
        description: 'Kiss their neck gently for 5 seconds',
        action: 'KISS_NECK'
      },
      {
        id: 9,
        position: 9,
        type: 'normal',
        intensity: 2,
        title: 'Confession',
        description: "Share something you've never told them",
        action: 'CONFESSION'
      },
      {
        id: 10,
        position: 10,
        type: 'ladder',
        intensity: 2,
        title: 'Ladder of Trust',
        description: 'Your honesty opens new doors...',
        jumpTo: 15,
        jumpType: 'up'
      },
      {
        id: 11,
        position: 11,
        type: 'normal',
        intensity: 3,
        title: 'Lap Sit',
        description: 'Sit on their lap & maintain eye contact',
        action: 'LAP_SIT'
      },
      {
        id: 12,
        position: 12,
        type: 'normal',
        intensity: 3,
        title: 'Body Trace',
        description: 'Trace your finger down their arm slowly',
        action: 'BODY_TRACE'
      },
      {
        id: 13,
        position: 13,
        type: 'snake',
        intensity: 3,
        title: 'Interruption',
        description: 'Phone rings... slide back to reality',
        jumpTo: 6,
        jumpType: 'down'
      },
      {
        id: 14,
        position: 14,
        type: 'normal',
        intensity: 3,
        title: 'Make Out',
        description: 'Kiss passionately for 20 seconds',
        action: 'KISS_PASSIONATE'
      },
      {
        id: 15,
        position: 15,
        type: 'normal',
        intensity: 3,
        title: 'Sensual Question',
        description: 'Ask about their favorite spot to be touched',
        action: 'SENSUAL_QUESTION'
      },
      {
        id: 16,
        position: 16,
        type: 'normal',
        intensity: 4,
        title: 'Dare',
        description: 'Remove one piece of clothing or dare them',
        action: 'DARE_SPICY'
      },
      {
        id: 17,
        position: 17,
        type: 'ladder',
        intensity: 4,
        title: 'Ladder to Ecstasy',
        description: 'Your boldness has earned a fast-track...',
        jumpTo: 19,
        jumpType: 'up'
      },
      {
        id: 18,
        position: 18,
        type: 'normal',
        intensity: 4,
        title: 'Fantasy Share',
        description: 'Whisper your hottest fantasy to them',
        action: 'FANTASY_SHARE'
      },
      {
        id: 19,
        position: 19,
        type: 'normal',
        intensity: 5,
        title: 'Ultimate Dare',
        description: 'You decide... anything goes!',
        action: 'DARE_ULTIMATE'
      },
      {
        id: 20,
        position: 20,
        type: 'special',
        intensity: 5,
        title: 'Victory!',
        description: 'You made it to the top... Celebrate!',
        action: 'CELEBRATE'
      }
    ];

    return board;
  }

  generateBoard(gameType: string): BoardSquare[] {
    if (gameType === 'naughtyLadder' || gameType === 'NAUGHTY_LADDER') {
      return this.generateNaughtyLadderBoard();
    }
    return [];
  }
}

export const boardGameEngine = new BoardGameEngine();
