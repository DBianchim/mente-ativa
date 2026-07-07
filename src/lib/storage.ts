// Funções utilitárias para ler e gravar no localStorage do navegador.
// Usamos try/catch porque o localStorage pode estar desativado, cheio,
// ou conter dados corrompidos — e nesses casos não queremos quebrar o app.

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function save<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Se não der para salvar, apenas ignoramos (o jogo continua funcionando).
  }
}
