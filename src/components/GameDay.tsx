import { useState } from 'react';
import type { Game, GameResult } from '../types';
import { GameShell } from './GameShell';

// O "Treino do Dia": joga uma sequência fixa de jogos (de domínios variados),
// um após o outro, e mostra um resumo no final. Mantém o foco em um treino
// curto e completo por dia — bom para criar o hábito.
interface GameDayProps {
  games: Game[];
  streak: number; // sequência de dias (atualizada depois de concluir)
  onGameFinish: (game: Game, result: GameResult) => void; // grava cada partida
  onComplete: () => void; // marca o dia como concluído
  onExit: () => void;
}

export function GameDay({ games, streak, onGameFinish, onComplete, onExit }: GameDayProps) {
  const [index, setIndex] = useState(0);
  const [resultados, setResultados] = useState<{ game: Game; result: GameResult }[]>([]);

  const concluido = index >= games.length;

  function aoTerminarJogo(result: GameResult) {
    const game = games[index];
    onGameFinish(game, result);
    setResultados((r) => [...r, { game, result }]);

    if (index + 1 >= games.length) {
      onComplete(); // último jogo: fecha o treino do dia
      setIndex(games.length);
    } else {
      setIndex(index + 1);
    }
  }

  // Resumo final do treino.
  if (concluido) {
    return (
      <GameShell title="Treino do Dia" emoji="🔥" onExit={onExit}>
        <div className="flex w-full max-w-md flex-col items-center gap-5 text-center">
          <h3 className="text-2xl font-bold">Treino concluído! 🎉</h3>
          <p className="rounded-full bg-orange-400/20 px-5 py-1.5 text-lg font-semibold text-orange-300">
            🔥 {streak} {streak === 1 ? 'dia seguido' : 'dias seguidos'}
          </p>

          <div className="w-full space-y-2">
            {resultados.map(({ game, result }, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-xl bg-slate-800/80 px-4 py-3"
              >
                <span className="text-slate-300">
                  {game.emoji} {game.title}
                </span>
                <span className="font-bold text-white">{result.score}</span>
              </div>
            ))}
          </div>

          <p className="text-sm text-slate-400">Volte amanhã para manter a sequência!</p>
          <button
            onClick={onExit}
            className="rounded-xl bg-indigo-500 px-6 py-2.5 font-semibold text-white transition hover:bg-indigo-400"
          >
            Concluir
          </button>
        </div>
      </GameShell>
    );
  }

  const jogoAtual = games[index];
  const GameComponent = jogoAtual.Component;

  return (
    <GameShell title="Treino do Dia" emoji="🔥" onExit={onExit}>
      <div className="flex w-full flex-col items-center gap-5">
        {/* Barra de progresso do treino do dia */}
        <div className="w-full max-w-md">
          <div className="mb-1 flex justify-between text-xs text-slate-400">
            <span>
              Jogo {index + 1} de {games.length}
            </span>
            <span>
              {jogoAtual.emoji} {jogoAtual.title}
            </span>
          </div>
          <div className="flex gap-1">
            {games.map((g, i) => (
              <div
                key={g.id}
                className={`h-1.5 flex-1 rounded-full ${i <= index ? 'bg-orange-400' : 'bg-slate-700'}`}
              />
            ))}
          </div>
        </div>

        {/* O jogo atual. `key` reinicia o componente a cada jogo da sequência. */}
        <GameComponent key={index} onFinish={aoTerminarJogo} />
      </div>
    </GameShell>
  );
}
