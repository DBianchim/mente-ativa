import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configuração do Vite (a ferramenta que roda e empacota o projeto).
// O plugin do React habilita o suporte a componentes .tsx.
export default defineConfig({
  plugins: [react()],
});
