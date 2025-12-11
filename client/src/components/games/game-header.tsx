import { useState } from "react";
import { motion } from "framer-motion";
import { GlassCard } from "@/components/ui/glass-card";
import { Button } from "@/components/ui/button";
import { useGameStore } from "@/state/useGameStore";
import { useWebSocket } from "@/hooks/useWebSocket";
import { GAMES } from "@shared/schema";
import { 
  Settings, 
  Users, 
  Timer, 
  AlertOctagon, 
  LogOut,
  ChevronDown
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function GameHeader() {
  const { room, playerId } = useGameStore();
  const { send } = useWebSocket();
  const [showPlayers, setShowPlayers] = useState(false);

  if (!room?.activeGame) return null;

  const game = GAMES.find(g => g.id === room.activeGame?.id);

  const handleSafeWord = () => {
    send({ type: "SAFE_WORD", payload: { roomId: room.id } });
  };

  const handleLeave = () => {
    send({ type: "ROOM_LEAVE", payload: { roomId: room.id } });
    window.location.href = "/mode";
  };

  return (
    <header className="h-20 px-4 flex items-center justify-between border-b border-white/10 bg-black/20 backdrop-blur-sm">
      {/* Left - Game Info */}
      <div className="flex items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground">{game?.name}</h1>
          <p className="text-sm text-muted-foreground">
            Round {room.activeGame.round} • {room.activeGame.phase}
          </p>
        </div>
      </div>

      {/* Center - Timer (if applicable) */}
      <div className="hidden md:flex items-center gap-2">
        {/* Placeholder for game-specific timer */}
      </div>

      {/* Right - Actions */}
      <div className="flex items-center gap-2">
        {/* Players Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2" data-testid="button-players-dropdown">
              <Users className="w-4 h-4" />
              <span>{room.players.length}</span>
              <ChevronDown className="w-3 h-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {room.players.map((player) => (
              <DropdownMenuItem key={player.id} className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  player.isConnected ? "bg-green-500" : "bg-red-500"
                }`} />
                <span>{player.name}</span>
                {player.id === playerId && (
                  <span className="text-xs text-muted-foreground ml-auto">(You)</span>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Safe Word Button */}
        {room.settings.safeWordEnabled && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSafeWord}
            className="text-destructive hover:text-destructive hover:bg-destructive/10"
            data-testid="button-safe-word"
          >
            <AlertOctagon className="w-4 h-4" />
          </Button>
        )}

        {/* Leave Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLeave}
          className="text-muted-foreground hover:text-foreground"
          data-testid="button-leave"
        >
          <LogOut className="w-4 h-4" />
        </Button>
      </div>
    </header>
  );
}
