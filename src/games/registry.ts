import type { Game, GameCategory } from '../types';
import { SequenceGame } from './logic/SequenceGame';
import { SimonGame } from './memory/SimonGame';
import { NBackGame } from './memory/NBackGame';
import { QuickMathGame } from './math/QuickMathGame';
import { StroopGame } from './attention/StroopGame';
import { GoNoGoGame } from './attention/GoNoGoGame';
import { TaskSwitchGame } from './flexibility/TaskSwitchGame';

// ===========================================================================
// REGISTRO CENTRAL DE MINIJOGOS
// ---------------------------------------------------------------------------
// Esta é a lista que a tela inicial usa para montar os cards automaticamente.
//
// >>> PARA ADICIONAR UM JOGO NOVO:
//     1. Crie o componente dele em src/games/<categoria>/SeuJogo.tsx
//        (ele deve receber a prop `onFinish` — veja GameProps em types.ts).
//     2. Importe-o aqui em cima e adicione uma entrada na lista GAMES abaixo.
//     Pronto — ele aparece sozinho no menu. :)
// ===========================================================================

export const GAMES: Game[] = [
  {
    id: 'sequence',
    title: 'Qual é o Próximo?',
    category: 'logica',
    description: 'Descubra o próximo número da sequência.',
    emoji: '🧩',
    Component: SequenceGame,
  },
  {
    id: 'simon',
    title: 'Siga a Sequência',
    category: 'memoria',
    description: 'Memorize e repita a sequência de cores.',
    emoji: '🧠',
    Component: SimonGame,
  },
  {
    id: 'nback',
    title: 'Dual N-Back',
    category: 'memoria',
    description: 'Posição + som: marque quando repete o de N atrás. Adaptativo. 🎧',
    emoji: '🎯',
    Component: NBackGame,
  },
  {
    id: 'quick-math',
    title: 'Conta Rápida',
    category: 'matematica',
    description: 'Resolva o máximo de contas em 60 segundos.',
    emoji: '➗',
    Component: QuickMathGame,
  },
  {
    id: 'stroop',
    title: 'Cor Certa',
    category: 'atencao',
    description: 'Clique na COR da palavra, não no que está escrito.',
    emoji: '👁️',
    Component: StroopGame,
  },
  {
    id: 'gonogo',
    title: 'Sinal',
    category: 'atencao',
    description: 'Toque no verde, segure no vermelho. Inibição e foco.',
    emoji: '🚦',
    Component: GoNoGoGame,
  },
  {
    id: 'task-switch',
    title: 'Troca de Regra',
    category: 'flexibilidade',
    description: 'A pergunta muda a cada rodada. Adapte-se rápido!',
    emoji: '🔄',
    Component: TaskSwitchGame,
  },
];

// Informações visuais de cada categoria (nome amigável e cores do tema).
// Para criar uma trilha nova no futuro, adicione a categoria em types.ts e aqui.
export const CATEGORY_INFO: Record<
  GameCategory,
  { label: string; accent: string; ring: string }
> = {
  logica: { label: 'Lógica e Raciocínio', accent: 'bg-indigo-500', ring: 'hover:ring-indigo-400' },
  memoria: { label: 'Memória', accent: 'bg-emerald-500', ring: 'hover:ring-emerald-400' },
  matematica: { label: 'Cálculo e Velocidade', accent: 'bg-amber-500', ring: 'hover:ring-amber-400' },
  atencao: { label: 'Atenção e Foco', accent: 'bg-rose-500', ring: 'hover:ring-rose-400' },
  flexibilidade: {
    label: 'Flexibilidade Cognitiva',
    accent: 'bg-cyan-500',
    ring: 'hover:ring-cyan-400',
  },
};

// A ordem em que as categorias aparecem na tela inicial.
export const CATEGORY_ORDER: GameCategory[] = [
  'memoria',
  'atencao',
  'matematica',
  'logica',
  'flexibilidade',
];
