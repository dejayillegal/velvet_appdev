import { useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useGameStore } from "@/state/useGameStore";
import { useWebSocket } from "@/hooks/useWebSocket";
import { AnimatedBackground } from "@/components/layout/animated-background";
import { DeepSyncGame } from "@/components/games/deep-sync";
import { RemoteHeatwaveGame } from "@/components/games/remote-heatwave";
import { DirtyConfessionGame } from "@/components/games/dirty-confession";
import { KinkyCharadesGame } from "@/components/games/kinky-charades";
import { NaughtyLadderGame } from "@/components/games/naughty-ladder";
import { BlushOrDrinkGame } from "@/components/games/blush-or-drink";
import { SafeWordOverlay } from "@/components/games/safe-word-overlay";
import { GameHeader } from "@/components/games/game-header";
import { Loader2 } from "lucide-react";

export default function GameView() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { room } = useGameStore();
  const { connect } = useWebSocket();

  useEffect(() => {
    connect();
  }, [connect]);

  useEffect(() => {
    if (!room?.activeGame) {
      navigate(`/lobby/${id}`);
    }
  }, [room?.activeGame, id, navigate]);

  if (!room || !room.activeGame) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <AnimatedBackground />
        <Loader2 className="w-8 h-8 animate-spin text-neon-magenta" />
      </div>
    );
  }

  const renderGame = () => {
    switch (room.activeGame?.state.type) {
      case "DEEP_SYNC":
        return <DeepSyncGame />;
      case "REMOTE_HEATWAVE":
        return <RemoteHeatwaveGame />;
      case "DIRTY_CONFESSION":
        return <DirtyConfessionGame />;
      case "KINKY_CHARADES":
        return <KinkyCharadesGame />;
      case "NAUGHTY_LADDER":
        return <NaughtyLadderGame />;
      case "BLUSH_OR_DRINK":
        return <BlushOrDrinkGame />;
      default:
        return (
          <div className="text-center text-muted-foreground">
            Unknown game type
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AnimatedBackground />
      
      {/* Game Header */}
      <GameHeader />
      
      {/* Main Game Area */}
      <main className="flex-1 p-4 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={room.activeGame.state.type}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="h-full"
          >
            {renderGame()}
          </motion.div>
        </AnimatePresence>
      </main>
      
      {/* Safe Word Overlay */}
      {room.safeWordTriggered && <SafeWordOverlay />}
    </div>
  );
}
