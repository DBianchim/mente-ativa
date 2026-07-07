import { useRef, useState } from 'react';
import type { GameProps } from '../../types';
import { useGameTimer } from '../../hooks/useGameTimer';

// As cores do jogo: nome em português + classe de cor do texto (Tailwind).
const CORES = [
  { nome: 'VERMELHO', classe: 'text-red-500', botao: 'bg-red-500' },
  { nome: 'AZUL', classe: 'text-blue-500', botao: 'bg-blue-500' },
  { nome: 'VERDE', classe: 'text-green-500', botao: 'bg-green-500' },
  { nome: 'AMARELO', classe: 'text-yellow-400', botao: 'bg-yellow-400' },
  { nome: 'ROXO', classe: 'text-purple-500', botao: 'bg-purple-500' },
] as const;

function rand(max: number): number {
  return Math.floor(Math.random() * max);
}

// Cria um desafio: uma palavra (nome de cor) pintada com uma cor DIFERENTE.
// O jogador deve identificar a COR da fonte, não a palavra.
function novoDesafio() {
  const palavra = CORES[rand(CORES.length)];
  let cor = CORES[rand(CORES.length)];
  // Garante que a cor da fonte seja diferente da palavra (é isso que confunde).
  while (cor.nome === palavra.nome) cor = CORES[rand(CORES.length)];
  return { palavra, cor };
}

// Cor Certa: clique na cor com que a palavra está pintada (não no que ela diz).
export function StroopGame({ onFinish }: GameProps) {
  const [acertos, setAcertos] = useState(0);
  const [desafio, setDesafio] = useState(novoDesafio);
  // Cor escolhida durante o feedback (null = pode responder).
  const [escolha, setEscolha] = useState<string | null>(null);
  const acertosRef = useRef(0);

  const { timeLeft, running, start } = useGameTimer(45, () =>
    onFinish({ score: acertosRef.current, detail: `${acertosRef.current} acertos` }),
  );

  function responder(nomeEscolhido: string) {
    if (escolha !== null) return; // aguardando o feedback
    if (nomeEscolhido === desafio.cor.nome) {
      acertosRef.current += 1;
      setAcertos(acertosRef.current);
    }
    setEscolha(nomeEscolhido);
    setTimeout(() => {
      setDesafio(novoDesafio());
      setEscolha(null);
    }, 280);
  }

  if (!running && timeLeft === 45) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="max-w-sm text-slate-300">
          Uma palavra vai aparecer pintada de outra cor. Clique na{' '}
          <strong>cor da letra</strong>, ignorando o que está escrito. Você tem{' '}
          <strong>45 segundos</strong>.
        </p>
        <button
          onClick={start}
          className="rounded-xl bg-rose-500 px-8 py-3 text-lg font-bold text-white transition hover:bg-rose-400"
        >
          Começar
        </button>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-8">
      <div className="flex w-full max-w-sm items-center justify-between text-sm text-slate-400">
        <span>Acertos: {acertos}</span>
        <span className={timeLeft <= 10 ? 'font-bold text-rose-400' : ''}>⏱ {timeLeft}s</span>
      </div>

      {/* Mensagem de feedback (altura fixa para não "pular"). */}
      <p
        className={`-mb-4 h-5 text-sm font-semibold ${
          escolha === null
            ? 'text-transparent'
            : escolha === desafio.cor.nome
              ? 'text-emerald-400'
              : 'text-rose-400'
        }`}
      >
        {escolha === null ? ' ' : escolha === desafio.cor.nome ? '✓ Acertou!' : '✗ Era outra cor'}
      </p>

      <div className="rounded-2xl px-6 py-8">
        <span className={`text-6xl font-extrabold ${desafio.cor.classe}`}>
          {desafio.palavra.nome}
        </span>
      </div>

      <div className="grid w-full max-w-sm grid-cols-5 gap-2">
        {CORES.map((cor) => {
          // Durante o feedback: anel verde na cor certa, vermelho na escolhida errada.
          let ring = '';
          if (escolha !== null) {
            if (cor.nome === desafio.cor.nome) ring = 'ring-4 ring-emerald-300';
            else if (cor.nome === escolha) ring = 'ring-4 ring-rose-300';
          }
          return (
            <button
              key={cor.nome}
              onClick={() => responder(cor.nome)}
              disabled={escolha !== null}
              aria-label={cor.nome}
              className={`h-12 rounded-lg transition hover:opacity-80 ${cor.botao} ${ring}`}
            />
          );
        })}
      </div>
      <p className="text-xs text-slate-500">Clique no botão da cor da letra.</p>
    </div>
  );
}
