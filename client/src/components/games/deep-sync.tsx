import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { useGameStore } from "@/state/useGameStore";
import { useWebSocket } from "@/hooks/useWebSocket";
import type { DeepSyncState } from "@shared/schema";
import { Heart, Send, Eye, EyeOff, Sparkles } from "lucide-react";

export function DeepSyncGame() {
  const { room, playerId } = useGameStore();
  const { send } = useWebSocket();
  const [answer, setAnswer] = useState("");
  const [mirrorText, setMirrorText] = useState("");
  const [showingAnswer, setShowingAnswer] = useState(false);

  const gameState = room?.activeGame?.state as { type: "DEEP_SYNC"; data: DeepSyncState } | undefined;
  const data = gameState?.data;
  const phase = room?.activeGame?.phase;

  const hasSubmittedAnswer = playerId && data?.playerAnswers[playerId];
  const bothAnswered = data && Object.keys(data.playerAnswers).length >= 2;
  const isMirroringPlayer = data?.mirroringPlayer === playerId;

  const handleSubmitAnswer = () => {
    if (!answer.trim() || !room) return;
    send({
      type: "ROUND_ACTION",
      payload: { roomId: room.id, action: { type: "SUBMIT_ANSWER", answer } },
    });
    setAnswer("");
  };

  const handleSubmitMirror = () => {
    if (!mirrorText.trim() || !room) return;
    send({
      type: "ROUND_ACTION",
      payload: { roomId: room.id, action: { type: "SUBMIT_MIRROR", text: mirrorText } },
    });
    setMirrorText("");
  };

  const tierLabels = ["Light", "Warm", "Deep", "Intimate"];
  const intimacyPercentage = data ? (data.intimacyMeter / 100) * 100 : 0;

  return (
    <div className="h-full flex flex-col items-center justify-center max-w-4xl mx-auto">
      {/* Intimacy Meter Arc */}
      <div className="relative w-full max-w-md mb-8">
        <div className="relative h-4 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-neon-cyan to-neon-magenta rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${intimacyPercentage}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-muted-foreground">
          {tierLabels.map((label, i) => (
            <span
              key={label}
              className={data?.currentTier === i + 1 ? "text-neon-magenta font-medium" : ""}
            >
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* Current Card/Question */}
      {data?.currentCard && (
        <GlassCard variant="neon" className="w-full max-w-2xl p-8 mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Heart className="w-5 h-5 text-neon-magenta animate-heartbeat" />
            <span className="text-sm text-neon-magenta font-medium uppercase tracking-wider">
              Tier {data.currentTier} Question
            </span>
          </div>
          <p className="text-xl md:text-2xl font-medium text-foreground text-center">
            {data.currentCard.prompt}
          </p>
        </GlassCard>
      )}

      {/* Answer Phase */}
      <AnimatePresence mode="wait">
        {phase === "ROUND" && !hasSubmittedAnswer && (
          <motion.div
            key="answer-input"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-xl"
          >
            <GlassCard className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <EyeOff className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Your answer is private until reveal</span>
              </div>
              <Textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Share your thoughts honestly..."
                className="min-h-[120px] bg-white/5 border-white/10 text-foreground mb-4"
                data-testid="textarea-answer"
              />
              <NeonButton
                variant="magenta"
                className="w-full"
                onClick={handleSubmitAnswer}
                disabled={!answer.trim()}
                data-testid="button-submit-answer"
              >
                <Send className="w-4 h-4 mr-2" />
                Submit Answer
              </NeonButton>
            </GlassCard>
          </motion.div>
        )}

        {/* Waiting for Partner */}
        {phase === "ROUND" && hasSubmittedAnswer && !bothAnswered && (
          <motion.div
            key="waiting"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center"
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-16 h-16 mx-auto mb-4 rounded-full bg-neon-magenta/20 flex items-center justify-center"
            >
              <Heart className="w-8 h-8 text-neon-magenta" />
            </motion.div>
            <p className="text-muted-foreground">Waiting for your partner...</p>
          </motion.div>
        )}

        {/* Reveal Phase */}
        {phase === "REVEAL" && data?.revealedAnswers && (
          <motion.div
            key="reveal"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-3xl"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {room?.players.map((player, index) => {
                const playerAnswer = data.revealedAnswers[player.id];
                return (
                  <motion.div
                    key={player.id}
                    initial={{ opacity: 0, x: index === 0 ? -50 : 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.3 }}
                  >
                    <GlassCard 
                      variant={player.id === playerId ? "neon-cyan" : "neon"}
                      className="p-6"
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-8 h-8 rounded-full bg-neon-magenta/20 flex items-center justify-center text-sm font-bold">
                          {player.name.charAt(0)}
                        </div>
                        <span className="font-medium text-foreground">{player.name}</span>
                      </div>
                      <p className="text-foreground/90">{playerAnswer || "No answer"}</p>
                    </GlassCard>
                  </motion.div>
                );
              })}
            </div>

            {/* Sync Score */}
            {data.syncScore !== undefined && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="text-center"
              >
                <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-neon-magenta/20 border border-neon-magenta/50">
                  <Sparkles className="w-5 h-5 text-neon-magenta" />
                  <span className="text-lg font-bold text-neon-magenta">
                    Sync Score: {data.syncScore}%
                  </span>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Mirroring Phase */}
        {phase === "MIRRORING" && isMirroringPlayer && (
          <motion.div
            key="mirroring"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-xl"
          >
            <GlassCard className="p-6">
              <div className="mb-4">
                <h3 className="text-lg font-semibold text-foreground mb-2">Your Turn to Mirror</h3>
                <p className="text-sm text-muted-foreground">
                  In your own words, reflect back what you understood from your partner's answer.
                </p>
              </div>
              <Textarea
                value={mirrorText}
                onChange={(e) => setMirrorText(e.target.value)}
                placeholder="I hear you saying that..."
                className="min-h-[100px] bg-white/5 border-white/10 text-foreground mb-4"
                data-testid="textarea-mirror"
              />
              <NeonButton
                variant="cyan"
                className="w-full"
                onClick={handleSubmitMirror}
                disabled={!mirrorText.trim()}
                data-testid="button-submit-mirror"
              >
                <Eye className="w-4 h-4 mr-2" />
                Share Reflection
              </NeonButton>
            </GlassCard>
          </motion.div>
        )}

        {phase === "MIRRORING" && !isMirroringPlayer && (
          <motion.div
            key="waiting-mirror"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center"
          >
            <p className="text-muted-foreground">Your partner is reflecting on your answer...</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
