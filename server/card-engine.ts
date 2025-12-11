import type { CardTemplate, MechanicFlags } from '@shared/schema';
import { nanoid } from 'nanoid';

const CARD_DECKS: CardTemplate[] = [
  // Deep Sync - Tier 1 (Light)
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "What's something small I do that makes you smile?", alternatives: ["What habit of mine do you find endearing?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "What's your favorite memory of us from the past month?", alternatives: ["What recent moment together felt special?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true, mirroring: true }, prompt: "What makes you feel most connected to me?", alternatives: ["When do you feel closest to me?"], tier: 1, zone: 'SAFE' },
  
  // Deep Sync - Tier 2 (Warm)
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "What's something you've been wanting to tell me but haven't found the right moment?", alternatives: ["What have you been holding back from sharing?"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true, mirroring: true }, prompt: "What's a fantasy you've had about our future together?", alternatives: ["What do you dream about for us?"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "When do you find me most attractive?", alternatives: ["What moments make you feel drawn to me?"], tier: 2, zone: 'FLIRTY' },
  
  // Deep Sync - Tier 3 (Deep)
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true, tieredVulnerability: true }, prompt: "What's something you wish I understood better about your desires?", alternatives: ["What do you want me to know about what you need?"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true, mirroring: true }, prompt: "Describe a moment when you felt completely seen by me.", alternatives: ["When have you felt truly understood?"], tier: 3, zone: 'SPICY' },
  
  // Deep Sync - Tier 4 (Intimate)
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true, tieredVulnerability: true }, prompt: "What's your deepest intimate desire that you've never shared?", alternatives: ["What secret wish do you have for our intimate life?"], tier: 4, zone: 'WILD' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true, mirroring: true }, prompt: "What would make you feel completely surrendered to pleasure?", alternatives: ["What would help you fully let go?"], tier: 4, zone: 'WILD' },
  
  // Remote Heatwave - Verbal
  { id: nanoid(), tags: ['heatwave-verbal'], type: 'CHALLENGE', mechanics: { consentGate: true, storyRelay: true }, prompt: "Whisper something you've been wanting to say all day...", alternatives: ["Share a thought that's been on your mind..."], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['heatwave-verbal'], type: 'CHALLENGE', mechanics: { consentGate: true }, prompt: "Describe in detail what you're wearing and how you feel in it.", alternatives: ["Paint a picture of your current state..."], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['heatwave-verbal'], type: 'CHALLENGE', mechanics: { consentGate: true, storyRelay: true }, prompt: "Continue this story: 'You walk in and find me...'", alternatives: ["Build on: 'The door closes behind us...'"], tier: 3, zone: 'SPICY' },
  
  // Remote Heatwave - Fantasy
  { id: nanoid(), tags: ['heatwave-fantasy'], type: 'CHALLENGE', mechanics: { consentGate: true, calibrationSliders: true }, prompt: "Describe a fantasy location where we could be together right now.", alternatives: ["Paint a scene where we're alone..."], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['heatwave-fantasy'], type: 'CHALLENGE', mechanics: { consentGate: true, storyRelay: true }, prompt: "Create a scenario: What would happen if we had one hour alone, anywhere?", alternatives: ["Imagine: We have complete privacy for an evening..."], tier: 3, zone: 'SPICY' },
  
  // Remote Heatwave - Tease
  { id: nanoid(), tags: ['heatwave-tease'], type: 'DARE', mechanics: { consentGate: true }, prompt: "Send a suggestive but not explicit selfie. Caption it creatively.", alternatives: ["Take a photo that hints without revealing..."], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['heatwave-tease'], type: 'DARE', mechanics: { consentGate: true }, prompt: "Voice message: Whisper three things you want to do when we're together.", alternatives: ["Record yourself sharing desires..."], tier: 3, zone: 'SPICY' },
  
  // Dirty Confession Roulette
  { id: nanoid(), tags: ['confession'], type: 'QUESTION', mechanics: { answerDareDrink: true, riskLadder: true }, prompt: "What's the most embarrassing thing that's ever happened to you on a date?", alternatives: ["Share a dating disaster story"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['confession'], type: 'QUESTION', mechanics: { answerDareDrink: true, groupVote: true }, prompt: "Who in this room would you trust with your deepest secret?", alternatives: ["Who here feels like a confidant?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['confession'], type: 'QUESTION', mechanics: { answerDareDrink: true, anonymousPool: true }, prompt: "What's something you've done that you've never told anyone?", alternatives: ["Share a secret you've kept hidden"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['confession'], type: 'DARE', mechanics: { answerDareDrink: true }, prompt: "Demonstrate your best pickup line on someone in the room.", alternatives: ["Show off your flirting skills"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['confession'], type: 'QUESTION', mechanics: { answerDareDrink: true, riskLadder: true }, prompt: "What's your most unconventional turn-on?", alternatives: ["What unexpectedly attracts you?"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['confession'], type: 'DARE', mechanics: { answerDareDrink: true, groupVote: true }, prompt: "Let the group choose: Reveal your phone wallpaper or last text sent.", alternatives: ["Phone reveal time!"], tier: 2, zone: 'FLIRTY' },
  
  // Kinky Charades
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "A person taking a sensual bubble bath", alternatives: ["Someone enjoying a luxurious soak"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "Getting a massage that hits all the right spots", alternatives: ["The perfect back rub moment"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "A romantic slow dance getting progressively closer", alternatives: ["Dancing that leads to more"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "Someone who can't keep their hands to themselves", alternatives: ["The handsy one"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "Whispering something scandalous in someone's ear", alternatives: ["The secret whisperer"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "A very enthusiastic first time", alternatives: ["Pure excitement energy"], tier: 3, zone: 'SPICY' },
  
  // Naughty Ladder - Safe Zone
  { id: nanoid(), tags: ['ladder-safe'], type: 'QUESTION', mechanics: { boardEffect: true }, prompt: "What's your go-to flirting move?", alternatives: ["How do you show interest?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['ladder-safe'], type: 'DARE', mechanics: { boardEffect: true }, prompt: "Give someone a genuine compliment about their appearance.", alternatives: ["Share something nice you've noticed"], tier: 1, zone: 'SAFE' },
  
  // Naughty Ladder - Flirty Zone
  { id: nanoid(), tags: ['ladder-flirty'], type: 'QUESTION', mechanics: { boardEffect: true }, prompt: "What's the most romantic gesture you've experienced?", alternatives: ["Tell us about a swoon-worthy moment"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['ladder-flirty'], type: 'DARE', mechanics: { boardEffect: true, comboChain: true }, prompt: "Whisper something flirty to the person on your left.", alternatives: ["Share a secret compliment"], tier: 2, zone: 'FLIRTY' },
  
  // Naughty Ladder - Spicy Zone
  { id: nanoid(), tags: ['ladder-spicy'], type: 'QUESTION', mechanics: { boardEffect: true }, prompt: "What's the boldest thing you've ever done to get someone's attention?", alternatives: ["Share your most daring pursuit"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['ladder-spicy'], type: 'DARE', mechanics: { boardEffect: true }, prompt: "Demonstrate your signature move (keep it PG-13).", alternatives: ["Show us your charm in action"], tier: 3, zone: 'SPICY' },
  
  // Naughty Ladder - Wild Zone
  { id: nanoid(), tags: ['ladder-wild'], type: 'QUESTION', mechanics: { boardEffect: true }, prompt: "What fantasy have you never acted on but always wanted to?", alternatives: ["Share a secret desire"], tier: 4, zone: 'WILD' },
  { id: nanoid(), tags: ['ladder-wild'], type: 'DARE', mechanics: { boardEffect: true, comboChain: true }, prompt: "Create a 30-second improvised seductive scene with props around you.", alternatives: ["Put on a mini performance"], tier: 4, zone: 'WILD' },
  
  // Blush or Drink
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "What's the most embarrassing thing on your phone right now?", alternatives: ["What would make you hide your phone?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "Who in this room have you thought about in a non-PG way?", alternatives: ["Who here has crossed your mind?"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "Describe your most awkward intimate moment.", alternatives: ["Share a cringe-worthy story"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "What's something you've Googled that you'd never admit to?", alternatives: ["Your most secret search"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "Rank everyone here by who you think is the most adventurous.", alternatives: ["Order by boldness"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "What's your guilty pleasure that most people would find weird?", alternatives: ["Share your strange enjoyment"], tier: 1, zone: 'SAFE' },
];

export class CardEngine {
  private usedCards: Set<string> = new Set();
  
  drawCard(gameTag: string, intensity: number, boundaries: string[]): CardTemplate {
    const availableCards = CARD_DECKS.filter(card => {
      if (this.usedCards.has(card.id)) return false;
      if (!card.tags.includes(gameTag)) return false;
      if (card.tier > intensity) return false;
      
      const hasBoundaryConflict = boundaries.some(boundary => 
        card.prompt.toLowerCase().includes(boundary.toLowerCase()) ||
        card.tags.some(tag => tag.includes(boundary.toLowerCase()))
      );
      if (hasBoundaryConflict) return false;
      
      return true;
    });

    if (availableCards.length === 0) {
      this.usedCards.clear();
      return this.drawCard(gameTag, intensity, boundaries);
    }

    const selectedCard = availableCards[Math.floor(Math.random() * availableCards.length)];
    this.usedCards.add(selectedCard.id);
    
    return selectedCard;
  }

  getAlternative(card: CardTemplate): string {
    if (card.alternatives.length === 0) return card.prompt;
    return card.alternatives[Math.floor(Math.random() * card.alternatives.length)];
  }

  resetDeck() {
    this.usedCards.clear();
  }
}
