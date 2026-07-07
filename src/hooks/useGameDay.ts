import { useCallback, useState } from 'react';
import { load, save } from '../lib/storage';
import { currentStreak, dayKey, longestStreak } from '../lib/stats';

const GAMEDAY_KEY = 'mente-ativa:gameday';

// Guardamos apenas as datas (AAAA-MM-DD) em que o treino do dia foi concluído.
// A sequência (streak) é calculada a partir dessas datas.
interface GameDayData {
  completedDates: string[];
}

// Hook que controla o "Treino do Dia": se já foi feito hoje, a sequência atual
// e o recorde de constância. `completeToday` marca o dia como concluído.
export function useGameDay() {
  const [data, setData] = useState<GameDayData>(() =>
    load<GameDayData>(GAMEDAY_KEY, { completedDates: [] }),
  );

  const dias = new Set(data.completedDates);
  const hojeKey = dayKey(new Date());

  const isTodayComplete = dias.has(hojeKey);
  const streak = currentStreak(dias);
  const longest = longestStreak(dias);

  const completeToday = useCallback(() => {
    setData((prev) => {
      if (prev.completedDates.includes(hojeKey)) return prev; // já marcado
      const updated = { completedDates: [...prev.completedDates, hojeKey] };
      save(GAMEDAY_KEY, updated);
      return updated;
    });
  }, [hojeKey]);

  return { isTodayComplete, streak, longest, completeToday };
}
