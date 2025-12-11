import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { useGameStore } from "@/state/useGameStore";
import { useWebSocket } from "@/hooks/useWebSocket";
import type { KinkyCharadesState } from "@shared/schema";
import { Theater, Clock, Flame, Send, Eye, EyeOff } from "lucide-react";

const EMOJI_REACTIONS = ["😂", "🔥", "😏", "💀", "🙈", "👀", "😳", "🤭", "💦", "🌶️", "🍆", "🍑"];

export function KinkyCharadesGame() {
  const { room, playerId } = useGameStore();
  const { send } = useWebSocket();
  const [hint, setHint] = useState("");
  const [guess, setGuess] = useState("");
  const [selectedEmojis, setSelectedEmojis] = useState<string[]>([]);

  const gameState = room?.activeGame?.state as { type: "KINKY_CHARADES"; data: KinkyCharadesState } | undefined;
  const data = gameState?.data;
  const phase = room?.activeGame?.phase;

  const isActor = data?.actorId === playerId;
  const hasGuessed = playerId && data?.guesses[playerId];
  const timerPercent = data ? (data.timer / 60) * 100 : 100;
  const heatPercent = data ? (data.emojiHeat / 100) * 100 : 0;

  const handleSubmitHint = () => {
    if (!hint.trim() || !room) return;
    send({
      type: "ROUND_ACTION",
      payload: { roomId: room.id, action: { type: "SUBMIT_HINT", hint } },
    });
    setHint("");
  };

  const handleSubmitGuess = () => {
    if (!guess.trim() || !room) return;
    send({
      type: "ROUND_ACTION",
      payload: { roomId: room.id, action: { type: "SUBMIT_GUESS", guess } },
    });
    setGuess("");
  };

  const handleEmojiReact = (emoji: string) => {
    if (!room) return;
    send({
      type: "EMOJI_REACT",
      payload: { roomId: room.id, emoji },
    });
    setSelectedEmojis((prev) => [...prev, emoji].slice(-12));
  };

  return (
    <div className="h-full flex flex-col items-center justify-center max-w-4xl mx-auto gap-6">
      {/* Timer */}
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Time Remaining</span>
          </div>
          <span className={`text-lg font-mono font-bold ${
            (data?.timer || 0) <= 10 ? "text-destructive" : "text-foreground"
          }`}>
            {data?.timer || 60}s
          </span>
        </div>
        <div className="h-3 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${
              timerPercent <= 20 ? "bg-destructive" : "bg-neon-cyan"
            }`}
            initial={{ width: "100%" }}
            animate={{ width: `${timerPercent}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* Actor View - Secret Prompt */}
      {isActor && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-lg"
        >
          <GlassCard variant="neon" className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Theater className="w-5 h-5 text-neon-magenta" />
              <span className="text-sm text-neon-magenta font-medium uppercase tracking-wider">
                Your Secret Prompt
              </span>
            </div>
            
            <div className="bg-black/40 rounded-md p-4 mb-4">
              <p className="text-xl font-medium text-foreground text-center">
                {data?.currentCard?.prompt || "Loading..."}
              </p>
              {data?.roleModifier && (
                <p className="text-sm text-neon-cyan text-center mt-2">
                  Role: {data.roleModifier}
                </p>
              )}
            </div>

            <div className="mb-4">
              <p className="text-xs text-muted-foreground mb-2">
                Describe using text and emojis - no banned words!
              </p>
              <Textarea
                value={hint}
                onChange={(e) => setHint(e.target.value)}
                placeholder="Type your hints here..."
                className="min-h-[80px] bg-white/5 border-white/10 text-foreground mb-3"
                data-testid="textarea-hint"
              />
              <NeonButton
                variant="magenta"
                className="w-full"
                onClick={handleSubmitHint}
                disabled={!hint.trim()}
                data-testid="button-submit-hint"
              >
                <Send className="w-4 h-4 mr-2" />
                Send Hint
              </NeonButton>
            </div>

            {/* Quick Emoji Bar */}
            <div className="flex flex-wrap gap-2">
              {EMOJI_REACTIONS.slice(0, 6).map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => setHint((prev) => prev + emoji)}
                  className="w-10 h-10 flex items-center justify-center rounded-md bg-white/10 hover:bg-white/20 transition-colors text-xl"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      )}

      {/* Guesser View */}
      {!isActor && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-lg"
        >
          <GlassCard className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <EyeOff className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {room?.players.find(p => p.id === data?.actorId)?.name} is acting...
              </span>
            </div>

            {/* Hints Display */}
            <div className="bg-black/40 rounded-md p-4 min-h-[100px] mb-4">
              {data?.hintText ? (
                <p className="text-lg text-foreground text-center">{data.hintText}</p>
              ) : (
                <p className="text-muted-foreground text-center">Waiting for hints...</p>
              )}
            </div>

            {/* Guess Input */}
            {!hasGuessed && (
              <div className="flex gap-2 mb-4">
                <Input
                  value={guess}
                  onChange={(e) => setGuess(e.target.value)}
                  placeholder="What do you think it is?"
                  className="bg-white/5 border-white/10 text-foreground"
                  data-testid="input-guess"
                />
                <NeonButton
                  variant="cyan"
                  onClick={handleSubmitGuess}
                  disabled={!guess.trim()}
                  data-testid="button-submit-guess"
                >
                  <Send className="w-4 h-4" />
                </NeonButton>
              </div>
            )}

            {hasGuessed && (
              <div className="text-center text-muted-foreground mb-4">
                Guess submitted! Waiting for others...
              </div>
            )}

            {/* Emoji Reaction Grid */}
            <div>
              <p className="text-xs text-muted-foreground mb-2">React with emojis:</p>
              <div className="grid grid-cols-6 gap-2">
                {EMOJI_REACTIONS.map((emoji) => (
                  <motion.button
                    key={emoji}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleEmojiReact(emoji)}
                    className="w-full aspect-square flex items-center justify-center rounded-md bg-white/10 hover:bg-white/20 transition-colors text-xl"
                    data-testid={`button-emoji-${emoji}`}
                  >
                    {emoji}
                  </motion.button>
                ))}
              </div>
            </div>
          </GlassCard>
        </motion.div>
      )}

      {/* Heat Meter */}
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 mb-2">
          <Flame className="w-4 h-4 text-neon-magenta" />
          <span className="text-sm text-muted-foreground">Emoji Heat</span>
        </div>
        <div className="h-3 bg-white/10 rounded-full overflow-hidden relative">
          <motion.div
            className="h-full bg-gradient-to-r from-neon-magenta to-orange-500 rounded-full"
            animate={{ width: `${heatPercent}%` }}
            transition={{ duration: 0.3 }}
          />
          {/* Particle effects placeholder */}
          {heatPercent > 50 && (
            <motion.div
              className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4"
              animate={{ opacity: [0.5, 1, 0.5], scale: [1, 1.2, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            >
              <Flame className="w-4 h-4 text-orange-500" />
            </motion.div>
          )}
        </div>
      </div>

      {/* Floating Emoji Particles */}
      <AnimatePresence>
        {selectedEmojis.map((emoji, index) => (
          <motion.div
            key={`${emoji}-${index}-${Date.now()}`}
            initial={{ 
              opacity: 1, 
              y: 0, 
              x: Math.random() * 200 - 100,
              scale: 1 
            }}
            animate={{ 
              opacity: 0, 
              y: -100, 
              scale: 1.5 
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5 }}
            className="fixed pointer-events-none text-4xl"
            style={{
              left: `${50 + (Math.random() * 20 - 10)}%`,
              bottom: "30%",
            }}
          >
            {emoji}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
