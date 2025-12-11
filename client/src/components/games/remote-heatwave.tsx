import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { useGameStore } from "@/state/useGameStore";
import { useWebSocket } from "@/hooks/useWebSocket";
import type { RemoteHeatwaveState } from "@shared/schema";
import { Flame, Heart, Check, X, Send, Wrench, MessageCircle } from "lucide-react";

export function RemoteHeatwaveGame() {
  const { room, playerId } = useGameStore();
  const { send } = useWebSocket();
  const [storyPart, setStoryPart] = useState("");
  const [localSlider, setLocalSlider] = useState(50);

  const gameState = room?.activeGame?.state as { type: "REMOTE_HEATWAVE"; data: RemoteHeatwaveState } | undefined;
  const data = gameState?.data;
  const phase = room?.activeGame?.phase;

  const hasConsented = playerId && data?.consents[playerId] !== undefined;
  const bothConsented = data && Object.values(data.consents).filter(v => v === true).length >= 2;
  const isMyTurn = data?.currentStoryteller === playerId;
  const heatPercentage = data ? (data.heatMeter / 100) * 100 : 0;

  const handleConsent = (consented: boolean) => {
    if (!room) return;
    send({
      type: "CONSENT_RESPONSE",
      payload: { roomId: room.id, consented },
    });
  };

  const handleSubmitStory = () => {
    if (!storyPart.trim() || !room) return;
    send({
      type: "ROUND_ACTION",
      payload: { roomId: room.id, action: { type: "SUBMIT_STORY_PART", text: storyPart } },
    });
    setStoryPart("");
  };

  const handleUseRepairToken = () => {
    if (!room) return;
    send({
      type: "ROUND_ACTION",
      payload: { roomId: room.id, action: { type: "USE_REPAIR_TOKEN" } },
    });
  };

  const handleSliderChange = (value: number[]) => {
    setLocalSlider(value[0]);
    if (!room) return;
    send({
      type: "ROUND_ACTION",
      payload: { roomId: room.id, action: { type: "UPDATE_SLIDER", sliderId: "comfort", value: value[0] } },
    });
  };

  const categoryColors = {
    verbal: "text-neon-magenta",
    fantasy: "text-neon-purple",
    tease: "text-neon-cyan",
  };

  return (
    <div className="h-full flex flex-col items-center justify-center max-w-4xl mx-auto relative">
      {/* Heat Meter - Vertical Bar on Right */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 h-[60%] w-2 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-orange-500 via-red-500 to-pink-500 rounded-full"
          initial={{ height: 0 }}
          animate={{ height: `${heatPercentage}%` }}
          transition={{ duration: 0.5 }}
        />
        <motion.div
          className="absolute bottom-0 left-0 right-0 opacity-50"
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 1, repeat: Infinity }}
          style={{
            height: `${heatPercentage}%`,
            background: "linear-gradient(to top, #ff6b00, transparent)",
            filter: "blur(4px)",
          }}
        />
      </div>

      {/* Category Spinner */}
      {phase === "LOBBY" && data?.category && (
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          className="mb-8"
        >
          <div className="w-40 h-40 rounded-full border-4 border-neon-magenta flex items-center justify-center bg-black/40 backdrop-blur-sm">
            <div className="text-center">
              <Flame className={`w-10 h-10 mx-auto mb-2 ${categoryColors[data.category]}`} />
              <span className={`text-lg font-bold uppercase ${categoryColors[data.category]}`}>
                {data.category}
              </span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Consent Gate */}
      <AnimatePresence>
        {data?.currentCard && !hasConsented && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="w-full max-w-md"
          >
            <GlassCard variant="neon" className="p-8 text-center">
              <div className="mb-6">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="w-20 h-20 mx-auto mb-4 rounded-full border-4 border-neon-magenta flex items-center justify-center"
                >
                  <Heart className="w-10 h-10 text-neon-magenta" />
                </motion.div>
                <h3 className="text-xl font-bold text-foreground mb-2">Ready for this?</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  Both partners must consent to continue
                </p>
                <p className="text-foreground font-medium">
                  {data.currentCard.prompt}
                </p>
              </div>

              {/* Consent Timer Ring */}
              <div className="relative w-full h-2 bg-white/10 rounded-full mb-6 overflow-hidden">
                <motion.div
                  className="absolute inset-y-0 left-0 bg-neon-magenta rounded-full"
                  initial={{ width: "100%" }}
                  animate={{ width: "0%" }}
                  transition={{ duration: 10, ease: "linear" }}
                />
              </div>

              <div className="flex gap-4">
                <NeonButton
                  variant="magenta"
                  className="flex-1"
                  onClick={() => handleConsent(true)}
                  data-testid="button-consent-yes"
                >
                  <Check className="w-5 h-5 mr-2" />
                  I'm In
                </NeonButton>
                <NeonButton
                  variant="ghost"
                  className="flex-1"
                  onClick={() => handleConsent(false)}
                  data-testid="button-consent-no"
                >
                  <X className="w-5 h-5 mr-2" />
                  Skip
                </NeonButton>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Waiting for Partner Consent */}
      {hasConsented && !bothConsented && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1.2, repeat: Infinity }}
            className="w-16 h-16 mx-auto mb-4 rounded-full bg-neon-magenta/20 flex items-center justify-center"
          >
            <Heart className="w-8 h-8 text-neon-magenta" />
          </motion.div>
          <p className="text-muted-foreground">Waiting for your partner's response...</p>
        </motion.div>
      )}

      {/* Story Building Phase */}
      {phase === "ROUND" && bothConsented && (
        <div className="w-full max-w-2xl">
          {/* Story So Far */}
          <GlassCard className="p-6 mb-6 max-h-[300px] overflow-y-auto">
            <div className="space-y-4">
              {data?.storyParts.map((part, index) => {
                const player = room?.players.find(p => p.id === part.playerId);
                const isMe = part.playerId === playerId;
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: isMe ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] p-3 rounded-lg ${
                        isMe ? "bg-neon-magenta/20 text-right" : "bg-white/10"
                      }`}
                    >
                      <p className="text-xs text-muted-foreground mb-1">
                        {player?.name || "Unknown"}
                      </p>
                      <p className="text-foreground">{part.text}</p>
                    </div>
                  </motion.div>
                );
              })}
              {(!data?.storyParts || data.storyParts.length === 0) && (
                <p className="text-center text-muted-foreground">
                  Start building your story together...
                </p>
              )}
            </div>
          </GlassCard>

          {/* Input Area */}
          {isMyTurn ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <GlassCard className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <MessageCircle className="w-4 h-4 text-neon-magenta" />
                  <span className="text-sm text-foreground">Your turn to continue the story...</span>
                </div>
                <Textarea
                  value={storyPart}
                  onChange={(e) => setStoryPart(e.target.value)}
                  placeholder="Continue the story..."
                  className="min-h-[80px] bg-white/5 border-white/10 text-foreground mb-3"
                  data-testid="textarea-story"
                />
                <div className="flex gap-2">
                  <NeonButton
                    variant="magenta"
                    className="flex-1"
                    onClick={handleSubmitStory}
                    disabled={!storyPart.trim()}
                    data-testid="button-submit-story"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Send
                  </NeonButton>
                  <NeonButton
                    variant="ghost"
                    onClick={handleUseRepairToken}
                    data-testid="button-repair-token"
                  >
                    <Wrench className="w-4 h-4" />
                  </NeonButton>
                </div>
              </GlassCard>
            </motion.div>
          ) : (
            <div className="text-center p-4">
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <p className="text-muted-foreground">Waiting for your partner to continue...</p>
              </motion.div>
            </div>
          )}
        </div>
      )}

      {/* Comfort Slider */}
      {phase === "ROUND" && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-full max-w-sm">
          <GlassCard className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted-foreground">Comfort Level</span>
              <span className="text-xs text-neon-cyan">{localSlider}%</span>
            </div>
            <Slider
              value={[localSlider]}
              onValueChange={handleSliderChange}
              min={0}
              max={100}
              step={1}
              className="py-2"
              data-testid="slider-comfort"
            />
          </GlassCard>
        </div>
      )}
    </div>
  );
}
