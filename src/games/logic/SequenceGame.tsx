import { useState } from 'react';
import type { GameProps } from '../../types';

const TOTAL_RODADAS = 10;

function rand(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Gera uma sequência lógica e a resposta correta (o próximo termo).
// Sorteia entre progressão aritmética (soma fixa) e geométrica (multiplica).
function novaSequencia() {
  const inicio = rand(1, 9);
  let termos: number[];
  let resposta: number;

  if (Math.random() < 0.6) {
    // Aritmética: cada termo soma um passo fixo. Ex.: 3, 6, 9, 12 -> 15
    const passo = rand(2, 9);
    termos = [inicio, inicio + passo, inicio + 2 * passo, inicio + 3 * passo];
    resposta = inicio + 4 * passo;
  } else {
    // Geométrica: cada termo multiplica por uma razão fixa. Ex.: 2, 4, 8, 16 -> 32
    const razao = rand(2, 3);
    termos = [inicio, inicio * razao, inicio * razao ** 2, inicio * razao ** 3];
    resposta = inicio * razao ** 4;
  }

  // Monta 4 alternativas: a certa + 3 erradas próximas, sem repetir.
  const opcoes = new Set<number>([resposta]);
  while (opcoes.size < 4) {
    const erro = resposta + rand(-9, 9);
    if (erro > 0 && erro !== resposta) opcoes.add(erro);
  }

  return {
    termos,
    resposta,
    alternativas: [...opcoes].sort(() => Math.random() - 0.5),
  };
}

// Qual é o Próximo?: descubra o número que continua a sequência.
export function SequenceGame({ onFinish }: GameProps) {
  const [rodada, setRodada] = useState(1);
  const [acertos, setAcertos] = useState(0);
  const [questao, setQuestao] = useState(novaSequencia);
  const [feedback, setFeedback] = useState<'certo' | 'errado' | null>(null);
  // Número que o jogador clicou (para destacar a alternativa errada em vermelho).
  const [escolha, setEscolha] = useState<number | null>(null);

  function responder(valor: number) {
    if (feedback) return; // evita clicar duas vezes durante a pausa

    const acertou = valor === questao.resposta;
    const novosAcertos = acertou ? acertos + 1 : acertos;
    setAcertos(novosAcertos);
    setEscolha(valor);
    setFeedback(acertou ? 'certo' : 'errado');

    // Pequena pausa para mostrar o feedback, depois avança (ou termina).
    setTimeout(() => {
      if (rodada >= TOTAL_RODADAS) {
        onFinish({
          score: novosAcertos,
          detail: `${novosAcertos} de ${TOTAL_RODADAS} corretas`,
        });
      } else {
        setRodada((r) => r + 1);
        setQuestao(novaSequencia());
        setFeedback(null);
        setEscolha(null);
      }
    }, 650);
  }

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="flex w-full max-w-md items-center justify-between text-sm text-slate-400">
        <span>
          Rodada {rodada}/{TOTAL_RODADAS}
        </span>
        <span>Acertos: {acertos}</span>
      </div>

      <p className="text-slate-300">Qual número continua a sequência?</p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {questao.termos.map((t, i) => (
          <span
            key={i}
            className="rounded-xl bg-slate-800 px-4 py-3 text-2xl font-bold text-white"
          >
            {t}
          </span>
        ))}
        <span className="rounded-xl bg-indigo-500/20 px-4 py-3 text-2xl font-bold text-indigo-300">
          ?
        </span>
      </div>

      <div className="grid w-full max-w-md grid-cols-2 gap-3">
        {questao.alternativas.map((valor) => {
          // Durante o feedback: verde na resposta certa, vermelho na errada escolhida.
          let destaque = 'bg-slate-700 text-white hover:bg-slate-600';
          if (feedback) {
            if (valor === questao.resposta) destaque = 'bg-emerald-500 text-white';
            else if (valor === escolha) destaque = 'bg-rose-500 text-white';
            else destaque = 'bg-slate-700 text-white opacity-50';
          }
          return (
            <button
              key={valor}
              onClick={() => responder(valor)}
              disabled={feedback !== null}
              className={`rounded-xl py-4 text-2xl font-bold transition ${destaque}`}
            >
              {valor}
            </button>
          );
        })}
      </div>
    </div>
  );
}
