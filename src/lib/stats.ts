import type { GameCategory } from '../types';

// Uma "sessão" é uma partida concluída. Guardamos o histórico delas para poder
// montar a tela de evolução (gráficos, sequência de dias, progresso por domínio).
export interface Session {
  gameId: string;
  category: GameCategory;
  score: number;
  date: string; // data/hora em formato ISO (ex.: "2026-06-16T14:30:00.000Z")
}

// Converte uma data para a chave do dia no fuso local: "AAAA-MM-DD".
// Usamos isso para agrupar sessões por dia e calcular a sequência (streak).
export function dayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// Converte uma chave "AAAA-MM-DD" de volta para Date no fuso LOCAL.
// (Usar new Date("AAAA-MM-DD") interpretaria como UTC e causaria erro de 1 dia.)
function parseDayKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// Conjunto de dias (chaves) em que houve pelo menos uma sessão.
export function trainedDays(history: Session[]): Set<string> {
  return new Set(history.map((s) => dayKey(new Date(s.date))));
}

// Sequência ATUAL de dias seguidos treinados, contando a partir de hoje.
// Se hoje ainda não treinou mas ontem sim, a sequência de ontem continua valendo.
export function currentStreak(days: Set<string>, hoje = new Date()): number {
  if (days.size === 0) return 0;
  const cursor = new Date(hoje);
  // Se hoje não treinou, começamos a contar a partir de ontem.
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

// Maior sequência de dias seguidos já alcançada (recorde de constância).
export function longestStreak(days: Set<string>): number {
  if (days.size === 0) return 0;
  const ordenados = [...days].sort();
  let melhor = 1;
  let atual = 1;
  for (let i = 1; i < ordenados.length; i++) {
    const anterior = parseDayKey(ordenados[i - 1]);
    anterior.setDate(anterior.getDate() + 1);
    if (dayKey(anterior) === ordenados[i]) {
      atual++;
      melhor = Math.max(melhor, atual);
    } else {
      atual = 1;
    }
  }
  return melhor;
}

// Quantidade de partidas por dia nos últimos `dias` dias (para o gráfico de barras).
// Devolve sempre `dias` itens, do mais antigo ao mais recente.
export function gamesPerDay(
  history: Session[],
  dias = 14,
  hoje = new Date(),
): { label: string; count: number; key: string }[] {
  const contagem = new Map<string, number>();
  for (const s of history) {
    const k = dayKey(new Date(s.date));
    contagem.set(k, (contagem.get(k) ?? 0) + 1);
  }

  const resultado: { label: string; count: number; key: string }[] = [];
  for (let i = dias - 1; i >= 0; i--) {
    const d = new Date(hoje);
    d.setDate(d.getDate() - i);
    const k = dayKey(d);
    resultado.push({
      key: k,
      label: String(d.getDate()), // só o número do dia, p/ caber no gráfico
      count: contagem.get(k) ?? 0,
    });
  }
  return resultado;
}

// Total de partidas por domínio cognitivo (para a barra de progresso por área).
export function playsByCategory(history: Session[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of history) out[s.category] = (out[s.category] ?? 0) + 1;
  return out;
}
