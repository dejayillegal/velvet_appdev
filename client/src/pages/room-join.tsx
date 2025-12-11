import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import { AnimatedBackground } from "@/components/layout/animated-background";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGameStore } from "@/state/useGameStore";
import { useWebSocket } from "@/hooks/useWebSocket";
import { ArrowLeft, Loader2 } from "lucide-react";

export default function RoomJoin() {
  const [, navigate] = useLocation();
  const [roomCode, setRoomCode] = useState("");
  const [playerName, setPlayerName] = useState("");

  const { room, isLoading, error, setPlayerName: storePlayerName, setLoading } = useGameStore();
  const { connect, send } = useWebSocket();

  useEffect(() => {
    connect();
  }, [connect]);

  useEffect(() => {
    if (room) {
      navigate(`/lobby/${room.id}`);
    }
  }, [room, navigate]);

  const handleJoin = () => {
    if (!roomCode.trim() || !playerName.trim()) return;

    storePlayerName(playerName);
    setLoading(true);

    send({
      type: "ROOM_JOIN",
      payload: { roomId: roomCode.toUpperCase(), playerName },
    });
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    setRoomCode(value);
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex items-center justify-center">
      <AnimatedBackground />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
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
            <h1 className="text-3xl font-bold text-foreground mb-2">Join Room</h1>
            <p className="text-muted-foreground">
              Enter the room code to join an existing game
            </p>
          </div>

          {/* Form */}
          <div className="space-y-6">
            {/* Room Code */}
            <div className="space-y-2">
              <Label htmlFor="roomCode" className="text-foreground">Room Code</Label>
              <Input
                id="roomCode"
                value={roomCode}
                onChange={handleCodeChange}
                placeholder="XXXXXX"
                className="bg-white/5 border-white/10 text-foreground text-center text-2xl tracking-[0.5em] font-mono uppercase placeholder:text-muted-foreground placeholder:tracking-normal placeholder:text-lg"
                maxLength={6}
                data-testid="input-room-code"
              />
            </div>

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

            {/* Join Button */}
            <NeonButton
              variant="cyan"
              size="lg"
              className="w-full"
              onClick={handleJoin}
              disabled={roomCode.length !== 6 || !playerName.trim() || isLoading}
              data-testid="button-join"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Joining...
                </>
              ) : (
                "Join Room"
              )}
            </NeonButton>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
