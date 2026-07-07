import type { ReactNode } from 'react';

// Moldura comum usada em volta de todo minijogo: cabeçalho com o título do jogo
// e um botão "Sair" que volta para a tela inicial. Mantém o visual consistente.
interface GameShellProps {
  title: string;
  emoji: string;
  onExit: () => void;
  children: ReactNode;
}

export function GameShell({ title, emoji, onExit, children }: GameShellProps) {
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col px-4 py-6">
      <header className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-bold">
          <span className="mr-2">{emoji}</span>
          {title}
        </h2>
        <button
          onClick={onExit}
          className="rounded-lg bg-slate-700 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:bg-slate-600"
        >
          ← Sair
        </button>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center">{children}</main>
    </div>
  );
}
