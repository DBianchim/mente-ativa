import { useRef, useState } from 'react';
import type { GameProps } from '../../types';
import { useGameTimer } from '../../hooks/useGameTimer';

// Sorteia um número inteiro entre min e max (inclusive).
function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Cria uma conta nova: o enunciado, a resposta certa e 4 alternativas embaralhadas.
function novaConta() {
  const operacoes = ['+', '-', '×'] as const;
  const op = operacoes[rand(0, operacoes.length - 1)];

  let a = rand(2, 12);
  let b = rand(2, 12);
  let resposta: number;

  if (op === '+') resposta = a + b;
  else if (op === '-') {
    if (b > a) [a, b] = [b, a]; // evita resultado negativo
    resposta = a - b;
  } else resposta = a * b;

  // Gera 3 respostas erradas próximas da certa (sem repetir).
  const opcoes = new Set<number>([resposta]);
  while (opcoes.size < 4) {
    const erro = resposta + rand(-5, 5);
    if (erro >= 0) opcoes.add(erro);
  }

  return {
    enunciado: `${a} ${op} ${b}`,
    resposta,
    // embaralha as alternativas
    alternativas: [...opcoes].sort(() => Math.random() - 0.5),
  };
}

// Conta Rápida: responda o máximo de contas em 60 segundos.
export function QuickMathGame({ onFinish }: GameProps) {
  const [acertos, setAcertos] = useState(0);
  const [conta, setConta] = useState(novaConta);
  // Guarda o valor escolhido enquanto mostramos o feedback (null = pode responder).
  const [escolha, setEscolha] = useState<number | null>(null);

  // Espelho dos acertos numa ref para o callback do tempo ler o valor atual
  // sem chamar setState dentro de outro setState (evita avisos do React).
  const acertosRef = useRef(0);

  const { timeLeft, running, start } = useGameTimer(60, () =>
    onFinish({ score: acertosRef.current, detail: `${acertosRef.current} acertos` }),
  );

  function responder(valor: number) {
    if (escolha !== null) return; // já respondeu; aguardando o feedback
    if (valor === conta.resposta) {
      acertosRef.current += 1;
      setAcertos(acertosRef.current);
    }
    setEscolha(valor);
    // mostra o feedback no botão por um instante e então avança
    setTimeout(() => {
      setConta(novaConta());
      setEscolha(null);
    }, 280);
  }

  // Tela inicial antes de começar (dá tempo do jogador se preparar).
  if (!running && timeLeft === 60) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="max-w-sm text-slate-300">
          Você tem <strong>60 segundos</strong>. Resolva o máximo de contas que conseguir!
        </p>
        <button
          onClick={start}
          className="rounded-xl bg-amber-500 px-8 py-3 text-lg font-bold text-slate-900 transition hover:bg-amber-400"
        >
          Começar
        </button>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex w-full max-w-sm items-center justify-between text-sm text-slate-400">
        <span>Acertos: {acertos}</span>
        <span className={timeLeft <= 10 ? 'font-bold text-rose-400' : ''}>⏱ {timeLeft}s</span>
      </div>

      <div className="rounded-2xl bg-slate-800 px-10 py-6 text-5xl font-extrabold text-white">
        {conta.enunciado}
      </div>

      <div className="grid w-full max-w-sm grid-cols-2 gap-3">
        {conta.alternativas.map((valor) => {
          // Durante o feedback: verde na resposta certa, vermelho na errada escolhida.
          let cls = 'bg-slate-700 text-white hover:bg-slate-600';
          if (escolha !== null) {
            if (valor === conta.resposta) cls = 'bg-emerald-500 text-white';
            else if (valor === escolha) cls = 'bg-rose-500 text-white';
            else cls = 'bg-slate-700 text-white opacity-50';
          }
          return (
            <button
              key={valor}
              onClick={() => responder(valor)}
              disabled={escolha !== null}
              className={`rounded-xl py-4 text-2xl font-bold transition ${cls}`}
            >
              {valor}
            </button>
          );
        })}
      </div>
    </div>
  );
}
