import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import { useGameStore } from "@/state/useGameStore";
import { useWebSocket } from "@/hooks/useWebSocket";
import { Heart, MessageCircle, Coffee, ArrowRight } from "lucide-react";

export function SafeWordOverlay() {
  const { room, setRoom } = useGameStore();
  const { send } = useWebSocket();

  const handleContinue = () => {
    if (!room) return;
    setRoom({ ...room, safeWordTriggered: false });
  };

  const aftercareCards = [
    {
      icon: Heart,
      title: "Take a Breath",
      description: "It's okay to pause. Take a moment to check in with yourself and your partner(s).",
    },
    {
      icon: MessageCircle,
      title: "Open Communication",
      description: "Share how you're feeling. There's no judgment here - your comfort matters.",
    },
    {
      icon: Coffee,
      title: "Take a Break",
      description: "Consider taking a short break. Get some water, stretch, or just step away for a moment.",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="w-full max-w-lg"
      >
        <GlassCard variant="elevated" className="p-8 text-center">
          {/* Header */}
          <div className="mb-6">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-16 h-16 mx-auto mb-4 rounded-full bg-neon-cyan/20 flex items-center justify-center"
            >
              <Heart className="w-8 h-8 text-neon-cyan" />
            </motion.div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Safe Word Activated</h2>
            <p className="text-muted-foreground">
              The game has been paused. Take all the time you need.
            </p>
          </div>

          {/* Aftercare Cards */}
          <div className="space-y-3 mb-6">
            {aftercareCards.map((card, index) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                className="flex items-start gap-3 p-4 rounded-md bg-white/5 text-left"
              >
                <card.icon className="w-5 h-5 text-neon-cyan flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-medium text-foreground text-sm">{card.title}</h3>
                  <p className="text-xs text-muted-foreground">{card.description}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Continue Button */}
          <NeonButton
            variant="cyan"
            size="lg"
            className="w-full"
            onClick={handleContinue}
            data-testid="button-continue-game"
          >
            Ready to Continue
            <ArrowRight className="w-4 h-4 ml-2" />
          </NeonButton>

          <p className="text-xs text-muted-foreground mt-4">
            Remember: Your well-being comes first. It's always okay to stop.
          </p>
        </GlassCard>
      </motion.div>
    </motion.div>
  );
}
