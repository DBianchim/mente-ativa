import { useEffect, useRef, useState } from 'react';
import type { GameProps } from '../../types';
import { isSoundOn, resumeAudio, setSoundOn, tocarNota } from '../../lib/sound';

// Dual N-Back é o exercício de MEMÓRIA DE TRABALHO mais estudado (Jaeggi et al.,
// 2008). A cada rodada acontecem DUAS coisas ao mesmo tempo: uma posição acende
// na grade E um som (nota) toca. Você marca:
//   • "Posição" se a posição é a MESMA de N rodadas atrás;
//   • "Som"     se a nota é a MESMA de N rodadas atrás.
// A dificuldade (N) se ajusta sozinha: indo bem (≥90%) sobe; indo mal (<70%) desce.

const BLOCOS = 3;
const RODADAS_POR_BLOCO = 14;
const TEMPO_RODADA = 2800; // ms entre rodadas (dual exige mais tempo)
const TEMPO_ACESO = 700; // ms que a posição fica acesa
const TEMPO_DESCANSO = 1600; // ms de pausa entre blocos

type Fase = 'intro' | 'jogando' | 'descanso' | 'fim';
interface Estimulo {
  pos: number; // 0..8 (célula da grade)
  som: number; // 0..7 (nota)
}

// Gera um bloco com ~28% de alvos em cada fluxo (posição e som), de forma independente.
function gerarBloco(n: number): Estimulo[] {
  const seq: Estimulo[] = [];
  for (let i = 0; i < RODADAS_POR_BLOCO; i++) {
    let pos: number;
    let som: number;

    if (i >= n && Math.random() < 0.28) pos = seq[i - n].pos;
    else {
      pos = Math.floor(Math.random() * 9);
      if (i >= n && pos === seq[i - n].pos) pos = (pos + 1) % 9; // evita alvo acidental
    }

    if (i >= n && Math.random() < 0.28) som = seq[i - n].som;
    else {
      som = Math.floor(Math.random() * 8);
      if (i >= n && som === seq[i - n].som) som = (som + 1) % 8;
    }

    seq.push({ pos, som });
  }
  return seq;
}

export function NBackGame({ onFinish }: GameProps) {
  const [fase, setFase] = useState<Fase>('intro');
  const [posAcesa, setPosAcesa] = useState<number | null>(null);
  const [nivel, setNivel] = useState(2);
  const [bloco, setBloco] = useState(1);
  // O que o jogador já marcou nesta rodada (para destacar os botões).
  const [marcado, setMarcado] = useState<{ pos: boolean; som: boolean }>({ pos: false, som: false });
  const [somLigado, setSomLigado] = useState(isSoundOn());

  // Valores "ao vivo" usados nos timers.
  const nRef = useRef(2);
  const blocoRef = useRef(0);
  const rodadaRef = useRef(-1);
  const seqRef = useRef<Estimulo[]>([]);
  const respPosRef = useRef(false);
  const respSomRef = useRef(false);
  const maxNRef = useRef(2);

  // Precisão do bloco (acertos nos dois fluxos / total de julgamentos).
  const bAcertosRef = useRef(0);
  const bJulgamentosRef = useRef(0);
  // Totais da sessão para a pontuação.
  const sHitsRef = useRef(0); // alvos marcados corretamente
  const sFalseRef = useRef(0); // marcações erradas (alarmes falsos)

  const timers = useRef<number[]>([]);
  function agendar(fn: () => void, ms: number) {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
  }
  const intervaloRef = useRef<number | null>(null);
  function limparTudo() {
    if (intervaloRef.current) clearInterval(intervaloRef.current);
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }
  useEffect(() => () => limparTudo(), []);

  // Avalia a rodada que terminou (os dois fluxos).
  function avaliarRodada(i: number) {
    const n = nRef.current;
    const alvoPos = i >= n && seqRef.current[i].pos === seqRef.current[i - n].pos;
    const alvoSom = i >= n && seqRef.current[i].som === seqRef.current[i - n].som;

    // Fluxo POSIÇÃO
    if (respPosRef.current) {
      if (alvoPos) sHitsRef.current += 1;
      else sFalseRef.current += 1;
    }
    if ((alvoPos && respPosRef.current) || (!alvoPos && !respPosRef.current)) bAcertosRef.current += 1;

    // Fluxo SOM
    if (respSomRef.current) {
      if (alvoSom) sHitsRef.current += 1;
      else sFalseRef.current += 1;
    }
    if ((alvoSom && respSomRef.current) || (!alvoSom && !respSomRef.current)) bAcertosRef.current += 1;

    bJulgamentosRef.current += 2; // dois julgamentos por rodada
  }

  function comecarBloco() {
    seqRef.current = gerarBloco(nRef.current);
    rodadaRef.current = -1;
    bAcertosRef.current = 0;
    bJulgamentosRef.current = 0;
    maxNRef.current = Math.max(maxNRef.current, nRef.current);
    setNivel(nRef.current);
    setBloco(blocoRef.current + 1);
    setFase('jogando');

    const avancar = () => {
      if (rodadaRef.current >= 0) avaliarRodada(rodadaRef.current);
      rodadaRef.current += 1;

      if (rodadaRef.current >= seqRef.current.length) {
        terminarBloco();
        return;
      }
      respPosRef.current = false;
      respSomRef.current = false;
      setMarcado({ pos: false, som: false });
      const estimulo = seqRef.current[rodadaRef.current];
      setPosAcesa(estimulo.pos);
      tocarNota(estimulo.som); // fluxo auditivo
      agendar(() => setPosAcesa(null), TEMPO_ACESO);
    };

    avancar();
    intervaloRef.current = window.setInterval(avancar, TEMPO_RODADA);
  }

  function terminarBloco() {
    if (intervaloRef.current) clearInterval(intervaloRef.current);
    setPosAcesa(null);

    // Regra adaptativa (estilo Jaeggi): ≥90% sobe o N, <70% desce.
    const precisao = bJulgamentosRef.current ? bAcertosRef.current / bJulgamentosRef.current : 0;
    if (precisao >= 0.9) nRef.current += 1;
    else if (precisao < 0.7) nRef.current = Math.max(1, nRef.current - 1);

    blocoRef.current += 1;
    if (blocoRef.current >= BLOCOS) {
      finalizar();
    } else {
      setFase('descanso');
      agendar(() => comecarBloco(), TEMPO_DESCANSO);
    }
  }

  function finalizar() {
    setFase('fim');
    const pontos = Math.max(0, sHitsRef.current - sFalseRef.current);
    onFinish({ score: pontos, detail: `Nível máx: N${maxNRef.current}` });
  }

  // Marca um dos fluxos como "igual" (uma vez por rodada).
  function marcar(fluxo: 'pos' | 'som') {
    if (fase !== 'jogando' || rodadaRef.current < 0) return;
    if (fluxo === 'pos') {
      if (respPosRef.current) return;
      respPosRef.current = true;
      setMarcado((m) => ({ ...m, pos: true }));
    } else {
      if (respSomRef.current) return;
      respSomRef.current = true;
      setMarcado((m) => ({ ...m, som: true }));
    }
  }

  function alternarSom() {
    const novo = !somLigado;
    setSomLigado(novo);
    setSoundOn(novo);
  }

  if (fase === 'intro') {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="max-w-md text-slate-300">
          A cada rodada uma <strong>posição</strong> acende E uma <strong>nota</strong> toca.
          Marque <strong>"Posição"</strong> se a posição repete a de N atrás, e{' '}
          <strong>"Som"</strong> se a nota repete a de N atrás. Começa em <strong>N = 2</strong> e
          se ajusta ao seu desempenho. 🎧 Use com som!
        </p>
        <button
          onClick={() => {
            resumeAudio(); // destrava o áudio no gesto do usuário
            nRef.current = 2;
            blocoRef.current = 0;
            sHitsRef.current = 0;
            sFalseRef.current = 0;
            maxNRef.current = 2;
            comecarBloco();
          }}
          className="rounded-xl bg-fuchsia-500 px-8 py-3 text-lg font-bold text-white transition hover:bg-fuchsia-400"
        >
          Começar
        </button>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex w-full max-w-xs items-center justify-between text-sm text-slate-400">
        <span>
          Bloco {bloco}/{BLOCOS}
        </span>
        <div className="flex items-center gap-3">
          <span className="font-semibold text-fuchsia-300">N{nivel}</span>
          <button
            onClick={alternarSom}
            aria-label={somLigado ? 'Desligar som' : 'Ligar som'}
            className="rounded-md px-1 text-base hover:bg-slate-700"
          >
            {somLigado ? '🔊' : '🔇'}
          </button>
        </div>
      </div>

      <p className="h-5 text-sm text-slate-400">
        {fase === 'descanso' ? 'Próximo bloco começando...' : `Combine com ${nivel} atrás`}
      </p>

      {/* Grade 3x3: a célula acesa é a posição atual. */}
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: 9 }, (_, i) => (
          <div
            key={i}
            className={`h-16 w-16 rounded-xl transition-colors duration-150 sm:h-20 sm:w-20 ${
              posAcesa === i ? 'bg-fuchsia-400' : 'bg-slate-800'
            }`}
          />
        ))}
      </div>

      {/* Dois botões: um por fluxo (posição e som). */}
      <div className="grid w-full max-w-xs grid-cols-2 gap-3">
        <button
          onClick={() => marcar('pos')}
          disabled={fase !== 'jogando'}
          className={`rounded-2xl py-4 text-lg font-bold transition ${
            marcado.pos ? 'bg-fuchsia-500 text-white' : 'bg-slate-700 text-white hover:bg-slate-600'
          }`}
        >
          📍 Posição
        </button>
        <button
          onClick={() => marcar('som')}
          disabled={fase !== 'jogando'}
          className={`rounded-2xl py-4 text-lg font-bold transition ${
            marcado.som ? 'bg-cyan-500 text-white' : 'bg-slate-700 text-white hover:bg-slate-600'
          }`}
        >
          🔊 Som
        </button>
      </div>
    </div>
  );
}
