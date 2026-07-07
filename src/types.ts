import type { ComponentType } from 'react';

// As categorias representam os domínios cognitivos treinados — os mesmos que
// programas com base científica (BrainHQ, Lumosity) usam: memória, atenção,
// velocidade/cálculo, raciocínio e flexibilidade.
// Para criar uma trilha nova no futuro (ex.: 'economia'), basta adicionar aqui
// e em CATEGORY_INFO (registry.ts).
export type GameCategory =
  | 'logica'
  | 'memoria'
  | 'matematica'
  | 'atencao'
  | 'flexibilidade';

// O resultado que cada minijogo devolve quando a partida acaba.
export interface GameResult {
  score: number; // pontuação da partida (quanto maior, melhor)
  detail?: string; // texto opcional, ex.: "8 acertos" ou "sequência de 6"
}

// Todo minijogo recebe esta função para avisar que terminou.
export interface GameProps {
  onFinish: (result: GameResult) => void;
}

// A "ficha" de cada minijogo. O registro (registry.ts) é uma lista destas fichas.
export interface Game {
  id: string; // identificador único, ex.: 'quick-math'
  title: string; // nome exibido, ex.: 'Conta Rápida'
  category: GameCategory;
  description: string; // frase curta explicando o jogo
  emoji: string; // ícone simples, sem precisar de biblioteca
  Component: ComponentType<GameProps>; // o componente React do jogo
}
