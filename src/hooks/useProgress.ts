import { useCallback, useState } from 'react';
import { load, save } from '../lib/storage';
import type { Session } from '../lib/stats';
import type { GameCategory } from '../types';

// Chaves no localStorage do navegador.
const PROGRESS_KEY = 'mente-ativa:progress'; // recordes por jogo
const HISTORY_KEY = 'mente-ativa:history'; // histórico de partidas (p/ evolução)

// Limite de partidas guardadas (evita crescer para sempre).
const MAX_HISTORY = 1000;

// Para cada jogo guardamos o recorde (melhor pontuação) e quantas vezes foi jogado.
export interface GameProgress {
  best: number;
  plays: number;
}

type ProgressMap = Record<string, GameProgress>;

// Hook central de dados: recordes por jogo + histórico de sessões.
export function useProgress() {
  const [progress, setProgress] = useState<ProgressMap>(() =>
    load<ProgressMap>(PROGRESS_KEY, {}),
  );
  const [history, setHistory] = useState<Session[]>(() => load<Session[]>(HISTORY_KEY, []));

  const getProgress = useCallback(
    (gameId: string): GameProgress => progress[gameId] ?? { best: 0, plays: 0 },
    [progress],
  );

  // Registra o resultado de uma partida: atualiza o recorde e guarda no histórico.
  // Devolve se a pontuação bateu o recorde anterior.
  const registerResult = useCallback(
    (gameId: string, category: GameCategory, score: number): { isRecord: boolean } => {
      const current = progress[gameId] ?? { best: 0, plays: 0 };
      const isRecord = score > current.best;

      const updatedProgress: ProgressMap = {
        ...progress,
        [gameId]: {
          best: isRecord ? score : current.best,
          plays: current.plays + 1,
        },
      };
      setProgress(updatedProgress);
      save(PROGRESS_KEY, updatedProgress);

      const session: Session = { gameId, category, score, date: new Date().toISOString() };
      const updatedHistory = [...history, session].slice(-MAX_HISTORY);
      setHistory(updatedHistory);
      save(HISTORY_KEY, updatedHistory);

      return { isRecord };
    },
    [progress, history],
  );

  return { getProgress, registerResult, history };
}
