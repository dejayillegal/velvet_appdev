import type { CardTemplate, MechanicFlags, GameType, GameMode } from '../../schema';

export type IntensityZone = 'SAFE' | 'FLIRTY' | 'SPICY' | 'WILD';
export type CardType = 'QUESTION' | 'DARE' | 'CHALLENGE' | 'VOTE' | 'BOARD';

export interface CardFilter {
  gameType?: GameType;
  mode?: GameMode;
  intensityMax?: number;
  zones?: IntensityZone[];
  excludeTags?: string[];
  requireTags?: string[];
  cardTypes?: CardType[];
}

export interface Deck {
  id: string;
  name: string;
  gameType: GameType;
  cards: CardTemplate[];
  isUnlockable: boolean;
  unlockCondition?: string;
}

export interface CardEngineConfig {
  respectBoundaries: boolean;
  maxIntensity: number;
  avoidRepetition: boolean;
  recentCardLimit: number;
}

export function createCard(
  id: string,
  prompt: string,
  options: {
    type?: CardType;
    tier?: number;
    zone?: IntensityZone;
    tags?: string[];
    mechanics?: Partial<MechanicFlags>;
    alternatives?: string[];
  } = {}
): CardTemplate {
  return {
    id,
    prompt,
    type: options.type || 'QUESTION',
    tier: options.tier || 1,
    zone: options.zone || 'SAFE',
    tags: options.tags || [],
    mechanics: options.mechanics || {},
    alternatives: options.alternatives || [],
  };
}

export function filterCards(cards: CardTemplate[], filter: CardFilter): CardTemplate[] {
  return cards.filter(card => {
    if (filter.intensityMax && card.tier > filter.intensityMax) {
      return false;
    }
    
    if (filter.zones && filter.zones.length > 0 && card.zone) {
      if (!filter.zones.includes(card.zone as IntensityZone)) {
        return false;
      }
    }
    
    if (filter.excludeTags && filter.excludeTags.length > 0) {
      if (filter.excludeTags.some(tag => card.tags.includes(tag))) {
        return false;
      }
    }
    
    if (filter.requireTags && filter.requireTags.length > 0) {
      if (!filter.requireTags.every(tag => card.tags.includes(tag))) {
        return false;
      }
    }
    
    if (filter.cardTypes && filter.cardTypes.length > 0) {
      if (!filter.cardTypes.includes(card.type)) {
        return false;
      }
    }
    
    return true;
  });
}

export function shuffleCards(cards: CardTemplate[]): CardTemplate[] {
  const shuffled = [...cards];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
