import { useState } from 'react';
import type { Game, GameResult } from './types';
import { Home } from './components/Home';
import { GameShell } from './components/GameShell';
import { ResultScreen } from './components/ResultScreen';
import { Stats } from './components/Stats';
import { GameDay } from './components/GameDay';
import { useProgress } from './hooks/useProgress';
import { useGameDay } from './hooks/useGameDay';
import { todaysGames } from './lib/gameday';
import { GAMES } from './games/registry';

// Telas possíveis do app:
// - 'home'    : menu inicial
// - 'playing' : jogando um jogo avulso
// - 'result'  : resultado de um jogo avulso
// - 'stats'   : tela "Minha Evolução"
// - 'gameday' : sequência "Treino do Dia"
type View = 'home' | 'playing' | 'result' | 'stats' | 'gameday';

export default function App() {
  const [view, setView] = useState<View>('home');
  const [currentGame, setCurrentGame] = useState<Game | null>(null);
  const [lastResult, setLastResult] = useState<GameResult | null>(null);
  const [wasRecord, setWasRecord] = useState(false);
  // Contador de tentativas: muda a cada nova partida para reiniciar o jogo
  // (via prop `key`) sem depender de valores instáveis como Date.now().
  const [attempt, setAttempt] = useState(0);

  const { getProgress, registerResult } = useProgress();
  const gameDay = useGameDay();

  // Usuário escolheu um jogo avulso na home.
  function handleSelectGame(game: Game) {
    setCurrentGame(game);
    setAttempt((n) => n + 1);
    setView('playing');
  }

  // "Jogar de novo": nova partida do mesmo jogo.
  function playAgain() {
    setAttempt((n) => n + 1);
    setView('playing');
  }

  // Jogo avulso terminou.
  function handleFinish(result: GameResult) {
    if (!currentGame) return;
    const { isRecord } = registerResult(currentGame.id, currentGame.category, result.score);
    setLastResult(result);
    setWasRecord(isRecord);
    setView('result');
  }

  function goHome() {
    setView('home');
    setCurrentGame(null);
    setLastResult(null);
  }

  // --- Tela: Minha Evolução ---
  if (view === 'stats') {
    return <Stats onExit={goHome} />;
  }

  // --- Tela: Treino do Dia ---
  if (view === 'gameday') {
    return (
      <GameDay
        games={todaysGames(GAMES)}
        streak={gameDay.streak}
        onGameFinish={(game, result) => registerResult(game.id, game.category, result.score)}
        onComplete={gameDay.completeToday}
        onExit={goHome}
      />
    );
  }

  // --- Tela: resultado de jogo avulso ---
  if (view === 'result' && currentGame && lastResult) {
    return (
      <GameShell title={currentGame.title} emoji={currentGame.emoji} onExit={goHome}>
        <ResultScreen
          result={lastResult}
          best={getProgress(currentGame.id).best}
          isRecord={wasRecord}
          onPlayAgain={playAgain}
          onExit={goHome}
        />
      </GameShell>
    );
  }

  // --- Tela: jogando jogo avulso ---
  if (view === 'playing' && currentGame) {
    const GameComponent = currentGame.Component;
    return (
      <GameShell title={currentGame.title} emoji={currentGame.emoji} onExit={goHome}>
        {/* `key` muda a cada tentativa, reiniciando o jogo ao "Jogar de novo". */}
        <GameComponent key={attempt} onFinish={handleFinish} />
      </GameShell>
    );
  }

  // --- Tela inicial (padrão) ---
  return (
    <Home
      onSelectGame={handleSelectGame}
      onOpenStats={() => setView('stats')}
      onOpenGameDay={() => setView('gameday')}
      gameDayStreak={gameDay.streak}
      gameDayDoneToday={gameDay.isTodayComplete}
    />
  );
}
