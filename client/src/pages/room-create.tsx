import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import { AnimatedBackground } from "@/components/layout/animated-background";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { useGameStore } from "@/state/useGameStore";
import { useWebSocket } from "@/hooks/useWebSocket";
import type { GameMode, RoomSettings } from "@shared/schema";
import { ArrowLeft, Copy, Check, Users, Flame, Shield, Loader2 } from "lucide-react";

export default function RoomCreate() {
  const search = useSearch();
  const [, navigate] = useLocation();
  const params = new URLSearchParams(search);
  const mode = params.get("mode") as GameMode;

  const [playerName, setPlayerName] = useState("");
  const [maxPlayers, setMaxPlayers] = useState(mode?.includes("COUPLES") ? 2 : 4);
  const [intensity, setIntensity] = useState(2);
  const [safeWordEnabled, setSafeWordEnabled] = useState(true);
  const [copied, setCopied] = useState(false);

  const { room, isLoading, error, setPlayerName: storePlayerName } = useGameStore();
  const { connect, send } = useWebSocket();

  useEffect(() => {
    if (!mode) {
      navigate("/mode");
    }
  }, [mode, navigate]);

  useEffect(() => {
    connect();
  }, [connect]);

  useEffect(() => {
    if (room) {
      navigate(`/lobby/${room.id}`);
    }
  }, [room, navigate]);

  const handleCreate = () => {
    if (!playerName.trim()) return;

    storePlayerName(playerName);
    
    const settings: Partial<RoomSettings> = {
      intensity,
      boundaries: [],
      safeWordEnabled,
      maxPlayers,
      isLocal: mode?.includes("LOCAL") ?? false,
    };

    send({
      type: "ROOM_CREATE",
      payload: { mode, playerName, settings },
    });
  };

  const intensityLabels = ["Mild", "Warm", "Spicy", "Wild"];
  const isCouple = mode?.includes("COUPLES");

  return (
    <div className="min-h-screen p-4 md:p-8 flex items-center justify-center">
      <AnimatedBackground />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg"
      >
        <GlassCard variant="elevated" className="p-8">
          {/* Back Button */}
          <button
            onClick={() => navigate("/mode")}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to modes</span>
          </button>

          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Create Room</h1>
            <p className="text-muted-foreground">
              Set up your {mode?.replace("_", " ").toLowerCase()} session
            </p>
          </div>

          {/* Form */}
          <div className="space-y-6">
            {/* Player Name */}
            <div className="space-y-2">
              <Label htmlFor="playerName" className="text-foreground">Your Display Name</Label>
              <Input
                id="playerName"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Enter your name..."
                className="bg-white/5 border-white/10 text-foreground placeholder:text-muted-foreground"
                data-testid="input-player-name"
              />
            </div>

            {/* Max Players (only for non-couples) */}
            {!isCouple && (
              <div className="space-y-2">
                <Label className="text-foreground flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Max Players: {maxPlayers}
                </Label>
                <div className="flex gap-2">
                  {[3, 4, 5, 6].map((num) => (
                    <button
                      key={num}
                      onClick={() => setMaxPlayers(num)}
                      className={`flex-1 py-2 rounded-md transition-all ${
                        maxPlayers === num
                          ? "bg-neon-magenta text-white"
                          : "bg-white/5 text-foreground hover:bg-white/10"
                      }`}
                      data-testid={`button-players-${num}`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Intensity Level */}
            <div className="space-y-3">
              <Label className="text-foreground flex items-center gap-2">
                <Flame className="w-4 h-4 text-neon-magenta" />
                Intensity: {intensityLabels[intensity - 1]}
              </Label>
              <Slider
                value={[intensity]}
                onValueChange={(v) => setIntensity(v[0])}
                min={1}
                max={4}
                step={1}
                className="py-2"
                data-testid="slider-intensity"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Mild</span>
                <span>Wild</span>
              </div>
            </div>

            {/* Safe Word Toggle */}
            <div className="flex items-center justify-between p-4 rounded-md bg-white/5">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-neon-cyan" />
                <div>
                  <p className="text-sm font-medium text-foreground">Safe Word</p>
                  <p className="text-xs text-muted-foreground">Enable instant pause</p>
                </div>
              </div>
              <Switch
                checked={safeWordEnabled}
                onCheckedChange={setSafeWordEnabled}
                data-testid="switch-safe-word"
              />
            </div>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-md bg-destructive/20 border border-destructive/30 text-sm text-destructive"
              >
                {error}
              </motion.div>
            )}

            {/* Create Button */}
            <NeonButton
              variant="magenta"
              size="lg"
              className="w-full"
              onClick={handleCreate}
              disabled={!playerName.trim() || isLoading}
              data-testid="button-create"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Room"
              )}
            </NeonButton>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
