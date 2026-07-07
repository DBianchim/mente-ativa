import { useCallback, useEffect, useRef, useState } from 'react';

// Cronômetro regressivo reutilizável pelos jogos cronometrados.
// Começa parado; chame start() para iniciar a contagem a partir de `seconds`.
// Quando chega a zero, chama onTimeUp UMA única vez.
//
// `addTime(delta)` permite somar/subtrair segundos (ex.: penalidade de tempo).
export function useGameTimer(seconds: number, onTimeUp: () => void) {
  const [timeLeft, setTimeLeft] = useState(seconds);
  const [running, setRunning] = useState(false);

  // Guardamos onTimeUp numa ref para o efeito não reiniciar a cada render.
  const onTimeUpRef = useRef(onTimeUp);
  onTimeUpRef.current = onTimeUp;
  // Garante que onTimeUp dispare só uma vez por partida.
  const firedRef = useRef(false);

  // Conta o tempo: a cada segundo, diminui 1. O updater é PURO (sem efeitos
  // colaterais), para não disparar duas vezes no StrictMode do React.
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setTimeLeft((t) => (t <= 0 ? 0 : t - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  // Quando o tempo chega a zero, encerra a partida (em um efeito separado).
  useEffect(() => {
    if (running && timeLeft === 0 && !firedRef.current) {
      firedRef.current = true;
      setRunning(false);
      onTimeUpRef.current();
    }
  }, [running, timeLeft]);

  const start = useCallback(() => {
    firedRef.current = false;
    setTimeLeft(seconds);
    setRunning(true);
  }, [seconds]);

  // Soma (ou subtrai, com delta negativo) segundos ao relógio. Nunca passa de 0.
  const addTime = useCallback((delta: number) => {
    setTimeLeft((t) => Math.max(0, t + delta));
  }, []);

  return { timeLeft, running, start, addTime };
}
