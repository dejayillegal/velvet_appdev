import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import { AnimatedBackground } from "@/components/layout/animated-background";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useGameStore, useIsHost } from "@/state/useGameStore";
import { useWebSocket } from "@/hooks/useWebSocket";
import { GAMES, type GameType, type GameInfo } from "@shared/schema";
import { 
  Copy, 
  Check, 
  Users, 
  Crown, 
  Wifi, 
  WifiOff,
  Heart,
  Flame,
  Shuffle,
  Theater,
  Grid3X3,
  Wine,
  Send,
  Play,
  Loader2,
  Link2
} from "lucide-react";

const gameIcons: Record<string, typeof Heart> = {
  heart: Heart,
  flame: Flame,
  shuffle: Shuffle,
  theater: Theater,
  grid: Grid3X3,
  glass: Wine,
};

export default function Lobby() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [copied, setCopied] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [selectedGame, setSelectedGame] = useState<GameType | null>(null);

  const { room, playerId, isLoading } = useGameStore();
  const { send, connect } = useWebSocket();
  const isHost = useIsHost();

  useEffect(() => {
    connect();
  }, [connect]);

  useEffect(() => {
    if (room?.activeGame) {
      navigate(`/game/${room.id}`);
    }
  }, [room?.activeGame, room?.id, navigate]);

  const handleCopyCode = async () => {
    if (!room) return;
    await navigator.clipboard.writeText(room.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyLink = async () => {
    if (!room) return;
    const url = `${window.location.origin}/room/join?code=${room.id}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReady = () => {
    if (!room) return;
    send({ type: "PLAYER_READY", payload: { roomId: room.id } });
  };

  const handleSelectGame = (gameId: GameType) => {
    if (!isHost || !room) return;
    setSelectedGame(gameId);
    send({ type: "GAME_SELECT", payload: { roomId: room.id, gameId } });
  };

  const handleStartGame = () => {
    if (!isHost || !room || !selectedGame) return;
    send({ type: "GAME_START", payload: { roomId: room.id } });
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || !room) return;
    send({ type: "CHAT_MESSAGE", payload: { roomId: room.id, message: chatMessage } });
    setChatMessage("");
  };

  const currentPlayer = room?.players.find(p => p.id === playerId);
  const allReady = room?.players.every(p => p.isReady) ?? false;
  const availableGames = GAMES.filter(g => room?.mode && g.modes.includes(room.mode));
  
  // Sync selected game from server state
  useEffect(() => {
    if (room?.selectedGameId && room.selectedGameId !== selectedGame) {
      setSelectedGame(room.selectedGameId);
    }
  }, [room?.selectedGameId, selectedGame]);

  if (!room) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <AnimatedBackground />
        <Loader2 className="w-8 h-8 animate-spin text-neon-magenta" />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4">
      <AnimatedBackground />

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4 h-[calc(100vh-2rem)]">
        {/* Sidebar - Players & Chat */}
        <div className="flex flex-col gap-4">
          {/* Room Code */}
          <GlassCard className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Room Code</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleCopyCode}
                  className="p-2 hover:bg-white/10 rounded transition-colors"
                  data-testid="button-copy-code"
                  title="Copy code"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-neon-cyan" />
                  ) : (
                    <Copy className="w-4 h-4 text-muted-foreground" />
                  )}
                </button>
                <button
                  onClick={handleCopyLink}
                  className="p-2 hover:bg-white/10 rounded transition-colors"
                  data-testid="button-copy-link"
                  title="Copy invite link"
                >
                  <Link2 className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
            </div>
            <p className="text-2xl font-mono font-bold text-center tracking-widest text-foreground">
              {room.id}
            </p>
            <div className="flex items-center justify-center gap-2 mt-2 text-xs text-muted-foreground">
              {room.settings.isLocal ? (
                <>
                  <WifiOff className="w-3 h-3" />
                  <span>Local Mode</span>
                </>
              ) : (
                <>
                  <Wifi className="w-3 h-3" />
                  <span>Online Mode</span>
                </>
              )}
            </div>
          </GlassCard>

          {/* Players List */}
          <GlassCard className="p-4 flex-1 flex flex-col min-h-0">
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-4 h-4 text-neon-magenta" />
              <span className="text-sm font-medium text-foreground">
                Players ({room.players.length}/{room.settings.maxPlayers})
              </span>
            </div>
            
            <ScrollArea className="flex-1">
              <div className="space-y-2">
                {room.players.map((player) => (
                  <motion.div
                    key={player.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`flex items-center gap-3 p-3 rounded-md transition-colors ${
                      player.isReady ? "bg-neon-cyan/10" : "bg-white/5"
                    }`}
                    data-testid={`player-${player.id}`}
                  >
                    {/* Avatar */}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                      player.isReady 
                        ? "bg-neon-cyan text-black" 
                        : "bg-white/10 text-foreground"
                    }`}>
                      {player.name.charAt(0).toUpperCase()}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground truncate">
                          {player.name}
                        </span>
                        {player.isHost && (
                          <Crown className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                        )}
                      </div>
                      <span className={`text-xs ${
                        player.isReady ? "text-neon-cyan" : "text-muted-foreground"
                      }`}>
                        {player.isReady ? "Ready" : "Waiting..."}
                      </span>
                    </div>
                    
                    {/* Connection indicator */}
                    <div className={`w-2 h-2 rounded-full ${
                      player.isConnected ? "bg-green-500" : "bg-red-500"
                    }`} />
                  </motion.div>
                ))}
              </div>
            </ScrollArea>
            
            {/* Ready Button */}
            {!currentPlayer?.isReady && (
              <NeonButton
                variant="cyan"
                size="md"
                className="mt-3 w-full"
                onClick={handleReady}
                data-testid="button-ready"
              >
                I'm Ready
              </NeonButton>
            )}
          </GlassCard>

          {/* Chat */}
          <GlassCard className="p-4 h-[200px] flex flex-col">
            <ScrollArea className="flex-1 mb-2">
              <div className="space-y-2 pr-2">
                {room.chat.map((msg) => (
                  <div key={msg.id} className="text-sm">
                    <span className="font-medium text-neon-magenta">{msg.playerName}: </span>
                    <span className="text-foreground">{msg.message}</span>
                  </div>
                ))}
                {room.chat.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-4">
                    No messages yet
                  </p>
                )}
              </div>
            </ScrollArea>
            
            <form onSubmit={handleSendChat} className="flex gap-2">
              <Input
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                placeholder="Type a message..."
                className="bg-white/5 border-white/10 text-sm"
                data-testid="input-chat"
              />
              <Button type="submit" size="icon" variant="ghost" data-testid="button-send-chat">
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </GlassCard>
        </div>

        {/* Main Area - Game Selection */}
        <GlassCard className="p-6 flex flex-col">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-foreground mb-2">Select a Game</h2>
            <p className="text-muted-foreground">
              {isHost 
                ? "Choose a game to play with your group" 
                : "Waiting for the host to select a game..."}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 flex-1 overflow-auto">
            {availableGames.map((game) => {
              const Icon = gameIcons[game.icon] || Heart;
              const isSelected = selectedGame === game.id;
              
              return (
                <motion.div
                  key={game.id}
                  whileHover={isHost ? { scale: 1.02 } : {}}
                  whileTap={isHost ? { scale: 0.98 } : {}}
                >
                  <GlassCard
                    variant={isSelected ? "neon" : "default"}
                    className={`p-5 h-full cursor-pointer transition-all ${
                      isHost ? "hover:border-white/20" : "opacity-70 cursor-default"
                    } ${isSelected ? "border-neon-magenta" : ""}`}
                    onClick={() => isHost && handleSelectGame(game.id)}
                    data-testid={`card-game-${game.id}`}
                  >
                    <div className="flex items-start gap-4 mb-3">
                      <div className="p-3 rounded-md bg-neon-magenta/20">
                        <Icon className="w-6 h-6 text-neon-magenta" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground">{game.name}</h3>
                        <p className="text-xs text-muted-foreground">
                          {game.minPlayers}-{game.maxPlayers} players
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{game.description}</p>
                    
                    {isSelected && (
                      <motion.div
                        className="absolute top-3 right-3 w-3 h-3 rounded-full bg-neon-magenta"
                        layoutId="game-selection"
                      />
                    )}
                  </GlassCard>
                </motion.div>
              );
            })}
          </div>

          {/* Start Game Button */}
          {isHost && (
            <div className="mt-6 flex justify-center">
              <NeonButton
                variant="magenta"
                size="lg"
                disabled={!selectedGame || !allReady || room.players.length < 2}
                onClick={handleStartGame}
                className="min-w-[200px]"
                data-testid="button-start-game"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Play className="w-5 h-5" />
                    Start Game
                  </>
                )}
              </NeonButton>
            </div>
          )}
          
          {!allReady && room.players.length >= 2 && (
            <p className="text-center text-sm text-muted-foreground mt-2">
              Waiting for all players to be ready...
            </p>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
