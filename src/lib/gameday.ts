import type { Game } from '../types';
import { dayKey } from './stats';

// Quantos jogos compõem o "Treino do Dia".
export const GAME_DAY_SIZE = 3;

// Transforma um texto numa semente numérica (hash simples e estável).
function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Gerador de números pseudoaleatórios determinístico (mulberry32).
// Com a mesma semente, sempre produz a mesma sequência — por isso o treino
// do dia é igual toda vez que a pessoa abrir o app no mesmo dia.
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Embaralha uma cópia da lista usando o gerador fornecido (Fisher–Yates).
function shuffle<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Monta o treino do dia: escolhe GAME_DAY_SIZE jogos, preferindo domínios
// cognitivos DIFERENTES (para o cérebro trabalhar áreas variadas no mesmo dia).
// A escolha é determinística por data, então é a mesma para o dia inteiro.
export function todaysGames(all: Game[], date = new Date()): Game[] {
  if (all.length === 0) return [];
  const rng = mulberry32(hashStr(dayKey(date)));

  const escolhidos: Game[] = [];
  const usados = new Set<string>(); // ids já escolhidos
  const categoriasUsadas = new Set<string>();

  // 1ª passada: um jogo por categoria, priorizando variedade de domínios.
  for (const game of shuffle(all, rng)) {
    if (escolhidos.length >= GAME_DAY_SIZE) break;
    if (!categoriasUsadas.has(game.category)) {
      escolhidos.push(game);
      usados.add(game.id);
      categoriasUsadas.add(game.category);
    }
  }

  // 2ª passada: se ainda faltam jogos (poucas categorias), completa com o resto.
  for (const game of shuffle(all, rng)) {
    if (escolhidos.length >= GAME_DAY_SIZE) break;
    if (!usados.has(game.id)) {
      escolhidos.push(game);
      usados.add(game.id);
    }
  }

  return escolhidos;
}
