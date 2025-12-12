import { useLocation } from 'wouter';
import { useGameStore } from '../store/gameStore';
import { useSocket } from '../hooks/useSocket';
import { useEffect, useState } from 'react';
import DeepSync from '../components/games/DeepSync';
import { Button } from '@/components/ui/button';

export default function GameView() {
  const [location, setLocation] = useLocation();
  const { gameState, playerId } = useGameStore();
  const socket = useSocket();
  const [selectedGame, setSelectedGame] = useState<string | null>(null);

  useEffect(() => {
    if (!socket || !gameState) return;

    if (selectedGame === 'deepSync' && gameState.type === 'deepSync') {
      console.log('✅ Deep Sync game loaded');
    }
  }, [socket, gameState, selectedGame]);

  const handleSelectGame = (gameType: string) => {
    setSelectedGame(gameType);
    socket?.emit('GAME_SELECT', { gameType });
  };

  if (!gameState) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 to-black flex items-center justify-center p-4" data-testid="game-view-loading">
        <div className="max-w-2xl w-full text-center">
          <h1 className="text-4xl font-bold text-white mb-8">Velvet Room</h1>
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-12">
            <p className="text-white/70 mb-8">Select a game to begin</p>
            <div className="space-y-4">
              <Button
                onClick={() => handleSelectGame('deepSync')}
                className="w-full bg-gradient-to-r from-pink-500 to-cyan-500 text-white"
                data-testid="button-select-deep-sync"
              >
                Deep Sync
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (gameState.type === 'deepSync') {
    return <DeepSync />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 to-black flex items-center justify-center" data-testid="game-view-unsupported">
      <div className="text-center text-white">
        <h1 className="text-3xl font-bold mb-4">Game Type Not Supported</h1>
        <Button
          onClick={() => setLocation('/')}
          className="bg-gradient-to-r from-pink-500 to-cyan-500 text-white"
          data-testid="button-back-to-home"
        >
          Back to Home
        </Button>
      </div>
    </div>
  );
}
