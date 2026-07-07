import type { GameResult } from '../types';

// Tela mostrada quando uma partida termina: pontuação, recorde e botões para
// jogar de novo ou voltar ao menu. É igual para todos os jogos.
interface ResultScreenProps {
  result: GameResult;
  best: number;
  isRecord: boolean;
  onPlayAgain: () => void;
  onExit: () => void;
}

export function ResultScreen({ result, best, isRecord, onPlayAgain, onExit }: ResultScreenProps) {
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <h3 className="text-2xl font-bold">Fim de jogo!</h3>

      {isRecord && (
        <p className="rounded-full bg-amber-400/20 px-4 py-1 font-semibold text-amber-300">
          🏆 Novo recorde!
        </p>
      )}

      <div className="rounded-2xl bg-slate-800/80 px-10 py-6">
        <p className="text-sm uppercase tracking-wide text-slate-400">Sua pontuação</p>
        <p className="text-5xl font-extrabold text-white">{result.score}</p>
        {result.detail && <p className="mt-1 text-slate-300">{result.detail}</p>}
      </div>

      <p className="text-slate-400">
        Recorde: <span className="font-semibold text-slate-200">{best}</span>
      </p>

      <div className="mt-2 flex gap-3">
        <button
          onClick={onPlayAgain}
          className="rounded-xl bg-indigo-500 px-6 py-2.5 font-semibold text-white transition hover:bg-indigo-400"
        >
          Jogar de novo
        </button>
        <button
          onClick={onExit}
          className="rounded-xl bg-slate-700 px-6 py-2.5 font-semibold text-slate-200 transition hover:bg-slate-600"
        >
          Menu
        </button>
      </div>
    </div>
  );
}
