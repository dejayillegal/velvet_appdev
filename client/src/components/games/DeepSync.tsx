import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../../store/gameStore';
import { useSocket } from '../../hooks/useSocket';
import { Button } from '@/components/ui/button';

export default function DeepSync() {
  const { gameState, playerId } = useGameStore();
  const socket = useSocket();
  const [myAnswer, setMyAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!gameState) {
    return (
      <div className="flex items-center justify-center h-full text-white" data-testid="deep-sync-loading">
        <div className="text-center">
          <div className="text-2xl font-bold mb-4">Loading Deep Sync Game...</div>
          <div className="text-white/70">Connecting to game server...</div>
        </div>
      </div>
    );
  }

  const handleSubmitAnswer = () => {
    if (!myAnswer.trim() || !gameState.currentCard) return;

    socket?.emit('GAME_ACTION', {
      gameId: gameState.id,
      action: 'SUBMIT_ANSWER',
      payload: { answer: myAnswer }
    });

    setSubmitted(true);
  };

  const handleReady = () => {
    socket?.emit('PLAYER_READY', { gameId: gameState.id });
  };

  const handleNextRound = () => {
    socket?.emit('NEXT_ROUND', { gameId: gameState.id });
    setMyAnswer('');
    setSubmitted(false);
  };

  const isResult = gameState.phase === 'ROUND_RESULT';
  const otherPlayer = gameState.players.find((p: any) => p.id !== playerId);
  const currentPlayer = gameState.players.find((p: any) => p.id === playerId);

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-purple-900 to-black p-8" data-testid="deep-sync-container">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-400 to-cyan-400 bg-clip-text text-transparent mb-2" data-testid="text-deep-sync-title">
          Deep Sync
        </h1>
        <p className="text-white/70">Round {gameState.round} of {gameState.maxRounds}</p>
        
        <div className="mt-4 flex items-center justify-center gap-2">
          <span className="text-sm text-white/50">Intensity Tier:</span>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map(tier => (
              <div
                key={tier}
                className={`w-3 h-3 rounded-full transition ${
                  tier <= (gameState.data.tier || 1)
                    ? 'bg-gradient-to-r from-pink-400 to-cyan-400'
                    : 'bg-white/20'
                }`}
                data-testid={`intensity-tier-${tier}`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {gameState.currentCard && !isResult && (
            <motion.div
              key={`card-${gameState.currentCard.id}`}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              transition={{ duration: 0.4 }}
              className="w-full max-w-2xl bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-12 text-center"
              data-testid="card-question-container"
            >
              <h2 className="text-3xl font-bold text-white mb-8" data-testid="text-card-prompt">
                {gameState.currentCard.prompt}
              </h2>
              
              <div className="text-sm text-white/50 mb-6">
                Answer privately. Your response will be revealed simultaneously with your partner's.
              </div>

              {gameState.phase === 'ROUND_START' ? (
                <Button
                  onClick={handleReady}
                  disabled={currentPlayer?.ready}
                  className="bg-gradient-to-r from-pink-500 to-cyan-500 text-white"
                  data-testid="button-ready"
                >
                  {currentPlayer?.ready ? 'Ready!' : 'I\'m Ready'}
                </Button>
              ) : (
                !submitted ? (
                  <div className="space-y-4">
                    <textarea
                      value={myAnswer}
                      onChange={(e) => setMyAnswer(e.target.value)}
                      placeholder="Type your honest answer..."
                      className="w-full h-24 px-4 py-3 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:border-cyan-400 resize-none"
                      data-testid="input-answer"
                    />
                    <Button
                      onClick={handleSubmitAnswer}
                      disabled={!myAnswer.trim()}
                      className="w-full bg-gradient-to-r from-pink-500 to-cyan-500 text-white"
                      data-testid="button-submit-answer"
                    >
                      Submit Answer
                    </Button>
                  </div>
                ) : (
                  <div className="text-center text-white/70" data-testid="text-waiting-for-partner">
                    Waiting for {otherPlayer?.name}...
                  </div>
                )
              )}
            </motion.div>
          )}

          {isResult && gameState.currentCard && (
            <motion.div
              key={`result-${gameState.currentCard.id}`}
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              transition={{ duration: 0.4 }}
              className="w-full max-w-4xl"
              data-testid="result-container"
            >
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-12 mb-8">
                <h2 className="text-3xl font-bold text-white mb-8 text-center" data-testid="text-result-title">
                  {gameState.currentCard.prompt}
                </h2>

                <div className="grid grid-cols-2 gap-8 mb-8">
                  <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                    <p className="text-sm text-white/50 mb-3">{currentPlayer?.name}</p>
                    <p className="text-white text-lg" data-testid={`text-answer-${currentPlayer?.id}`}>
                      {Array.from(gameState.data.answers as Map<string, string>).find(([pid]) => pid === playerId)?.[1] || 'No answer'}
                    </p>
                  </div>

                  <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                    <p className="text-sm text-white/50 mb-3">{otherPlayer?.name}</p>
                    <p className="text-white text-lg" data-testid={`text-answer-${otherPlayer?.id}`}>
                      {Array.from(gameState.data.answers as Map<string, string>).find(([pid]) => pid !== playerId)?.[1] || 'No answer'}
                    </p>
                  </div>
                </div>

                <div className="text-center mb-8">
                  <p className="text-white/70 mb-2">Sync Score</p>
                  <p className="text-5xl font-bold bg-gradient-to-r from-pink-400 to-cyan-400 bg-clip-text text-transparent" data-testid="text-sync-score">
                    {gameState.data.syncScores?.[gameState.round - 1] || 0}%
                  </p>
                </div>

                <div className="text-center mb-8">
                  <p className="text-white/70">Intimacy Meter</p>
                  <div className="mt-4 h-2 bg-white/20 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-pink-500 to-cyan-500"
                      style={{ width: `${Math.min(100, (gameState.data.intimacyMeter || 0) / 10)}%` }}
                      data-testid="intimacy-meter"
                    />
                  </div>
                </div>
              </div>

              <div className="text-center">
                {gameState.round < gameState.maxRounds ? (
                  <Button
                    onClick={handleNextRound}
                    className="bg-gradient-to-r from-pink-500 to-cyan-500 text-white"
                    data-testid="button-next-round"
                  >
                    Next Round
                  </Button>
                ) : (
                  <div className="bg-white/10 border border-white/20 rounded-3xl p-8">
                    <h3 className="text-2xl font-bold text-white mb-4" data-testid="text-game-over">Game Over!</h3>
                    <div className="space-y-3 text-white/70">
                      <p data-testid={`text-final-score-${currentPlayer?.id}`}>{currentPlayer?.name}: {currentPlayer?.score} points</p>
                      <p data-testid={`text-final-score-${otherPlayer?.id}`}>{otherPlayer?.name}: {otherPlayer?.score} points</p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-8 flex justify-between items-center text-white/70 text-sm">
        <div data-testid={`text-player-score-${currentPlayer?.id}`}>{currentPlayer?.name}: {currentPlayer?.score}</div>
        <div data-testid={`text-player-score-${otherPlayer?.id}`}>{otherPlayer?.name}: {otherPlayer?.score}</div>
      </div>
    </div>
  );
}
