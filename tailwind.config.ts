import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        cinzel: ['var(--font-cinzel)', 'serif'],
        inter: ['var(--font-inter)', 'sans-serif'],
      },
      colors: {
        parchment: '#F5F0E8',
        card: '#EDE8DC',
        gold: '#C8A96E',
        'gold-dark': '#8B6914',
        brown: '#2C1810',
        'brown-muted': '#6B5744',
        border: '#D4C5A9',
      },
    },
  },
  plugins: [],
}

export default config
