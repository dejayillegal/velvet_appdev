import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import { X, HelpCircle } from "lucide-react";
import type { GameType } from "@shared/schema";

interface GameGuideProps {
  gameType: GameType;
  onDismiss: () => void;
}

const GAME_GUIDES: Record<GameType, { title: string; points: string[] }> = {
  DEEP_SYNC: {
    title: "How to Play Deep Sync",
    points: [
      "Both players answer questions at the same time",
      "Answers are revealed together to see how aligned you are",
      "Use mirroring to express your partner's perspective",
      "Build intimacy through vulnerability - share openly",
      "Use safe skips if any question feels too intense",
    ],
  },
  REMOTE_HEATWAVE: {
    title: "How to Play Remote Heatwave",
    points: [
      "Choose from Verbal, Fantasy, or Tease categories",
      "Consent prompts appear before escalating content",
      "Build stories together using the relay feature",
      "Use calibration sliders to set comfort levels",
      "The heat meter tracks your connection intensity",
    ],
  },
  DIRTY_CONFESSION: {
    title: "How to Play Dirty Confession Roulette",
    points: [
      "Each round, choose: Answer, Dare, or Drink",
      "Answering means telling the truth honestly",
      "Daring means performing the challenge",
      "Drinking means skipping but taking a sip",
      "Anonymous confessions can be guessed by the group",
    ],
  },
  KINKY_CHARADES: {
    title: "How to Play Kinky Charades",
    points: [
      "One player acts out the prompt without speaking",
      "Other players guess what's being acted out",
      "Role modifiers add extra challenge or humor",
      "Use emoji reactions to rate performances",
      "Bluff rounds add extra deception fun",
    ],
  },
  NAUGHTY_LADDER: {
    title: "How to Play Naughty Ladder",
    points: [
      "Roll the dice to move across the board",
      "Land on ladders to skip ahead zones",
      "Land on snakes to slide back down",
      "Complete challenges based on your zone",
      "First to reach the end wins the game",
    ],
  },
  BLUSH_OR_DRINK: {
    title: "How to Play Blush or Drink",
    points: [
      "Answer questions honestly to avoid drinking",
      "If you refuse or blush too hard, take a sip",
      "The group votes on whether answers count",
      "Use safe skips for uncomfortable questions",
      "Drink counts are tracked throughout the game",
    ],
  },
};

export function GameGuide({ gameType, onDismiss }: GameGuideProps) {
  const guide = GAME_GUIDES[gameType];
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        onClick={onDismiss}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
        >
          <GlassCard variant="elevated" className="p-6 max-w-md">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-md bg-neon-magenta/20">
                  <HelpCircle className="w-6 h-6 text-neon-magenta" />
                </div>
                <h2 className="text-xl font-bold text-foreground">{guide.title}</h2>
              </div>
              <button
                onClick={onDismiss}
                className="p-1 hover:bg-white/10 rounded transition-colors"
                data-testid="button-close-guide"
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
            
            <ul className="space-y-3 mb-6">
              {guide.points.map((point, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-3"
                >
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-neon-cyan/20 text-neon-cyan text-sm flex items-center justify-center font-medium">
                    {index + 1}
                  </span>
                  <span className="text-foreground text-sm">{point}</span>
                </motion.li>
              ))}
            </ul>
            
            <NeonButton
              variant="magenta"
              size="md"
              className="w-full"
              onClick={onDismiss}
              data-testid="button-got-it"
            >
              Got it, let's play!
            </NeonButton>
          </GlassCard>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export function useGameGuide(gameType: GameType) {
  const [showGuide, setShowGuide] = useState(false);
  
  useEffect(() => {
    const guideKey = `velvet-room-guide-seen-${gameType}`;
    const hasSeenGuide = localStorage.getItem(guideKey);
    
    if (!hasSeenGuide) {
      setShowGuide(true);
    }
  }, [gameType]);
  
  const dismissGuide = () => {
    const guideKey = `velvet-room-guide-seen-${gameType}`;
    localStorage.setItem(guideKey, 'true');
    setShowGuide(false);
  };
  
  const resetGuide = () => {
    const guideKey = `velvet-room-guide-seen-${gameType}`;
    localStorage.removeItem(guideKey);
    setShowGuide(true);
  };
  
  return { showGuide, dismissGuide, resetGuide };
}
