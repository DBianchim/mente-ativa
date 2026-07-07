# 🧠 Mente Ativa

Jogo web de **treino mental**: exercícios rápidos de **lógica, memória,
matemática e atenção**. Feito com React + Vite + TypeScript + TailwindCSS.

O progresso (recordes) fica salvo apenas no seu navegador — não precisa de login.

## Como rodar

Você precisa ter o [Node.js](https://nodejs.org) instalado (versão 18 ou maior).

```bash
cd mente-ativa
npm install      # instala as dependências (só na primeira vez)
npm run dev      # inicia o servidor de desenvolvimento
```

Depois abra o endereço que aparecer no terminal (normalmente
`http://localhost:5173`).

Para gerar a versão final (otimizada) do site:

```bash
npm run build    # gera a pasta dist/
npm run preview  # testa a versão final localmente
```

## Treino do Dia 🔥

Na tela inicial há o **Treino do Dia**: uma sequência fixa de 3 jogos de domínios
cognitivos variados, sorteada de forma determinística pela data (igual para o dia
todo). Concluir o treino mantém a sua **sequência de dias** (streak) — pensada para
criar o hábito de treinar um pouco todo dia.

## Minha Evolução 📊

A tela **Minha Evolução** mostra, a partir do histórico salvo no navegador:
dias seguidos, maior sequência, total de partidas, um gráfico de atividade dos
últimos 14 dias, o progresso por domínio cognitivo e os recordes por jogo.

## Os jogos

Os exercícios cobrem os **5 domínios cognitivos** usados por programas com base
científica (memória, atenção, velocidade, raciocínio e flexibilidade):

| Jogo | Domínio | O que treina | Inspiração científica |
| --- | --- | --- | --- |
| 🧠 Siga a Sequência | Memória | Memória de curto prazo | Genius/Simon |
| 🎯 Dual N-Back | Memória | Memória de trabalho — fluxo visual + sonoro 🎧 (adaptativo) | Jaeggi et al. (2008) |
| 👁️ Cor Certa | Atenção | Foco e inibição | Teste de Stroop |
| 🚦 Sinal | Atenção | Inibição de resposta + atenção sustentada | Go/No-Go |
| ➗ Conta Rápida | Velocidade | Cálculo mental sob pressão de tempo | Treino de velocidade (estudo ACTIVE) |
| 🧩 Qual é o Próximo? | Lógica | Reconhecimento de padrões e raciocínio | Sequências/raciocínio fluido |
| 🔄 Troca de Regra | Flexibilidade | Alternância de tarefa (set-shifting) | Função executiva (estilo Wisconsin) |

> **Nota honesta:** estes jogos melhoram bastante a habilidade *nas próprias tarefas*,
> mas meta-análises mostram que a "transferência" para a inteligência geral no dia a
> dia é limitada e debatida. Encare como um hábito saudável e divertido. (Veja a nota
> "Sobre a ciência" dentro do app.)

## Como adicionar um jogo novo

A arquitetura foi feita para crescer. Para criar um minijogo:

1. Crie o componente em `src/games/<categoria>/SeuJogo.tsx`. Ele recebe a prop
   `onFinish(result)` (veja o tipo `GameProps` em `src/types.ts`) e a chama
   quando a partida termina, passando a pontuação.
2. Importe-o em `src/games/registry.ts` e adicione uma entrada na lista `GAMES`.

Pronto — ele aparece sozinho no menu, com card e recorde.

Para criar uma **trilha/categoria nova** (ex.: Economia, Empreendedorismo):
adicione o nome em `GameCategory` (`src/types.ts`) e em `CATEGORY_INFO` /
`CATEGORY_ORDER` (`src/games/registry.ts`).

## Estrutura do projeto

```
src/
├── App.tsx              # navegação: menu → jogo → resultado
├── types.ts             # tipos compartilhados
├── lib/storage.ts       # salvar/ler do navegador (localStorage)
├── hooks/               # useGameTimer (cronômetro), useProgress (recordes)
├── components/          # Home, GameShell (moldura), ResultScreen
└── games/
    ├── registry.ts      # LISTA CENTRAL de jogos — comece por aqui
    ├── logic/ memory/ math/ attention/   # um arquivo por jogo
```
