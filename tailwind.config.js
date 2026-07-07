/** @type {import('tailwindcss').Config} */
// Tailwind é a biblioteca de estilos. Aqui dizemos em quais arquivos ele deve
// procurar as classes que usamos (para gerar só o CSS necessário).
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
};
