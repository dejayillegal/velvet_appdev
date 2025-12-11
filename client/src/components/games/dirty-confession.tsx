import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { useGameStore } from "@/state/useGameStore";
import { useWebSocket } from "@/hooks/useWebSocket";
import type { DirtyConfessionState } from "@shared/schema";
import { Shuffle, MessageSquare, Zap, Wine, ThumbsUp, ThumbsDown, Send } from "lucide-react";

export function DirtyConfessionGame() {
  const { room, playerId } = useGameStore();
  const { send } = useWebSocket();
  const [confession, setConfession] = useState("");
  const [selectedGuess, setSelectedGuess] = useState<string | null>(null);
  const wheelControls = useAnimation();

  const gameState = room?.activeGame?.state as { type: "DIRTY_CONFESSION"; data: DirtyConfessionState } | undefined;
  const data = gameState?.data;
  const phase = room?.activeGame?.phase;

  const isTarget = data?.targetPlayer === playerId;
  const hasVoted = playerId && data?.votes[playerId] !== undefined;

  const handleChooseAction = (action: "answer" | "dare" | "drink") => {
    if (!room) return;
    send({
      type: "ROUND_ACTION",
      payload: { roomId: room.id, action: { type: "CHOOSE_ACTION", action } },
    });
  };

  const handleVote = (believable: boolean) => {
    if (!room) return;
    send({
      type: "ROUND_ACTION",
      payload: { roomId: room.id, action: { type: "SUBMIT_VOTE", vote: believable } },
    });
  };

  const handleSubmitConfession = () => {
    if (!confession.trim() || !room) return;
    send({
      type: "ROUND_ACTION",
      payload: { roomId: room.id, action: { type: "SUBMIT_CONFESSION", confession } },
    });
    setConfession("");
  };

  const handleGuessAuthor = (confessionId: string, authorId: string) => {
    if (!room) return;
    send({
      type: "ROUND_ACTION",
      payload: { roomId: room.id, action: { type: "GUESS_AUTHOR", confessionId, authorId } },
    });
  };

  // Calculate risk ladder percentages
  const getRiskLevel = (playerId: string) => {
    const level = data?.riskLadder[playerId] || 0;
    return Math.min((level / 5) * 100, 100);
  };

  // Vote percentages
  const totalVotes = Object.values(data?.votes || {}).length;
  const believableVotes = Object.values(data?.votes || {}).filter(v => v === true).length;
  const believablePercent = totalVotes > 0 ? (believableVotes / totalVotes) * 100 : 50;

  const wheelCategories = [
    { label: "Never Have I", color: "bg-neon-magenta" },
    { label: "Would You Rather", color: "bg-neon-cyan" },
    { label: "Hot Take", color: "bg-neon-purple" },
    { label: "Confession", color: "bg-orange-500" },
    { label: "Truth", color: "bg-pink-500" },
    { label: "Dare", color: "bg-green-500" },
    { label: "Drink If", color: "bg-yellow-500" },
    { label: "Wild Card", color: "bg-red-500" },
  ];

  return (
    <div className="h-full flex flex-col md:flex-row items-start justify-center gap-6 max-w-6xl mx-auto p-4">
      {/* Main Game Area */}
      <div className="flex-1 flex flex-col items-center">
        {/* Wheel */}
        {phase === "LOBBY" && (
          <motion.div className="mb-8">
            <div className="relative w-64 h-64 md:w-80 md:h-80">
              {/* Wheel segments */}
              <motion.div
                className="w-full h-full rounded-full border-4 border-white/20 overflow-hidden relative"
                animate={wheelControls}
              >
                {wheelCategories.map((cat, i) => (
                  <div
                    key={cat.label}
                    className={`absolute w-1/2 h-1/2 origin-bottom-right ${cat.color}`}
                    style={{
                      transform: `rotate(${i * 45}deg) skewY(-45deg)`,
                      transformOrigin: "0% 100%",
                    }}
                  />
                ))}
                {/* Center */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-black/60 border-2 border-white/30 flex items-center justify-center">
                    <Shuffle className="w-8 h-8 text-white" />
                  </div>
                </div>
              </motion.div>
              {/* Pointer */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2">
                <div className="w-0 h-0 border-l-8 border-r-8 border-t-12 border-l-transparent border-r-transparent border-t-neon-magenta" />
              </div>
            </div>
          </motion.div>
        )}

        {/* Current Card */}
        {data?.currentCard && (
          <GlassCard variant="neon" className="w-full max-w-lg p-6 mb-6">
            <div className="text-center">
              <span className="text-xs text-neon-magenta uppercase tracking-wider mb-2 block">
                {data.currentCard.type}
              </span>
              <p className="text-xl font-medium text-foreground">
                {data.currentCard.prompt}
              </p>
            </div>
          </GlassCard>
        )}

        {/* Target Player's Choice */}
        {isTarget && phase === "ROUND" && !data?.chosenAction && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-lg"
          >
            <h3 className="text-center text-lg font-medium text-foreground mb-4">
              Your Choice
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <NeonButton
                variant="magenta"
                className="flex-col py-6"
                onClick={() => handleChooseAction("answer")}
                data-testid="button-answer"
              >
                <MessageSquare className="w-8 h-8 mb-2" />
                <span>Answer</span>
              </NeonButton>
              <NeonButton
                variant="cyan"
                className="flex-col py-6"
                onClick={() => handleChooseAction("dare")}
                data-testid="button-dare"
              >
                <Zap className="w-8 h-8 mb-2" />
                <span>Dare</span>
              </NeonButton>
              <NeonButton
                variant="ghost"
                className="flex-col py-6"
                onClick={() => handleChooseAction("drink")}
                data-testid="button-drink"
              >
                <Wine className="w-8 h-8 mb-2" />
                <span>Drink</span>
              </NeonButton>
            </div>
          </motion.div>
        )}

        {/* Waiting for Target */}
        {!isTarget && phase === "ROUND" && !data?.chosenAction && (
          <div className="text-center">
            <p className="text-muted-foreground">
              Waiting for {room?.players.find(p => p.id === data?.targetPlayer)?.name} to choose...
            </p>
          </div>
        )}

        {/* Voting Phase */}
        {phase === "VOTING" && !hasVoted && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-lg"
          >
            <h3 className="text-center text-lg font-medium text-foreground mb-4">
              Do you believe them?
            </h3>
            <div className="flex gap-4">
              <NeonButton
                variant="cyan"
                className="flex-1 py-4"
                onClick={() => handleVote(true)}
                data-testid="button-vote-yes"
              >
                <ThumbsUp className="w-6 h-6 mr-2" />
                Believable
              </NeonButton>
              <NeonButton
                variant="magenta"
                className="flex-1 py-4"
                onClick={() => handleVote(false)}
                data-testid="button-vote-no"
              >
                <ThumbsDown className="w-6 h-6 mr-2" />
                Cap
              </NeonButton>
            </div>
          </motion.div>
        )}

        {/* Vote Results */}
        {phase === "VOTING" && hasVoted && (
          <GlassCard className="w-full max-w-lg p-6">
            <h3 className="text-center text-sm text-muted-foreground mb-4">
              Voting Results
            </h3>
            <div className="relative h-8 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="absolute inset-y-0 left-0 bg-neon-cyan"
                initial={{ width: "50%" }}
                animate={{ width: `${believablePercent}%` }}
                transition={{ duration: 0.5 }}
              />
              <motion.div
                className="absolute inset-y-0 right-0 bg-neon-magenta"
                initial={{ width: "50%" }}
                animate={{ width: `${100 - believablePercent}%` }}
                transition={{ duration: 0.5 }}
              />
              <div className="absolute inset-0 flex items-center justify-between px-4 text-sm font-medium">
                <span className="text-black">{Math.round(believablePercent)}%</span>
                <span className="text-white">{Math.round(100 - believablePercent)}%</span>
              </div>
            </div>
          </GlassCard>
        )}

        {/* Anonymous Confession Input */}
        {data?.guessingPhase && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-lg"
          >
            <GlassCard className="p-4">
              <h3 className="text-lg font-medium text-foreground mb-3">Submit Anonymous Confession</h3>
              <Textarea
                value={confession}
                onChange={(e) => setConfession(e.target.value)}
                placeholder="Share your confession..."
                className="min-h-[80px] bg-white/5 border-white/10 text-foreground mb-3"
                data-testid="textarea-confession"
              />
              <NeonButton
                variant="magenta"
                className="w-full"
                onClick={handleSubmitConfession}
                disabled={!confession.trim()}
                data-testid="button-submit-confession"
              >
                <Send className="w-4 h-4 mr-2" />
                Submit Anonymously
              </NeonButton>
            </GlassCard>
          </motion.div>
        )}
      </div>

      {/* Risk Ladder Sidebar */}
      <div className="w-full md:w-48">
        <GlassCard className="p-4">
          <h3 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
            <Zap className="w-4 h-4 text-neon-magenta" />
            Risk Ladder
          </h3>
          <div className="space-y-3">
            {room?.players.map((player) => (
              <div key={player.id}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-foreground truncate">{player.name}</span>
                  <span className="text-muted-foreground">
                    {data?.riskLadder[player.id] || 0}/5
                  </span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${
                      getRiskLevel(player.id) >= 80
                        ? "bg-red-500"
                        : getRiskLevel(player.id) >= 60
                        ? "bg-orange-500"
                        : "bg-neon-magenta"
                    }`}
                    initial={{ width: 0 }}
                    animate={{ width: `${getRiskLevel(player.id)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            3+ skips = Wild Card forced!
          </p>
        </GlassCard>
      </div>
    </div>
  );
}
