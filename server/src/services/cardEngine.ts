import { Card } from '@shared/types/game';

const CARD_DECKS: Record<string, Card[]> = {
  deepSync: [
    {
      id: 'ds_1',
      type: 'QUESTION',
      tags: ['couples', 'emotional', 'vulnerable'],
      intensity: 1,
      prompt: 'What was your first impression of me?',
      alternatives: ['Describe how you felt when we first met'],
      mechanics: { dualReveal: true, mirroring: true }
    },
    {
      id: 'ds_2',
      type: 'QUESTION',
      tags: ['couples', 'emotional', 'intimate'],
      intensity: 2,
      prompt: 'What do you love most about my personality?',
      alternatives: ['What attracted you to me beyond physical appearance?'],
      mechanics: { dualReveal: true, mirroring: true }
    },
    {
      id: 'ds_3',
      type: 'QUESTION',
      tags: ['couples', 'vulnerable', 'deep'],
      intensity: 3,
      prompt: 'What is your biggest fear about our relationship?',
      alternatives: ['What worries you most about our future together?'],
      mechanics: { dualReveal: true, mirroring: true }
    },
    {
      id: 'ds_4',
      type: 'QUESTION',
      tags: ['couples', 'intimate', 'spicy'],
      intensity: 4,
      prompt: 'Describe a fantasy you\'d like to try with me',
      alternatives: ['What\'s something new you\'d like to explore intimately?'],
      mechanics: { dualReveal: true, mirroring: true, consentGate: true }
    },
    {
      id: 'ds_5',
      type: 'QUESTION',
      tags: ['couples', 'ultimate', 'vulnerable'],
      intensity: 5,
      prompt: 'What\'s the deepest secret you\'ve never shared with anyone until now?',
      alternatives: ['Reveal something about yourself that scares you'],
      mechanics: { dualReveal: true, mirroring: true, repairToken: true }
    }
  ],
  
  dirtyConfession: [
    {
      id: 'dc_1',
      type: 'QUESTION',
      tags: ['friends', 'social', 'light'],
      intensity: 1,
      prompt: 'What\'s the most embarrassing thing that happened to you in public?',
      alternatives: ['Tell us your most cringey moment'],
      mechanics: { trilemma: true, groupVote: true }
    },
    {
      id: 'dc_2',
      type: 'QUESTION',
      tags: ['friends', 'social', 'spicy'],
      intensity: 2,
      prompt: 'Have you ever had a crush on someone in this group?',
      alternatives: ['Who\'s the most attractive person you know?'],
      mechanics: { trilemma: true, groupVote: true }
    },
    {
      id: 'dc_3',
      type: 'QUESTION',
      tags: ['friends', 'wild', 'shocking'],
      intensity: 3,
      prompt: 'What\'s the wildest thing you\'ve done?',
      alternatives: ['Describe your craziest night out'],
      mechanics: { trilemma: true, groupVote: true, riskLadder: true }
    },
    {
      id: 'dc_4',
      type: 'DARE',
      tags: ['friends', 'wild', 'spicy'],
      intensity: 4,
      prompt: 'Send a flirty text to your crush in your phone right now',
      alternatives: ['Call someone and tell them you miss them'],
      mechanics: { trilemma: true, groupVote: true }
    },
    {
      id: 'dc_5',
      type: 'QUESTION',
      tags: ['friends', 'ultimate', 'dirty'],
      intensity: 5,
      prompt: 'Describe the kinkiest thing you\'ve ever done or fantasized about',
      alternatives: ['What\'s your guilty pleasure?'],
      mechanics: { trilemma: true, groupVote: true, anonymousPool: true }
    }
  ],

  naughtyLadder: [
    {
      id: 'nl_1',
      type: 'QUESTION',
      tags: ['board', 'safe'],
      intensity: 1,
      prompt: 'What\'s your favorite thing to do together?',
      alternatives: ['Name one thing you love about this person'],
      mechanics: { boardEffect: true }
    },
    {
      id: 'nl_2',
      type: 'QUESTION',
      tags: ['board', 'flirty'],
      intensity: 2,
      prompt: 'Give them a compliment you\'ve never said before',
      alternatives: ['Describe what you find most attractive about them'],
      mechanics: { boardEffect: true }
    },
    {
      id: 'nl_3',
      type: 'DARE',
      tags: ['board', 'spicy'],
      intensity: 3,
      prompt: 'Massage their shoulders for 30 seconds',
      alternatives: ['Hold their hand and look in their eyes for 10 seconds'],
      mechanics: { boardEffect: true }
    },
    {
      id: 'nl_4',
      type: 'DARE',
      tags: ['board', 'wild'],
      intensity: 4,
      prompt: 'Kiss them passionately for 15 seconds',
      alternatives: ['Whisper something sexy in their ear'],
      mechanics: { boardEffect: true }
    },
    {
      id: 'nl_5',
      type: 'QUESTION',
      tags: ['board', 'ultimate'],
      intensity: 5,
      prompt: 'What\'s your most intense fantasy involving this person?',
      alternatives: ['Tell them exactly what you want to do with them right now'],
      mechanics: { boardEffect: true, consentGate: true }
    }
  ]
};

export class CardEngine {
  getCard(gameType: string, intensity: number, boundaries: string[] = []): Card {
    const deck = CARD_DECKS[gameType] || CARD_DECKS.deepSync;
    
    let filtered = deck.filter(card => {
      if (card.intensity > intensity) return false;
      if (boundaries.some(b => card.tags.includes(`blocked_${b}`))) return false;
      return true;
    });

    if (filtered.length === 0) {
      filtered = deck.filter(card => !boundaries.some(b => card.tags.includes(`blocked_${b}`)));
    }

    if (filtered.length === 0) {
      filtered = [deck[0]];
    }

    return filtered[Math.floor(Math.random() * filtered.length)];
  }

  getAllCards(gameType: string): Card[] {
    return CARD_DECKS[gameType] || [];
  }
}

export const cardEngine = new CardEngine();
