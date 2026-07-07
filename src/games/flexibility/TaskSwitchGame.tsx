import { useRef, useState } from 'react';
import type { GameProps } from '../../types';
import { useGameTimer } from '../../hooks/useGameTimer';

// As duas "regras" que se alternam. Trocar de regra a todo momento é o que
// treina a FLEXIBILIDADE COGNITIVA (alternância de tarefa / set-shifting),
// uma função executiva estudada em testes como o Wisconsin Card Sorting.
type Regra = 'paridade' | 'magnitude';

function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Cria um desafio: um dígito e a regra a aplicar nele. A regra muda em ~55% das
// vezes para criar o "custo de troca" (o cérebro precisa reconfigurar a tarefa).
function novoDesafio(regraAnterior: Regra | null) {
  let numero = rand(1, 9);
  if (numero === 5) numero = 6; // evita o 5 (ambíguo para "maior/menor que 5")
  const trocar = regraAnterior === null || Math.random() < 0.55;
  const regra: Regra =
    regraAnterior === null
      ? Math.random() < 0.5
        ? 'paridade'
        : 'magnitude'
      : trocar
        ? regraAnterior === 'paridade'
          ? 'magnitude'
          : 'paridade'
        : regraAnterior;
  return { numero, regra };
}

// As duas respostas possíveis para cada regra (rótulo + função que diz se é certa).
const RESPOSTAS: Record<Regra, { label: string; certa: (n: number) => boolean }[]> = {
  paridade: [
    { label: 'Par', certa: (n) => n % 2 === 0 },
    { label: 'Ímpar', certa: (n) => n % 2 === 1 },
  ],
  magnitude: [
    { label: 'Menor que 5', certa: (n) => n < 5 },
    { label: 'Maior que 5', certa: (n) => n > 5 },
  ],
};

const ROTULO_REGRA: Record<Regra, string> = {
  paridade: 'O número é PAR ou ÍMPAR?',
  magnitude: 'O número é MENOR ou MAIOR que 5?',
};

// Troca de Regra: a pergunta muda a cada rodada — adapte-se rápido!
export function TaskSwitchGame({ onFinish }: GameProps) {
  const [acertos, setAcertos] = useState(0);
  const [desafio, setDesafio] = useState(() => novoDesafio(null));
  // Rótulo escolhido durante o feedback (null = pode responder).
  const [escolha, setEscolha] = useState<string | null>(null);
  const acertosRef = useRef(0);

  const { timeLeft, running, start } = useGameTimer(45, () =>
    onFinish({ score: acertosRef.current, detail: `${acertosRef.current} acertos` }),
  );

  function responder(label: string, correta: boolean) {
    if (escolha !== null) return; // aguardando o feedback
    if (correta) {
      acertosRef.current += 1;
      setAcertos(acertosRef.current);
    }
    setEscolha(label);
    setTimeout(() => {
      setDesafio((d) => novoDesafio(d.regra));
      setEscolha(null);
    }, 280);
  }

  if (!running && timeLeft === 45) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="max-w-sm text-slate-300">
          A <strong>regra muda</strong> a cada rodada: às vezes você responde sobre{' '}
          <strong>par/ímpar</strong>, às vezes sobre <strong>maior/menor que 5</strong>. Preste
          atenção na pergunta! Você tem <strong>45 segundos</strong>.
        </p>
        <button
          onClick={start}
          className="rounded-xl bg-cyan-500 px-8 py-3 text-lg font-bold text-slate-900 transition hover:bg-cyan-400"
        >
          Começar
        </button>
      </div>
    );
  }

  const opcoes = RESPOSTAS[desafio.regra];

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex w-full max-w-sm items-center justify-between text-sm text-slate-400">
        <span>Acertos: {acertos}</span>
        <span className={timeLeft <= 10 ? 'font-bold text-rose-400' : ''}>⏱ {timeLeft}s</span>
      </div>

      {/* A pergunta (regra) fica em destaque, pois é ela que muda. */}
      <p className="rounded-lg bg-cyan-500/15 px-4 py-2 font-semibold text-cyan-300">
        {ROTULO_REGRA[desafio.regra]}
      </p>

      <div className="rounded-2xl bg-slate-800 px-12 py-6 text-6xl font-extrabold text-white">
        {desafio.numero}
      </div>

      <div className="grid w-full max-w-sm grid-cols-2 gap-3">
        {opcoes.map((op) => {
          const correta = op.certa(desafio.numero);
          // Durante o feedback: verde na opção certa, vermelho na errada escolhida.
          let cls = 'bg-slate-700 text-white hover:bg-slate-600';
          if (escolha !== null) {
            if (correta) cls = 'bg-emerald-500 text-white';
            else if (op.label === escolha) cls = 'bg-rose-500 text-white';
            else cls = 'bg-slate-700 text-white opacity-50';
          }
          return (
            <button
              key={op.label}
              onClick={() => responder(op.label, correta)}
              disabled={escolha !== null}
              className={`rounded-xl py-4 text-lg font-bold transition ${cls}`}
            >
              {op.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
