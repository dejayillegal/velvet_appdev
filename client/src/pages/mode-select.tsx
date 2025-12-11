import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import { AnimatedBackground } from "@/components/layout/animated-background";
import { useGameStore } from "@/state/useGameStore";
import { useWebSocket } from "@/hooks/useWebSocket";
import type { GameMode } from "@shared/schema";
import { Heart, Users, PartyPopper, Wifi, WifiOff, Loader2 } from "lucide-react";

interface ModeOption {
  id: GameMode;
  category: "couples" | "friends" | "party";
  isOnline: boolean;
  title: string;
  description: string;
  playerCount: string;
  icon: typeof Heart;
}

const modes: ModeOption[] = [
  {
    id: "COUPLES_LOCAL",
    category: "couples",
    isOnline: false,
    title: "Couples Local",
    description: "Share a device, share the moment",
    playerCount: "2 players",
    icon: Heart,
  },
  {
    id: "COUPLES_REMOTE",
    category: "couples",
    isOnline: true,
    title: "Couples Remote",
    description: "Connect across any distance",
    playerCount: "2 players",
    icon: Heart,
  },
  {
    id: "FRIENDS_LOCAL",
    category: "friends",
    isOnline: false,
    title: "Friends Local",
    description: "Pass the phone, spill the secrets",
    playerCount: "3-6 players",
    icon: Users,
  },
  {
    id: "FRIENDS_ONLINE",
    category: "friends",
    isOnline: true,
    title: "Friends Online",
    description: "Virtual hangout, real confessions",
    playerCount: "3-6 players",
    icon: Users,
  },
  {
    id: "PARTY_LOCAL",
    category: "party",
    isOnline: false,
    title: "Party Local",
    description: "One screen, maximum chaos",
    playerCount: "3-6 players",
    icon: PartyPopper,
  },
  {
    id: "PARTY_ONLINE",
    category: "party",
    isOnline: true,
    title: "Party Online",
    description: "Remote party, no limits",
    playerCount: "3-6 players",
    icon: PartyPopper,
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function ModeSelect() {
  const [selectedMode, setSelectedMode] = useState<GameMode | null>(null);
  const [isStartingLocal, setIsStartingLocal] = useState(false);
  const [connectionReady, setConnectionReady] = useState(false);
  const [, navigate] = useLocation();
  const { connect, send, isConnected } = useWebSocket();
  const { room, setPlayerName, isConnected: storeConnected, setError, error } = useGameStore();

  const selectedModeData = modes.find(m => m.id === selectedMode);
  const isLocalMode = selectedModeData && !selectedModeData.isOnline;

  useEffect(() => {
    connect();
  }, [connect]);

  useEffect(() => {
    if (storeConnected) {
      setConnectionReady(true);
    }
  }, [storeConnected]);

  useEffect(() => {
    if (room && isStartingLocal) {
      navigate(`/lobby/${room.id}`);
    }
  }, [room, isStartingLocal, navigate]);

  const handleStartLocalGame = useCallback(async () => {
    if (!selectedMode || !isLocalMode) return;
    
    setIsStartingLocal(true);
    setError(null);
    
    if (!isConnected()) {
      connect();
      let attempts = 0;
      const checkConnection = setInterval(() => {
        attempts++;
        if (isConnected()) {
          clearInterval(checkConnection);
          sendCreateRoom();
        } else if (attempts > 20) {
          clearInterval(checkConnection);
          setIsStartingLocal(false);
          setError('Failed to connect to server. Please try again.');
        }
      }, 100);
    } else {
      sendCreateRoom();
    }
    
    function sendCreateRoom() {
      setPlayerName("Player 1");
      
      send({
        type: "ROOM_CREATE",
        payload: { 
          mode: selectedMode!, 
          playerName: "Player 1", 
          settings: {
            intensity: 2,
            boundaries: [],
            safeWordEnabled: true,
            maxPlayers: selectedMode!.includes("COUPLES") ? 2 : 4,
            isLocal: true,
          }
        },
      });
    }
  }, [selectedMode, isLocalMode, connect, send, setPlayerName, isConnected, setError]);

  const handleContinue = () => {
    if (!selectedMode) return;
    
    if (isLocalMode) {
      handleStartLocalGame();
    } else {
      navigate(`/room/create?mode=${selectedMode}`);
    }
  };

  const handleJoinRoom = () => {
    navigate("/room/join");
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      <AnimatedBackground />
      
      <div className="max-w-5xl mx-auto">
        <motion.div 
          className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-2">
            <span className="text-foreground">Choose Your </span>
            <span className="text-neon-magenta">Mode</span>
          </h1>
          <p className="text-muted-foreground">
            Select how you want to play tonight
          </p>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {modes.map((mode) => {
            const Icon = mode.icon;
            const isSelected = selectedMode === mode.id;
            
            return (
              <motion.div key={mode.id} variants={itemVariants}>
                <GlassCard
                  variant={isSelected ? "neon" : "default"}
                  className={`p-5 cursor-pointer transition-all duration-200 ${
                    isSelected ? "border-neon-magenta" : "hover:border-white/20"
                  }`}
                  onClick={() => setSelectedMode(mode.id)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  data-testid={`card-mode-${mode.id}`}
                >
                  <div 
                    className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-lg ${
                      mode.isOnline ? "bg-neon-magenta" : "bg-neon-cyan"
                    }`}
                  />
                  
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-md ${
                      mode.category === "couples" ? "bg-neon-magenta/20" :
                      mode.category === "friends" ? "bg-neon-cyan/20" :
                      "bg-neon-purple/20"
                    }`}>
                      <Icon className={`w-6 h-6 ${
                        mode.category === "couples" ? "text-neon-magenta" :
                        mode.category === "friends" ? "text-neon-cyan" :
                        "text-neon-purple"
                      }`} />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-foreground">{mode.title}</h3>
                        {mode.isOnline ? (
                          <Wifi className="w-4 h-4 text-neon-magenta" />
                        ) : (
                          <WifiOff className="w-4 h-4 text-neon-cyan" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{mode.description}</p>
                      <span className="text-xs text-muted-foreground/70">{mode.playerCount}</span>
                    </div>
                  </div>
                  
                  {isSelected && (
                    <motion.div
                      className="absolute top-3 right-3 w-3 h-3 rounded-full bg-neon-magenta"
                      layoutId="selection"
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  )}
                </GlassCard>
              </motion.div>
            );
          })}
        </motion.div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 rounded-md bg-destructive/20 border border-destructive/30 text-sm text-destructive text-center mb-4"
          >
            {error}
          </motion.div>
        )}

        <motion.div 
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <NeonButton
            variant="magenta"
            size="lg"
            disabled={!selectedMode || isStartingLocal}
            onClick={handleContinue}
            className="w-full sm:w-auto min-w-[200px]"
            data-testid="button-create-room"
          >
            {isStartingLocal ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                Starting...
              </>
            ) : isLocalMode ? (
              "Start Game"
            ) : (
              "Create Room"
            )}
          </NeonButton>
          
          {!isLocalMode && (
            <NeonButton
              variant="ghost"
              size="lg"
              onClick={handleJoinRoom}
              className="w-full sm:w-auto min-w-[200px]"
              data-testid="button-join-room"
            >
              Join Existing Room
            </NeonButton>
          )}
        </motion.div>
      </div>
    </div>
  );
}
