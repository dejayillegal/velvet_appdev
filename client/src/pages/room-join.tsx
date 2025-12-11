import { useState, useEffect, useCallback } from "react";
import { useLocation, useSearch } from "wouter";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import { AnimatedBackground } from "@/components/layout/animated-background";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGameStore } from "@/state/useGameStore";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2, Clock } from "lucide-react";

export default function RoomJoin() {
  const [, navigate] = useLocation();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const urlRoomCode = params.get("code");
  const { toast } = useToast();
  
  const [roomCode, setRoomCode] = useState(urlRoomCode?.toUpperCase() || "");
  const [playerName, setPlayerName] = useState("");
  const [isJoining, setIsJoining] = useState(false);

  const { room, isLoading, error, setPlayerName: storePlayerName, setLoading, lastRoomCode, playerName: storedName, setError } = useGameStore();
  const { connect, send, isConnected } = useWebSocket();

  useEffect(() => {
    connect();
  }, [connect]);

  useEffect(() => {
    if (storedName) {
      setPlayerName(storedName);
    }
  }, [storedName]);

  useEffect(() => {
    if (urlRoomCode) {
      setRoomCode(urlRoomCode.toUpperCase());
    }
  }, [urlRoomCode]);

  useEffect(() => {
    if (room) {
      navigate(`/lobby/${room.id}`);
    }
  }, [room, navigate]);

  useEffect(() => {
    if (error && isJoining) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
      setIsJoining(false);
    }
  }, [error, isJoining, toast]);

  const handleJoin = useCallback(() => {
    if (!roomCode.trim() || !playerName.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter both room code and your name",
        variant: "destructive",
      });
      return;
    }

    setIsJoining(true);
    setError(null);
    storePlayerName(playerName);
    setLoading(true);

    if (!isConnected()) {
      connect();
      let attempts = 0;
      const checkConnection = setInterval(() => {
        attempts++;
        if (isConnected()) {
          clearInterval(checkConnection);
          send({
            type: "ROOM_JOIN",
            payload: { roomId: roomCode.toUpperCase(), playerName },
          });
        } else if (attempts > 20) {
          clearInterval(checkConnection);
          setIsJoining(false);
          setLoading(false);
          setError('Failed to connect to server. Please try again.');
        }
      }, 100);
    } else {
      send({
        type: "ROOM_JOIN",
        payload: { roomId: roomCode.toUpperCase(), playerName },
      });
    }
  }, [roomCode, playerName, connect, send, isConnected, storePlayerName, setLoading, setError, toast]);

  const handleJoinLastRoom = useCallback(() => {
    if (!lastRoomCode || !playerName.trim()) {
      if (!playerName.trim()) {
        toast({
          title: "Name Required",
          description: "Please enter your display name first",
          variant: "destructive",
        });
      }
      return;
    }
    
    setRoomCode(lastRoomCode);
    setIsJoining(true);
    setError(null);
    storePlayerName(playerName);
    setLoading(true);

    if (!isConnected()) {
      connect();
      let attempts = 0;
      const checkConnection = setInterval(() => {
        attempts++;
        if (isConnected()) {
          clearInterval(checkConnection);
          send({
            type: "ROOM_JOIN",
            payload: { roomId: lastRoomCode, playerName },
          });
        } else if (attempts > 20) {
          clearInterval(checkConnection);
          setIsJoining(false);
          setLoading(false);
          setError('Failed to connect to server. Please try again.');
        }
      }, 100);
    } else {
      send({
        type: "ROOM_JOIN",
        payload: { roomId: lastRoomCode, playerName },
      });
    }
  }, [lastRoomCode, playerName, connect, send, isConnected, storePlayerName, setLoading, setError, toast]);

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
          <button
            onClick={() => navigate("/mode")}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-6"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to modes</span>
          </button>

          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Join Room</h1>
            <p className="text-muted-foreground">
              Enter the room code to join an existing game
            </p>
          </div>

          <div className="space-y-6">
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

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 rounded-md bg-destructive/20 border border-destructive/30 text-sm text-destructive"
              >
                {error}
              </motion.div>
            )}

            <NeonButton
              variant="cyan"
              size="lg"
              className="w-full"
              onClick={handleJoin}
              disabled={roomCode.length !== 6 || !playerName.trim() || isLoading || isJoining}
              data-testid="button-join"
            >
              {isLoading || isJoining ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Joining...
                </>
              ) : (
                "Join Room"
              )}
            </NeonButton>

            {lastRoomCode && (
              <NeonButton
                variant="ghost"
                size="md"
                className="w-full"
                onClick={handleJoinLastRoom}
                disabled={!playerName.trim() || isLoading || isJoining}
                data-testid="button-join-last"
              >
                <Clock className="w-4 h-4 mr-2" />
                Join Last Room ({lastRoomCode})
              </NeonButton>
            )}
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
