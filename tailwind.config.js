/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: 'rgb(var(--color-ink) / <alpha-value>)',
        vault: {
          DEFAULT: 'rgb(var(--color-vault) / <alpha-value>)',
          light: 'rgb(var(--color-vault-light) / <alpha-value>)',
          dark: 'rgb(var(--color-vault-dark) / <alpha-value>)',
        },
        parchment: 'rgb(var(--color-parchment) / <alpha-value>)',
        parchment2: 'rgb(var(--color-parchment2) / <alpha-value>)',
        seal: 'rgb(var(--color-seal) / <alpha-value>)',
        verified: 'rgb(var(--color-verified) / <alpha-value>)',
        pending: 'rgb(var(--color-pending) / <alpha-value>)',
        rejected: 'rgb(var(--color-rejected) / <alpha-value>)',
      },
      fontFamily: {
        serif: ['"Fraunces"', 'ui-serif', 'Georgia', 'serif'],
        sans: ['"IBM Plex Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        vault: '0 1px 2px rgba(14,22,38,0.06), 0 1px 0 rgba(14,22,38,0.04)',
      },
      backgroundImage: {
        'seal-lines': 'repeating-linear-gradient(135deg, rgba(28,58,95,0.05) 0px, rgba(28,58,95,0.05) 1px, transparent 1px, transparent 8px)',
      },
    },
  },
  plugins: [],
}
