import type { Game } from '../types';
import { GAMES, CATEGORY_INFO, CATEGORY_ORDER } from '../games/registry';
import { useProgress } from '../hooks/useProgress';

// Tela inicial: destaque do "Treino do Dia", atalho para a evolução e todos os
// jogos do registro agrupados por categoria. Clicar num card abre o jogo.
interface HomeProps {
  onSelectGame: (game: Game) => void;
  onOpenStats: () => void;
  onOpenGameDay: () => void;
  gameDayStreak: number;
  gameDayDoneToday: boolean;
}

export function Home({
  onSelectGame,
  onOpenStats,
  onOpenGameDay,
  gameDayStreak,
  gameDayDoneToday,
}: HomeProps) {
  const { getProgress } = useProgress();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <header className="mb-6 text-center">
        <h1 className="text-3xl font-extrabold sm:text-4xl">🧠 Mente Ativa</h1>
        <p className="mt-2 text-slate-400">
          Exercícios rápidos para treinar o seu cérebro todos os dias.
        </p>
      </header>

      {/* Destaque: Treino do Dia (sequência diária) + atalho para evolução. */}
      <section className="mb-8 grid gap-3 sm:grid-cols-3">
        <button
          onClick={onOpenGameDay}
          className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-orange-500 to-rose-500 p-5 text-left transition hover:brightness-110 sm:col-span-2"
        >
          <span className="text-sm font-medium text-orange-100">
            {gameDayDoneToday ? '✅ Concluído hoje — jogue de novo se quiser' : '🔥 Treino do Dia'}
          </span>
          <span className="mt-2 text-2xl font-extrabold text-white">
            {gameDayDoneToday ? 'Bom trabalho!' : 'Comece o treino de hoje'}
          </span>
          <span className="mt-1 text-sm text-orange-100">
            {gameDayStreak > 0
              ? `🔥 ${gameDayStreak} ${gameDayStreak === 1 ? 'dia seguido' : 'dias seguidos'}`
              : '3 jogos de domínios variados'}
          </span>
        </button>

        <button
          onClick={onOpenStats}
          className="flex flex-col justify-center rounded-2xl bg-slate-800/80 p-5 text-left ring-2 ring-transparent transition hover:bg-slate-800 hover:ring-indigo-400"
        >
          <span className="text-3xl">📊</span>
          <span className="mt-2 text-lg font-bold text-white">Minha Evolução</span>
          <span className="mt-1 text-sm text-slate-400">Veja seu progresso</span>
        </button>
      </section>

      {CATEGORY_ORDER.map((category) => {
        const games = GAMES.filter((g) => g.category === category);
        if (games.length === 0) return null;
        const info = CATEGORY_INFO[category];

        return (
          <section key={category} className="mb-8">
            <div className="mb-3 flex items-center gap-2">
              <span className={`h-3 w-3 rounded-full ${info.accent}`} />
              <h2 className="text-lg font-semibold text-slate-200">{info.label}</h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {games.map((game) => {
                const { best, plays } = getProgress(game.id);
                return (
                  <button
                    key={game.id}
                    onClick={() => onSelectGame(game)}
                    className={`flex flex-col rounded-2xl bg-slate-800/80 p-5 text-left ring-2 ring-transparent transition hover:bg-slate-800 ${info.ring}`}
                  >
                    <span className="text-3xl">{game.emoji}</span>
                    <span className="mt-2 text-lg font-bold text-white">{game.title}</span>
                    <span className="mt-1 text-sm text-slate-400">{game.description}</span>
                    <span className="mt-3 text-xs text-slate-500">
                      {plays > 0 ? `Recorde: ${best} · ${plays} partidas` : 'Ainda não jogado'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}

      <footer className="mt-10 text-center text-xs text-slate-600">
        Seu progresso fica salvo apenas neste navegador.
      </footer>
    </div>
  );
}
