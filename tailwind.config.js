/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        brand: {
          primary:   '#1d4ed8',
          secondary: '#1e40af',
          muted:     '#dbeafe',
        },
        tier: {
          bagus:        '#16a34a',
          bagus_bg:     '#dcfce7',
          lumayan:      '#ca8a04',
          lumayan_bg:   '#fef9c3',
          paspasan:     '#ea580c',
          paspasan_bg:  '#ffedd5',
          berat:        '#dc2626',
          berat_bg:     '#fee2e2',
        },
        status: {
          surplus:   '#16a34a',
          cukup:     '#2563eb',
          paspasan:  '#ea580c',
          defisit:   '#dc2626',
        },
        neutral: {
          50:  '#fafaf8',
          100: '#f5f5f0',
          200: '#e8e8e0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
        },
      },
    },
  },
  plugins: [],
}
