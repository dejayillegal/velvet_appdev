import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { useGameStore } from "@/state/useGameStore";
import { useWebSocket } from "@/hooks/useWebSocket";
import type { BlushOrDrinkState } from "@shared/schema";
import { Wine, Eye, EyeOff, Send, Thermometer, Droplet, SkipForward } from "lucide-react";

export function BlushOrDrinkGame() {
  const { room, playerId } = useGameStore();
  const { send } = useWebSocket();
  const [answer, setAnswer] = useState("");
  const [blushVote, setBlushVote] = useState(50);

  const gameState = room?.activeGame?.state as { type: "BLUSH_OR_DRINK"; data: BlushOrDrinkState } | undefined;
  const data = gameState?.data;
  const phase = room?.activeGame?.phase;

  const hasAnswered = playerId && data?.playerAnswers[playerId];
  const hasVoted = playerId && data?.blushVotes[playerId];
  const currentPlayer = room?.players.find(p => p.id === playerId);
  const safeSkipsLeft = currentPlayer?.safeSkipsRemaining ?? 3;

  const handleSubmitAnswer = () => {
    if (!answer.trim() || !room) return;
    send({
      type: "ROUND_ACTION",
      payload: { roomId: room.id, action: { type: "SUBMIT_ANSWER", answer } },
    });
    setAnswer("");
  };

  const handleSafeSkip = () => {
    if (!room || safeSkipsLeft <= 0) return;
    send({ type: "SAFE_SKIP", payload: { roomId: room.id } });
  };

  const handleVote = (targetPlayerId: string, value: number) => {
    if (!room) return;
    send({
      type: "ROUND_ACTION",
      payload: { roomId: room.id, action: { type: "SUBMIT_VOTE", vote: value } },
    });
  };

  // Calculate blush thermometer level
  const getAverageBlush = (playerId: string) => {
    const votes = Object.values(data?.blushVotes || {})
      .map(v => v[playerId])
      .filter(v => v !== undefined);
    if (votes.length === 0) return 50;
    return votes.reduce((a, b) => a + b, 0) / votes.length;
  };

  const thermometerLevel = (data?.currentTier || 1) * 25;

  return (
    <div className="h-full flex flex-col items-center justify-center max-w-4xl mx-auto gap-6">
      {/* Blush Thermometer */}
      <div className="flex items-end gap-4 mb-4">
        <div className="relative h-48 w-8 bg-white/10 rounded-full overflow-hidden border-2 border-white/20">
          <motion.div
            className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-pink-500 via-red-500 to-orange-500 rounded-b-full"
            initial={{ height: "25%" }}
            animate={{ height: `${thermometerLevel}%` }}
            transition={{ duration: 0.5 }}
          />
          <div className="absolute inset-0 flex flex-col justify-between py-2">
            <span className="text-xs text-center text-white/60">HOT</span>
            <span className="text-xs text-center text-white/60">MILD</span>
          </div>
        </div>
        <div className="text-sm text-muted-foreground">
          <p>Tier: {data?.currentTier || 1}/4</p>
        </div>
      </div>

      {/* Current Question */}
      {data?.currentCard && (
        <GlassCard variant="neon" className="w-full max-w-2xl p-6">
          <div className="flex items-center gap-2 mb-3">
            <Thermometer className="w-5 h-5 text-neon-magenta" />
            <span className="text-sm text-neon-magenta uppercase tracking-wider">
              Group Question
            </span>
          </div>
          <p className="text-xl font-medium text-foreground text-center">
            {data.currentCard.prompt}
          </p>
        </GlassCard>
      )}

      {/* Answer Phase */}
      <AnimatePresence mode="wait">
        {phase === "ROUND" && !hasAnswered && (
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
                <span className="text-sm text-muted-foreground">Your answer is secret until reveal</span>
              </div>
              <Textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Be honest... or be bold!"
                className="min-h-[100px] bg-white/5 border-white/10 text-foreground mb-4"
                data-testid="textarea-answer"
              />
              <div className="flex gap-2">
                <NeonButton
                  variant="magenta"
                  className="flex-1"
                  onClick={handleSubmitAnswer}
                  disabled={!answer.trim()}
                  data-testid="button-submit-answer"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Submit
                </NeonButton>
                <NeonButton
                  variant="ghost"
                  onClick={handleSafeSkip}
                  disabled={safeSkipsLeft <= 0}
                  data-testid="button-safe-skip"
                >
                  <SkipForward className="w-4 h-4 mr-2" />
                  Skip ({safeSkipsLeft})
                </NeonButton>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* Waiting for Others */}
        {phase === "ROUND" && hasAnswered && (
          <motion.div
            key="waiting"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center"
          >
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <p className="text-muted-foreground">Waiting for everyone to answer...</p>
            </motion.div>
          </motion.div>
        )}

        {/* Reveal & Voting Phase */}
        {phase === "VOTING" && data?.revealedAnswers && (
          <motion.div
            key="voting"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-2xl"
          >
            <h3 className="text-center text-lg font-medium text-foreground mb-4">
              Rate how much they made you blush!
            </h3>
            
            <div className="space-y-4">
              {data.revealedAnswers.map((answerId, index) => {
                const player = room?.players.find(p => p.id === answerId);
                const playerAnswer = data.playerAnswers[answerId];
                const blushLevel = getAverageBlush(answerId);
                
                return (
                  <motion.div
                    key={answerId}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.2 }}
                  >
                    <GlassCard className="p-4">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-full bg-neon-magenta/20 flex items-center justify-center text-sm font-bold flex-shrink-0">
                          {player?.name.charAt(0) || "?"}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-foreground mb-1">{player?.name}</p>
                          <p className="text-foreground/80 mb-3">"{playerAnswer}"</p>
                          
                          {answerId !== playerId && !hasVoted && (
                            <div className="flex items-center gap-4">
                              <span className="text-sm text-muted-foreground">Not blushing</span>
                              <Slider
                                defaultValue={[50]}
                                max={100}
                                step={1}
                                className="flex-1"
                                onValueCommit={(v) => handleVote(answerId, v[0])}
                                data-testid={`slider-blush-${answerId}`}
                              />
                              <span className="text-sm text-muted-foreground">On fire</span>
                            </div>
                          )}
                          
                          {hasVoted && (
                            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                              <motion.div
                                className="h-full bg-gradient-to-r from-pink-400 to-red-500 rounded-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${blushLevel}%` }}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </GlassCard>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Results Phase */}
        {phase === "RESULT" && (
          <motion.div
            key="results"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-xl"
          >
            <GlassCard className="p-6 text-center">
              <Wine className="w-12 h-12 mx-auto mb-4 text-neon-magenta" />
              <h3 className="text-xl font-bold text-foreground mb-4">Time to Drink!</h3>
              
              <div className="space-y-2 mb-6">
                {room?.players
                  .filter(p => (data?.drinkCounts[p.id] || 0) > 0)
                  .map((player) => (
                    <motion.div
                      key={player.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="flex items-center justify-between p-3 bg-white/5 rounded-md"
                    >
                      <span className="text-foreground">{player.name}</span>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: data?.drinkCounts[player.id] || 0 }).map((_, i) => (
                          <Droplet key={i} className="w-4 h-4 text-neon-cyan" />
                        ))}
                      </div>
                    </motion.div>
                  ))}
              </div>
              
              <p className="text-sm text-muted-foreground">
                Bottom 50% blush votes = drink!
              </p>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Drink Counter */}
      <div className="fixed bottom-4 right-4">
        <GlassCard className="px-4 py-2 flex items-center gap-2">
          <Wine className="w-4 h-4 text-neon-magenta" />
          <span className="text-sm text-foreground">
            Drinks: {data?.drinkCounts[playerId || ""] || 0}
          </span>
        </GlassCard>
      </div>
    </div>
  );
}
