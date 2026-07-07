import { useEffect, useRef, useState } from 'react';
import type { GameProps } from '../../types';

// Os 4 botões coloridos. `base` é a cor apagada; `ativo` é a cor acesa.
const PADS = [
  { base: 'bg-green-800', ativo: 'bg-green-400' },
  { base: 'bg-red-800', ativo: 'bg-red-400' },
  { base: 'bg-yellow-700', ativo: 'bg-yellow-300' },
  { base: 'bg-blue-800', ativo: 'bg-blue-400' },
];

// Fases do jogo:
// - 'idle'    : parado (antes de começar ou entre rodadas)
// - 'showing' : o computador está mostrando a sequência
// - 'input'   : a vez do jogador repetir
// - 'over'    : errou, fim de jogo
type Fase = 'idle' | 'showing' | 'input' | 'over';

// Limite de rodadas: ao repetir uma sequência deste tamanho, o jogador "vence".
// Mantém a partida curta (bom para o Treino do Dia) — chegar aqui já é excelente.
const MAX_RODADAS = 10;

export function SimonGame({ onFinish }: GameProps) {
  const [sequencia, setSequencia] = useState<number[]>([]);
  const [fase, setFase] = useState<Fase>('idle');
  const [padAtivo, setPadAtivo] = useState<number | null>(null);
  const [posicao, setPosicao] = useState(0); // qual passo o jogador deve repetir agora
  const [iniciado, setIniciado] = useState(false);
  const [flash, setFlash] = useState<'acerto' | 'erro' | null>(null); // feedback visual

  // Guardamos os timers para limpá-los se o componente sair da tela.
  const timers = useRef<number[]>([]);
  function agendar(fn: () => void, ms: number) {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  }
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Mostra a sequência inteira, acendendo um pad de cada vez.
  function mostrarSequencia(seq: number[]) {
    setFase('showing');
    seq.forEach((pad, i) => {
      agendar(() => setPadAtivo(pad), i * 700);
      agendar(() => setPadAtivo(null), i * 700 + 400);
    });
    // Terminada a exibição, passa a vez para o jogador.
    agendar(() => {
      setFase('input');
      setPosicao(0);
    }, seq.length * 700 + 150);
  }

  // Inicia uma nova rodada adicionando 1 pad aleatório à sequência atual.
  function proximaRodada(atual: number[]) {
    const seq = [...atual, Math.floor(Math.random() * 4)];
    setSequencia(seq);
    mostrarSequencia(seq);
  }

  function comecar() {
    setIniciado(true);
    proximaRodada([]);
  }

  function clicarPad(i: number) {
    if (fase !== 'input') return;

    // Pequeno flash de confirmação no pad clicado.
    setPadAtivo(i);
    agendar(() => setPadAtivo(null), 180);

    if (i === sequencia[posicao]) {
      const proxima = posicao + 1;
      if (proxima === sequencia.length) {
        // Acertou a rodada inteira!
        if (sequencia.length >= MAX_RODADAS) {
          // Chegou ao limite: vitória! Pontuação = tamanho alcançado.
          setFlash('acerto');
          setFase('over');
          agendar(() => onFinish({ score: sequencia.length, detail: `sequência de ${sequencia.length} 🏆` }), 500);
        } else {
          // Acertou a rodada: pisca verde e avança após uma pausa.
          setFlash('acerto');
          setFase('idle');
          agendar(() => setFlash(null), 700);
          agendar(() => proximaRodada(sequencia), 800);
        }
      } else {
        setPosicao(proxima);
      }
    } else {
      // Errou: a pontuação é o tamanho da maior sequência repetida com sucesso.
      const score = sequencia.length - 1;
      setFlash('erro');
      setFase('over');
      agendar(() => onFinish({ score, detail: `sequência de ${score}` }), 500);
    }
  }

  // Texto de instrução conforme a fase/feedback atual.
  const instrucao =
    flash === 'erro'
      ? '❌ Errou! Boa tentativa.'
      : flash === 'acerto'
        ? '✅ Boa!'
        : fase === 'showing'
          ? 'Observe...'
          : fase === 'input'
            ? 'Sua vez! Repita.'
            : '';

  if (!iniciado) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="max-w-sm text-slate-300">
          As cores vão acender em sequência. Memorize e <strong>repita na mesma ordem</strong>. A
          cada acerto, a sequência fica maior — chegue até <strong>{MAX_RODADAS}</strong> para
          vencer!
        </p>
        <button
          onClick={comecar}
          className="rounded-xl bg-emerald-500 px-8 py-3 text-lg font-bold text-white transition hover:bg-emerald-400"
        >
          Começar
        </button>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div className="text-sm text-slate-400">
        Sequência atual: <strong className="text-slate-200">{sequencia.length}</strong>
      </div>
      <p
        className={`h-6 font-semibold ${
          flash === 'erro'
            ? 'text-rose-400'
            : flash === 'acerto'
              ? 'text-emerald-400'
              : 'text-slate-300'
        }`}
      >
        {instrucao}
      </p>

      <div
        className={`grid grid-cols-2 gap-3 rounded-3xl p-2 ring-4 transition-colors ${
          flash === 'erro'
            ? 'ring-rose-400'
            : flash === 'acerto'
              ? 'ring-emerald-400'
              : 'ring-transparent'
        }`}
      >
        {PADS.map((pad, i) => {
          const aceso = padAtivo === i;
          return (
            <button
              key={i}
              onClick={() => clicarPad(i)}
              disabled={fase !== 'input'}
              className={`h-32 w-32 rounded-2xl transition-all duration-150 sm:h-36 sm:w-36 ${
                aceso ? pad.ativo : pad.base
              } ${fase === 'input' ? 'cursor-pointer' : 'cursor-default'}`}
            />
          );
        })}
      </div>
    </div>
  );
}
