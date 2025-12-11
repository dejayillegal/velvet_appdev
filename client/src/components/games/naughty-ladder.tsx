import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlassCard } from "@/components/ui/glass-card";
import { NeonButton } from "@/components/ui/neon-button";
import { useGameStore } from "@/state/useGameStore";
import { useWebSocket } from "@/hooks/useWebSocket";
import type { NaughtyLadderState } from "@shared/schema";
import { Dice1, Dice2, Dice3, Dice4, Dice5, Dice6, ArrowUp, ArrowDown } from "lucide-react";

const BOARD_SIZE = 40;
const ZONES = [
  { name: "Safe", range: [1, 10], color: "zone-safe" },
  { name: "Flirty", range: [11, 20], color: "zone-flirty" },
  { name: "Spicy", range: [21, 30], color: "zone-spicy" },
  { name: "Wild", range: [31, 40], color: "zone-wild" },
];

const DiceIcons = [null, Dice1, Dice2, Dice3, Dice4, Dice5, Dice6];

export function NaughtyLadderGame() {
  const { room, playerId } = useGameStore();
  const { send } = useWebSocket();
  const [isRolling, setIsRolling] = useState(false);
  const [displayDice, setDisplayDice] = useState(1);

  const gameState = room?.activeGame?.state as { type: "NAUGHTY_LADDER"; data: NaughtyLadderState } | undefined;
  const data = gameState?.data;
  const phase = room?.activeGame?.phase;

  const isMyTurn = data?.currentPlayer === playerId;
  const currentPlayerName = room?.players.find(p => p.id === data?.currentPlayer)?.name;

  const handleRollDice = () => {
    if (!room || !isMyTurn || isRolling) return;
    
    setIsRolling(true);
    
    // Animate dice rolling
    const rollInterval = setInterval(() => {
      setDisplayDice(Math.floor(Math.random() * 6) + 1);
    }, 100);

    setTimeout(() => {
      clearInterval(rollInterval);
      setIsRolling(false);
      send({
        type: "ROUND_ACTION",
        payload: { roomId: room.id, action: { type: "ROLL_DICE" } },
      });
    }, 1000);
  };

  const getZoneForPosition = (position: number) => {
    return ZONES.find(z => position >= z.range[0] && position <= z.range[1]);
  };

  const getPositionStyle = (position: number) => {
    // Create a winding path layout
    const row = Math.floor((position - 1) / 10);
    const col = (row % 2 === 0) 
      ? (position - 1) % 10 
      : 9 - ((position - 1) % 10);
    
    return {
      left: `${col * 10 + 5}%`,
      bottom: `${row * 22 + 10}%`,
    };
  };

  const DiceIcon = DiceIcons[data?.diceValue || displayDice] || Dice1;

  return (
    <div className="h-full flex flex-col lg:flex-row items-center gap-6 max-w-6xl mx-auto p-4">
      {/* Board */}
      <div className="flex-1 relative w-full aspect-[4/3] max-w-3xl">
        <GlassCard className="w-full h-full p-4 overflow-hidden">
          {/* Zone Labels */}
          <div className="absolute left-2 top-0 bottom-0 flex flex-col justify-around text-xs">
            {[...ZONES].reverse().map((zone) => (
              <div key={zone.name} className={`text-${zone.color} font-medium`}>
                {zone.name}
              </div>
            ))}
          </div>

          {/* Board Tiles */}
          <div className="relative w-full h-full ml-12">
            {Array.from({ length: BOARD_SIZE }, (_, i) => {
              const position = i + 1;
              const zone = getZoneForPosition(position);
              const style = getPositionStyle(position);
              const isLadderStart = data?.ladders.some(l => l.from === position);
              const isSnakeStart = data?.snakes.some(s => s.from === position);

              return (
                <motion.div
                  key={position}
                  className={`absolute w-[8%] aspect-square rounded-md flex items-center justify-center text-xs font-bold border ${
                    zone?.color === "zone-safe" ? "bg-zone-safe/30 border-zone-safe/50" :
                    zone?.color === "zone-flirty" ? "bg-zone-flirty/30 border-zone-flirty/50" :
                    zone?.color === "zone-spicy" ? "bg-zone-spicy/30 border-zone-spicy/50" :
                    "bg-zone-wild/30 border-zone-wild/50"
                  }`}
                  style={style}
                  whileHover={{ scale: 1.1, zIndex: 10 }}
                >
                  {position}
                  {isLadderStart && (
                    <ArrowUp className="absolute -top-1 -right-1 w-3 h-3 text-neon-cyan" />
                  )}
                  {isSnakeStart && (
                    <ArrowDown className="absolute -top-1 -right-1 w-3 h-3 text-destructive" />
                  )}
                </motion.div>
              );
            })}

            {/* Player Tokens */}
            {room?.players.map((player, index) => {
              const position = data?.playerPositions[player.id] || 0;
              if (position === 0) return null;
              
              const style = getPositionStyle(position);
              const colors = [
                "bg-neon-magenta",
                "bg-neon-cyan", 
                "bg-neon-purple",
                "bg-yellow-500",
                "bg-green-500",
                "bg-orange-500"
              ];

              return (
                <motion.div
                  key={player.id}
                  className={`absolute w-[6%] aspect-square rounded-full ${colors[index]} shadow-lg z-20 flex items-center justify-center text-xs font-bold text-white`}
                  style={{
                    ...style,
                    transform: `translate(${index * 4}px, ${index * -4}px)`,
                  }}
                  animate={{
                    left: style.left,
                    bottom: style.bottom,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 100,
                    damping: 15,
                    duration: 1.2,
                  }}
                >
                  {player.name.charAt(0)}
                </motion.div>
              );
            })}
          </div>
        </GlassCard>
      </div>

      {/* Controls & Info */}
      <div className="w-full lg:w-72 space-y-4">
        {/* Current Turn */}
        <GlassCard className="p-4 text-center">
          <p className="text-sm text-muted-foreground mb-1">Current Turn</p>
          <p className="text-lg font-bold text-foreground">
            {currentPlayerName || "Waiting..."}
          </p>
        </GlassCard>

        {/* Dice */}
        <GlassCard className="p-6 text-center">
          <motion.div
            className="w-20 h-20 mx-auto mb-4 flex items-center justify-center"
            animate={isRolling ? { 
              rotateX: [0, 360, 720],
              rotateY: [0, 360, 720],
            } : {}}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <DiceIcon className="w-16 h-16 text-foreground" />
          </motion.div>
          
          {data?.diceValue && !isRolling && (
            <p className="text-2xl font-bold text-neon-magenta mb-4">
              Rolled: {data.diceValue}
            </p>
          )}

          <NeonButton
            variant="magenta"
            size="lg"
            className="w-full"
            onClick={handleRollDice}
            disabled={!isMyTurn || isRolling}
            data-testid="button-roll-dice"
          >
            {isRolling ? "Rolling..." : isMyTurn ? "Roll Dice" : "Not Your Turn"}
          </NeonButton>
        </GlassCard>

        {/* Current Card */}
        {data?.currentCard && (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <GlassCard variant="neon" className="p-4">
              <div className="text-xs text-neon-magenta uppercase tracking-wider mb-2">
                {data.currentCard.zone} Zone Card
              </div>
              <p className="text-foreground">{data.currentCard.prompt}</p>
            </GlassCard>
          </motion.div>
        )}

        {/* Player Positions */}
        <GlassCard className="p-4">
          <h3 className="text-sm font-medium text-foreground mb-3">Positions</h3>
          <div className="space-y-2">
            {room?.players.map((player) => {
              const position = data?.playerPositions[player.id] || 0;
              const zone = getZoneForPosition(position);
              return (
                <div key={player.id} className="flex items-center justify-between text-sm">
                  <span className="text-foreground">{player.name}</span>
                  <span className={`font-mono ${
                    zone?.color === "zone-safe" ? "text-zone-safe" :
                    zone?.color === "zone-flirty" ? "text-zone-flirty" :
                    zone?.color === "zone-spicy" ? "text-zone-spicy" :
                    "text-zone-wild"
                  }`}>
                    {position}/40
                  </span>
                </div>
              );
            })}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
