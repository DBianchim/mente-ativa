import { useProgress } from '../hooks/useProgress';
import {
  currentStreak,
  gamesPerDay,
  longestStreak,
  playsByCategory,
  trainedDays,
} from '../lib/stats';
import { CATEGORY_INFO, CATEGORY_ORDER, GAMES } from '../games/registry';

// Tela "Minha Evolução": mostra constância (streak), atividade por dia e
// progresso por domínio cognitivo, tudo a partir do histórico de partidas.
interface StatsProps {
  onExit: () => void;
}

// Cartão simples de número grande + rótulo.
function Card({ valor, rotulo }: { valor: string | number; rotulo: string }) {
  return (
    <div className="rounded-2xl bg-slate-800/80 px-4 py-4 text-center">
      <div className="text-3xl font-extrabold text-white">{valor}</div>
      <div className="mt-1 text-xs text-slate-400">{rotulo}</div>
    </div>
  );
}

export function Stats({ onExit }: StatsProps) {
  const { history, getProgress } = useProgress();

  const dias = trainedDays(history);
  const streak = currentStreak(dias);
  const recordeStreak = longestStreak(dias);
  const porDia = gamesPerDay(history, 14);
  const maxDia = Math.max(1, ...porDia.map((d) => d.count));
  const porCategoria = playsByCategory(history);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">📊 Minha Evolução</h1>
        <button
          onClick={onExit}
          className="rounded-lg bg-slate-700 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:bg-slate-600"
        >
          ← Voltar
        </button>
      </header>

      {history.length === 0 ? (
        <p className="rounded-2xl bg-slate-800/80 p-6 text-center text-slate-400">
          Você ainda não jogou nada. Faça alguns treinos e volte aqui para ver sua evolução! 💪
        </p>
      ) : (
        <>
          {/* Números principais */}
          <section className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Card valor={`${streak}🔥`} rotulo="Dias seguidos" />
            <Card valor={recordeStreak} rotulo="Maior sequência" />
            <Card valor={history.length} rotulo="Partidas totais" />
            <Card valor={dias.size} rotulo="Dias treinados" />
          </section>

          {/* Gráfico de atividade dos últimos 14 dias */}
          <section className="mb-8">
            <h2 className="mb-3 text-lg font-semibold text-slate-200">Atividade (14 dias)</h2>
            <div className="flex h-44 items-end gap-1 rounded-2xl bg-slate-800/60 p-4">
              {porDia.map((d) => (
                <div
                  key={d.key}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-1"
                >
                  <div
                    className="w-full rounded-t bg-indigo-500"
                    // altura em pixels (evita problemas de % sem altura de referência)
                    style={{ height: d.count ? Math.max(4, (d.count / maxDia) * 120) : 0 }}
                    title={`${d.count} partida(s)`}
                  />
                  <span className="text-[10px] text-slate-500">{d.label}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Progresso por domínio cognitivo */}
          <section className="mb-8">
            <h2 className="mb-3 text-lg font-semibold text-slate-200">Por domínio cognitivo</h2>
            <div className="space-y-3">
              {CATEGORY_ORDER.map((cat) => {
                const info = CATEGORY_INFO[cat];
                const plays = porCategoria[cat] ?? 0;
                const pct = history.length ? (plays / history.length) * 100 : 0;
                return (
                  <div key={cat}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="text-slate-300">{info.label}</span>
                      <span className="text-slate-500">{plays} partidas</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-700">
                      <div className={`h-full ${info.accent}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Recordes por jogo */}
          <section className="mb-8">
            <h2 className="mb-3 text-lg font-semibold text-slate-200">Recordes</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {GAMES.map((g) => {
                const { best, plays } = getProgress(g.id);
                return (
                  <div
                    key={g.id}
                    className="flex items-center justify-between rounded-xl bg-slate-800/80 px-4 py-3"
                  >
                    <span className="text-slate-300">
                      {g.emoji} {g.title}
                    </span>
                    <span className="font-bold text-white">{plays > 0 ? best : '—'}</span>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {/* Nota honesta sobre o que a ciência mostra */}
      <section className="rounded-2xl border border-slate-700 bg-slate-900/60 p-4 text-sm text-slate-400">
        <h3 className="mb-1 font-semibold text-slate-300">Sobre a ciência 🧪</h3>
        <p>
          Estes exercícios são inspirados em paradigmas estudados (N-Back de Jaeggi, Go/No-Go,
          Stroop, treino de velocidade do estudo ACTIVE). Eles melhoram bastante a sua habilidade{' '}
          <em>nas próprias tarefas</em>. Porém, meta-análises mostram que a "transferência" para
          inteligência geral no dia a dia é limitada e ainda debatida. Encare como um hábito
          saudável e divertido — não como promessa de ficar "mais inteligente".
        </p>
      </section>
    </div>
  );
}
