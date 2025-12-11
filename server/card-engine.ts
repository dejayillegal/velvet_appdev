import type { CardTemplate, MechanicFlags } from '@shared/schema';
import { nanoid } from 'nanoid';

const CARD_DECKS: CardTemplate[] = [
  // ========== DEEP SYNC ==========
  // Tier 1 - Safe
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "What's something small I do that makes you smile?", alternatives: ["What habit of mine do you find endearing?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "What's your favorite memory of us from the past month?", alternatives: ["What recent moment together felt special?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true, mirroring: true }, prompt: "What makes you feel most connected to me?", alternatives: ["When do you feel closest to me?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "What song reminds you of our relationship?", alternatives: ["What melody captures our connection?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "What's one thing you love about how we communicate?", alternatives: ["What makes our conversations special?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "What was your first impression of me?", alternatives: ["What did you think when we first met?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "What's a small daily ritual we could start together?", alternatives: ["What's one thing we could do every day?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "What makes you feel safe with me?", alternatives: ["When do you feel most secure in our relationship?"], tier: 1, zone: 'SAFE' },
  
  // Tier 2 - Flirty
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "What's something you've been wanting to tell me but haven't found the right moment?", alternatives: ["What have you been holding back from sharing?"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true, mirroring: true }, prompt: "What's a fantasy you've had about our future together?", alternatives: ["What do you dream about for us?"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "When do you find me most attractive?", alternatives: ["What moments make you feel drawn to me?"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "What's the most romantic thing I've ever done for you?", alternatives: ["What gesture from me made your heart flutter?"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "What's one thing you wish we did more often?", alternatives: ["What activity would you like us to increase?"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "What physical feature of mine catches your eye most?", alternatives: ["What do you notice first about me physically?"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true, mirroring: true }, prompt: "Describe the perfect date night with me.", alternatives: ["What would our ideal evening together look like?"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "What's a compliment you've wanted to give me but felt shy about?", alternatives: ["What nice thing have you held back from saying?"], tier: 2, zone: 'FLIRTY' },
  
  // Tier 3 - Spicy
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true, tieredVulnerability: true }, prompt: "What's something you wish I understood better about your desires?", alternatives: ["What do you want me to know about what you need?"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true, mirroring: true }, prompt: "Describe a moment when you felt completely seen by me.", alternatives: ["When have you felt truly understood?"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "What's something exciting you want to try together?", alternatives: ["What adventure calls to you?"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "What's the most vulnerable thing you've shared with me?", alternatives: ["What was hardest to open up about?"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true, mirroring: true }, prompt: "What does intimacy mean to you?", alternatives: ["How do you define true closeness?"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "What's a boundary you've been hesitant to discuss?", alternatives: ["What limit have you been avoiding bringing up?"], tier: 3, zone: 'SPICY' },
  
  // Tier 4 - Wild
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true, tieredVulnerability: true }, prompt: "What's your deepest intimate desire that you've never shared?", alternatives: ["What secret wish do you have for our intimate life?"], tier: 4, zone: 'WILD' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true, mirroring: true }, prompt: "What would make you feel completely surrendered to pleasure?", alternatives: ["What would help you fully let go?"], tier: 4, zone: 'WILD' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true }, prompt: "What's a fantasy you've never told anyone about?", alternatives: ["What scenario plays in your mind when you're alone?"], tier: 4, zone: 'WILD' },
  { id: nanoid(), tags: ['deep-sync'], type: 'QUESTION', mechanics: { dualReveal: true, tieredVulnerability: true }, prompt: "What's the most daring thing you'd want us to experience?", alternatives: ["What bold adventure calls to you?"], tier: 4, zone: 'WILD' },
  
  // ========== REMOTE HEATWAVE ==========
  // Verbal
  { id: nanoid(), tags: ['heatwave-verbal'], type: 'CHALLENGE', mechanics: { consentGate: true, storyRelay: true }, prompt: "Whisper something you've been wanting to say all day...", alternatives: ["Share a thought that's been on your mind..."], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['heatwave-verbal'], type: 'CHALLENGE', mechanics: { consentGate: true }, prompt: "Describe in detail what you're wearing and how you feel in it.", alternatives: ["Paint a picture of your current state..."], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['heatwave-verbal'], type: 'CHALLENGE', mechanics: { consentGate: true, storyRelay: true }, prompt: "Continue this story: 'You walk in and find me...'", alternatives: ["Build on: 'The door closes behind us...'"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['heatwave-verbal'], type: 'CHALLENGE', mechanics: { consentGate: true }, prompt: "Describe exactly how you'd greet me if I appeared right now.", alternatives: ["What would you do the moment you saw me?"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['heatwave-verbal'], type: 'CHALLENGE', mechanics: { consentGate: true, storyRelay: true }, prompt: "Tell me three things you love about my voice.", alternatives: ["What does my voice make you feel?"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['heatwave-verbal'], type: 'CHALLENGE', mechanics: { consentGate: true }, prompt: "Describe the atmosphere you'd create for our perfect evening.", alternatives: ["Set the scene for our ideal night..."], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['heatwave-verbal'], type: 'CHALLENGE', mechanics: { consentGate: true, storyRelay: true }, prompt: "Finish this sentence with as much detail as you want: 'If you were here right now, I would...'", alternatives: ["Complete: 'When we're together again...'"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['heatwave-verbal'], type: 'CHALLENGE', mechanics: { consentGate: true }, prompt: "Whisper the three words that make you feel most desired.", alternatives: ["What phrase melts your heart?"], tier: 3, zone: 'SPICY' },
  
  // Fantasy
  { id: nanoid(), tags: ['heatwave-fantasy'], type: 'CHALLENGE', mechanics: { consentGate: true, calibrationSliders: true }, prompt: "Describe a fantasy location where we could be together right now.", alternatives: ["Paint a scene where we're alone..."], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['heatwave-fantasy'], type: 'CHALLENGE', mechanics: { consentGate: true, storyRelay: true }, prompt: "Create a scenario: What would happen if we had one hour alone, anywhere?", alternatives: ["Imagine: We have complete privacy for an evening..."], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['heatwave-fantasy'], type: 'CHALLENGE', mechanics: { consentGate: true }, prompt: "Describe the perfect getaway for just the two of us.", alternatives: ["Where would you take me?"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['heatwave-fantasy'], type: 'CHALLENGE', mechanics: { consentGate: true, calibrationSliders: true }, prompt: "If we could role-play any scenario, what would you choose?", alternatives: ["What characters would we become?"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['heatwave-fantasy'], type: 'CHALLENGE', mechanics: { consentGate: true }, prompt: "Describe the morning after a perfect night together.", alternatives: ["What would our ideal morning look like?"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['heatwave-fantasy'], type: 'CHALLENGE', mechanics: { consentGate: true, storyRelay: true }, prompt: "We're stranded somewhere beautiful with no phone signal. Describe the first 24 hours.", alternatives: ["Just us, no distractions - what happens?"], tier: 3, zone: 'SPICY' },
  
  // Tease
  { id: nanoid(), tags: ['heatwave-tease'], type: 'DARE', mechanics: { consentGate: true }, prompt: "Send a suggestive but not explicit selfie. Caption it creatively.", alternatives: ["Take a photo that hints without revealing..."], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['heatwave-tease'], type: 'DARE', mechanics: { consentGate: true }, prompt: "Voice message: Whisper three things you want to do when we're together.", alternatives: ["Record yourself sharing desires..."], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['heatwave-tease'], type: 'DARE', mechanics: { consentGate: true }, prompt: "Send a photo of something that reminds you of me.", alternatives: ["Share something that makes you think of us..."], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['heatwave-tease'], type: 'DARE', mechanics: { consentGate: true }, prompt: "Describe what you're doing right now in your most seductive voice.", alternatives: ["Narrate your evening..."], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['heatwave-tease'], type: 'DARE', mechanics: { consentGate: true }, prompt: "Send me a song that captures how you're feeling about us right now.", alternatives: ["Share the soundtrack of your mood..."], tier: 2, zone: 'FLIRTY' },
  
  // ========== DIRTY CONFESSION ROULETTE ==========
  { id: nanoid(), tags: ['confession'], type: 'QUESTION', mechanics: { answerDareDrink: true, riskLadder: true }, prompt: "What's the most embarrassing thing that's ever happened to you on a date?", alternatives: ["Share a dating disaster story"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['confession'], type: 'QUESTION', mechanics: { answerDareDrink: true, groupVote: true }, prompt: "Who in this room would you trust with your deepest secret?", alternatives: ["Who here feels like a confidant?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['confession'], type: 'QUESTION', mechanics: { answerDareDrink: true, anonymousPool: true }, prompt: "What's something you've done that you've never told anyone?", alternatives: ["Share a secret you've kept hidden"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['confession'], type: 'DARE', mechanics: { answerDareDrink: true }, prompt: "Demonstrate your best pickup line on someone in the room.", alternatives: ["Show off your flirting skills"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['confession'], type: 'QUESTION', mechanics: { answerDareDrink: true, riskLadder: true }, prompt: "What's your most unconventional turn-on?", alternatives: ["What unexpectedly attracts you?"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['confession'], type: 'DARE', mechanics: { answerDareDrink: true, groupVote: true }, prompt: "Let the group choose: Reveal your phone wallpaper or last text sent.", alternatives: ["Phone reveal time!"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['confession'], type: 'QUESTION', mechanics: { answerDareDrink: true }, prompt: "What's the biggest lie you've told to get out of a situation?", alternatives: ["Share your most creative excuse"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['confession'], type: 'QUESTION', mechanics: { answerDareDrink: true }, prompt: "What's your guilty pleasure TV show or movie?", alternatives: ["What do you secretly binge-watch?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['confession'], type: 'DARE', mechanics: { answerDareDrink: true }, prompt: "Do your best impression of someone in this room.", alternatives: ["Channel someone's energy here"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['confession'], type: 'QUESTION', mechanics: { answerDareDrink: true, groupVote: true }, prompt: "What's the most childish thing you still do?", alternatives: ["What 'immature' habit do you keep?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['confession'], type: 'QUESTION', mechanics: { answerDareDrink: true }, prompt: "What's a deal-breaker for you in a relationship?", alternatives: ["What would make you walk away?"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['confession'], type: 'DARE', mechanics: { answerDareDrink: true }, prompt: "Text the fifth person in your contacts 'I miss you' and show us their response.", alternatives: ["Send an unexpected message"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['confession'], type: 'QUESTION', mechanics: { answerDareDrink: true, anonymousPool: true }, prompt: "What's the pettiest thing you've ever done?", alternatives: ["Share your most petty moment"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['confession'], type: 'QUESTION', mechanics: { answerDareDrink: true }, prompt: "If you could read one person's mind here for a day, who would it be?", alternatives: ["Whose thoughts are you curious about?"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['confession'], type: 'DARE', mechanics: { answerDareDrink: true }, prompt: "Let someone here post anything they want to your social media.", alternatives: ["Hand over your phone for a post"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['confession'], type: 'QUESTION', mechanics: { answerDareDrink: true, riskLadder: true }, prompt: "What's the wildest thing on your bucket list?", alternatives: ["What's your craziest dream experience?"], tier: 3, zone: 'SPICY' },
  
  // ========== KINKY CHARADES ==========
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "A person taking a sensual bubble bath", alternatives: ["Someone enjoying a luxurious soak"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "Getting a massage that hits all the right spots", alternatives: ["The perfect back rub moment"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "A romantic slow dance getting progressively closer", alternatives: ["Dancing that leads to more"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "Someone who can't keep their hands to themselves", alternatives: ["The handsy one"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "Whispering something scandalous in someone's ear", alternatives: ["The secret whisperer"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "A very enthusiastic first time", alternatives: ["Pure excitement energy"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "Waking up next to someone special", alternatives: ["The morning-after glow"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "Someone checking out their crush across the room", alternatives: ["Secret admirer vibes"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "A person trying to be seductive but being hilariously awkward", alternatives: ["Failed smooth moves"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "Applying lotion in an overly sensual way", alternatives: ["Making moisturizing dramatic"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "Someone getting caught staring", alternatives: ["Eyes that lingered too long"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "A nervous first kiss", alternatives: ["Butterflies before lip contact"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "Doing the walk of pride the morning after", alternatives: ["Strutting home confidently"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "Someone undressing with exaggerated confidence", alternatives: ["Over-the-top sensuality"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['charades'], type: 'CHALLENGE', mechanics: { hiddenRoles: true, emojiHeat: true }, prompt: "Eating strawberries in a suggestive way", alternatives: ["Making fruit consumption dramatic"], tier: 2, zone: 'FLIRTY' },
  
  // ========== NAUGHTY LADDER ==========
  // Safe Zone
  { id: nanoid(), tags: ['ladder-safe'], type: 'QUESTION', mechanics: { boardEffect: true }, prompt: "What's your go-to flirting move?", alternatives: ["How do you show interest?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['ladder-safe'], type: 'DARE', mechanics: { boardEffect: true }, prompt: "Give someone a genuine compliment about their appearance.", alternatives: ["Share something nice you've noticed"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['ladder-safe'], type: 'QUESTION', mechanics: { boardEffect: true }, prompt: "What's the best date you've ever been on?", alternatives: ["Describe your favorite date memory"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['ladder-safe'], type: 'DARE', mechanics: { boardEffect: true }, prompt: "Make eye contact with someone for 10 seconds without laughing.", alternatives: ["Maintain a gaze challenge"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['ladder-safe'], type: 'QUESTION', mechanics: { boardEffect: true }, prompt: "What's your love language?", alternatives: ["How do you express affection?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['ladder-safe'], type: 'DARE', mechanics: { boardEffect: true }, prompt: "Share the story of your first crush.", alternatives: ["Tell us about puppy love"], tier: 1, zone: 'SAFE' },
  
  // Flirty Zone
  { id: nanoid(), tags: ['ladder-flirty'], type: 'QUESTION', mechanics: { boardEffect: true }, prompt: "What's the most romantic gesture you've experienced?", alternatives: ["Tell us about a swoon-worthy moment"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['ladder-flirty'], type: 'DARE', mechanics: { boardEffect: true, comboChain: true }, prompt: "Whisper something flirty to the person on your left.", alternatives: ["Share a secret compliment"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['ladder-flirty'], type: 'QUESTION', mechanics: { boardEffect: true }, prompt: "What physical trait do you find most attractive?", alternatives: ["What catches your eye first?"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['ladder-flirty'], type: 'DARE', mechanics: { boardEffect: true }, prompt: "Give someone a 30-second shoulder massage.", alternatives: ["Offer relaxation therapy"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['ladder-flirty'], type: 'QUESTION', mechanics: { boardEffect: true }, prompt: "What's your idea of a perfect romantic evening?", alternatives: ["Describe date night goals"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['ladder-flirty'], type: 'DARE', mechanics: { boardEffect: true, comboChain: true }, prompt: "Rate yourself from 1-10 on your kissing skills. Explain.", alternatives: ["Self-assess your romance game"], tier: 2, zone: 'FLIRTY' },
  
  // Spicy Zone
  { id: nanoid(), tags: ['ladder-spicy'], type: 'QUESTION', mechanics: { boardEffect: true }, prompt: "What's the boldest thing you've ever done to get someone's attention?", alternatives: ["Share your most daring pursuit"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['ladder-spicy'], type: 'DARE', mechanics: { boardEffect: true }, prompt: "Demonstrate your signature move (keep it PG-13).", alternatives: ["Show us your charm in action"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['ladder-spicy'], type: 'QUESTION', mechanics: { boardEffect: true }, prompt: "What's a secret fantasy you've had about someone you know?", alternatives: ["What scenario have you imagined?"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['ladder-spicy'], type: 'DARE', mechanics: { boardEffect: true, comboChain: true }, prompt: "Pick someone to be your partner for a tango-style pose. Hold it.", alternatives: ["Strike a dramatic dance pose"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['ladder-spicy'], type: 'QUESTION', mechanics: { boardEffect: true }, prompt: "What's the most spontaneous romantic thing you've done?", alternatives: ["Share an impulsive love moment"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['ladder-spicy'], type: 'DARE', mechanics: { boardEffect: true }, prompt: "Send a flirty but appropriate text to someone not in this room.", alternatives: ["Reach out to your crush"], tier: 3, zone: 'SPICY' },
  
  // Wild Zone
  { id: nanoid(), tags: ['ladder-wild'], type: 'QUESTION', mechanics: { boardEffect: true }, prompt: "What fantasy have you never acted on but always wanted to?", alternatives: ["Share a secret desire"], tier: 4, zone: 'WILD' },
  { id: nanoid(), tags: ['ladder-wild'], type: 'DARE', mechanics: { boardEffect: true, comboChain: true }, prompt: "Create a 30-second improvised seductive scene with props around you.", alternatives: ["Put on a mini performance"], tier: 4, zone: 'WILD' },
  { id: nanoid(), tags: ['ladder-wild'], type: 'QUESTION', mechanics: { boardEffect: true }, prompt: "What's the most daring place you've been intimate?", alternatives: ["Where was your boldest moment?"], tier: 4, zone: 'WILD' },
  { id: nanoid(), tags: ['ladder-wild'], type: 'DARE', mechanics: { boardEffect: true }, prompt: "Remove one article of clothing of the group's choice.", alternatives: ["The group decides what goes"], tier: 4, zone: 'WILD' },
  
  // ========== BLUSH OR DRINK ==========
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "What's the most embarrassing thing on your phone right now?", alternatives: ["What would make you hide your phone?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "Who in this room have you thought about in a non-PG way?", alternatives: ["Who here has crossed your mind?"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "Describe your most awkward intimate moment.", alternatives: ["Share a cringe-worthy story"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "What's something you've Googled that you'd never admit to?", alternatives: ["Your most secret search"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "Rank everyone here by who you think is the most adventurous.", alternatives: ["Order by boldness"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "What's your guilty pleasure that most people would find weird?", alternatives: ["Share your strange enjoyment"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "What's the most desperate thing you've done to impress a crush?", alternatives: ["Share your most extra moment"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "Who was your celebrity crush growing up?", alternatives: ["What star made your heart flutter?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "What's the cheesiest pickup line you've ever used... or fallen for?", alternatives: ["Share your corniest romantic moment"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "What's something you pretend to dislike but secretly enjoy?", alternatives: ["Reveal your hidden pleasure"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "If you could kiss anyone in history, who would it be?", alternatives: ["Who's your historical crush?"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "What's the weirdest thing that's ever turned you on?", alternatives: ["What unexpected thing attracted you?"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "Have you ever had a dream about someone in this room? Describe it.", alternatives: ["Share your subconscious thoughts"], tier: 3, zone: 'SPICY' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "What's a lie you've told on a date to seem more interesting?", alternatives: ["Confess your dating fibs"], tier: 2, zone: 'FLIRTY' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "What's the most embarrassing song on your playlist?", alternatives: ["Reveal your secret jams"], tier: 1, zone: 'SAFE' },
  { id: nanoid(), tags: ['blush'], type: 'QUESTION', mechanics: { safeSkips: true }, prompt: "If someone here wrote your dating profile, who would write the best one?", alternatives: ["Who knows your romantic side?"], tier: 2, zone: 'FLIRTY' },
];

export class CardEngine {
  private usedCards: Set<string> = new Set();
  
  drawCard(gameTag: string, intensity: number, boundaries: string[]): CardTemplate {
    const availableCards = CARD_DECKS.filter(card => {
      if (this.usedCards.has(card.id)) return false;
      if (!card.tags.some(tag => tag.includes(gameTag))) return false;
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

  drawCardByZone(gameTag: string, zone: 'SAFE' | 'FLIRTY' | 'SPICY' | 'WILD', boundaries: string[]): CardTemplate {
    const zoneToTier = { SAFE: 1, FLIRTY: 2, SPICY: 3, WILD: 4 };
    const availableCards = CARD_DECKS.filter(card => {
      if (this.usedCards.has(card.id)) return false;
      if (!card.tags.some(tag => tag.includes(gameTag))) return false;
      if (card.zone !== zone) return false;
      
      const hasBoundaryConflict = boundaries.some(boundary => 
        card.prompt.toLowerCase().includes(boundary.toLowerCase()) ||
        card.tags.some(tag => tag.includes(boundary.toLowerCase()))
      );
      if (hasBoundaryConflict) return false;
      
      return true;
    });

    if (availableCards.length === 0) {
      this.usedCards.clear();
      return this.drawCardByZone(gameTag, zone, boundaries);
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

  getCardCount(gameTag?: string): number {
    if (!gameTag) return CARD_DECKS.length;
    return CARD_DECKS.filter(c => c.tags.some(tag => tag.includes(gameTag))).length;
  }

  getCardsByZone(gameTag: string, zone: 'SAFE' | 'FLIRTY' | 'SPICY' | 'WILD'): CardTemplate[] {
    return CARD_DECKS.filter(c => 
      c.tags.some(tag => tag.includes(gameTag)) && c.zone === zone
    );
  }
}
