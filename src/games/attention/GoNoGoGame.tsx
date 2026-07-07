import { useEffect, useRef, useState } from 'react';
import type { GameProps } from '../../types';
import { useGameTimer } from '../../hooks/useGameTimer';

// Go/No-Go é um teste clássico de função executiva: você responde rápido aos
// sinais "Go" (verde, maioria) e PRECISA SEGURAR o impulso nos sinais "No-Go"
// (vermelho). Treina inibição de resposta e atenção sustentada.

const DURACAO = 45; // segundos
const JANELA = 1000; // tempo máximo para reagir a cada sinal (ms)
const GAP_ACERTO = 200; // pausa após acerto antes do próximo sinal (ms)
const GAP_ERRO = 550; // pausa maior após erro (para o feedback aparecer)
const PENALIDADE = 2; // segundos descontados ao tocar no vermelho

type Tipo = 'go' | 'nogo';
// Feedback: acertou / tocou no vermelho (penalidade) / perdeu o verde
type Feedback = 'certo' | 'penalidade' | 'perdeu' | null;

export function GoNoGoGame({ onFinish }: GameProps) {
  const [score, setScore] = useState(0);
  const [sinal, setSinal] = useState<{ tipo: Tipo; id: number } | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  // Valores "ao vivo" usados pelos timers.
  const ativoRef = useRef(false); // jogo em andamento?
  const tipoRef = useRef<Tipo | null>(null);
  const resolvidoRef = useRef(true); // o sinal atual já foi resolvido?
  const scoreRef = useRef(0);
  const idRef = useRef(0);

  // Timers (para limpar ao sair / ao acabar o tempo).
  const timers = useRef<number[]>([]);
  const janelaRef = useRef<number | null>(null);
  function agendar(fn: () => void, ms: number) {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  }
  function limparTimers() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }
  useEffect(() => () => limparTimers(), []);

  const { timeLeft, running, start, addTime } = useGameTimer(DURACAO, () => {
    ativoRef.current = false;
    limparTimers();
    onFinish({ score: scoreRef.current, detail: `${scoreRef.current} acertos` });
  });

  // Mostra um novo sinal e abre a "janela" de resposta.
  function mostrarSinal() {
    if (!ativoRef.current) return;
    resolvidoRef.current = false;
    const tipo: Tipo = Math.random() < 0.75 ? 'go' : 'nogo';
    tipoRef.current = tipo;
    idRef.current += 1;
    setFeedback(null);
    setSinal({ tipo, id: idRef.current });
    // Se ninguém responder dentro da janela, resolve automaticamente.
    janelaRef.current = agendar(() => resolver(false), JANELA);
  }

  // Resolve o sinal atual (por toque ou por tempo esgotado da janela).
  function resolver(tocou: boolean) {
    if (resolvidoRef.current || !ativoRef.current) return;
    resolvidoRef.current = true;
    if (janelaRef.current) clearTimeout(janelaRef.current);

    const tipo = tipoRef.current;
    let gap = GAP_ACERTO;

    if (tipo === 'go') {
      if (tocou) {
        scoreRef.current += 1;
        setScore(scoreRef.current);
        setFeedback('certo');
      } else {
        setFeedback('perdeu'); // deixou o verde passar
        gap = GAP_ERRO;
      }
    } else {
      // No-Go (vermelho)
      if (tocou) {
        setFeedback('penalidade'); // tocou no vermelho: perde tempo!
        addTime(-PENALIDADE);
        gap = GAP_ERRO;
      } else {
        scoreRef.current += 1; // segurou corretamente
        setScore(scoreRef.current);
        setFeedback('certo');
      }
    }

    if (ativoRef.current) agendar(() => mostrarSinal(), gap);
  }

  function responder() {
    resolver(true);
  }

  function comecar() {
    scoreRef.current = 0;
    setScore(0);
    ativoRef.current = true;
    start();
    mostrarSinal();
  }

  if (!running && timeLeft === DURACAO) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="max-w-sm text-slate-300">
          Toque rápido quando aparecer o <strong className="text-green-400">VERDE</strong> e{' '}
          <strong className="text-red-400">NÃO TOQUE</strong> no vermelho. Errar o vermelho{' '}
          <strong>desconta {PENALIDADE}s</strong>! Você tem <strong>{DURACAO} segundos</strong>.
        </p>
        <button
          onClick={comecar}
          className="rounded-xl bg-green-500 px-8 py-3 text-lg font-bold text-white transition hover:bg-green-400"
        >
          Começar
        </button>
      </div>
    );
  }

  const ehGo = sinal?.tipo === 'go';

  // Mensagem e cor do anel conforme o feedback.
  const aviso =
    feedback === 'penalidade'
      ? `✋ Não toque no vermelho!  −${PENALIDADE}s`
      : feedback === 'perdeu'
        ? '⏱ Você deixou o verde passar!'
        : ' ';

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full max-w-sm items-center justify-between text-sm text-slate-400">
        <span>Acertos: {score}</span>
        <span
          className={
            timeLeft <= 10 || feedback === 'penalidade' ? 'font-bold text-rose-400' : ''
          }
        >
          ⏱ {timeLeft}s
        </span>
      </div>

      {/* Aviso (penalidade / verde perdido). Altura fixa para não "pular". */}
      <p
        className={`h-6 text-sm font-semibold ${
          feedback === 'penalidade'
            ? 'text-rose-400'
            : feedback === 'perdeu'
              ? 'text-amber-400'
              : 'text-transparent'
        }`}
      >
        {aviso}
      </p>

      {/* Área grande e clicável: tocar nela é "responder". */}
      <button
        onClick={responder}
        className={`flex h-56 w-full max-w-sm items-center justify-center rounded-3xl text-4xl font-extrabold transition-colors duration-100 ${
          feedback === 'certo'
            ? 'ring-4 ring-emerald-300'
            : feedback === 'penalidade'
              ? 'ring-4 ring-rose-300'
              : ''
        } ${ehGo ? 'bg-green-500 text-white' : 'bg-red-600 text-white'}`}
      >
        {ehGo ? 'VAI! 👆' : 'PARE! ✋'}
      </button>
      <p className="text-xs text-slate-500">Toque no verde. Não toque no vermelho.</p>
    </div>
  );
}
