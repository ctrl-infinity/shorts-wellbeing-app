import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#0F0F0F',
          surface: '#1A1A1A',
          text: '#FFFFFF',
          'text-secondary': '#AAAAAA',
          cta: '#FF0000',
          toggle: '#3EA6FF',
        },
      },
    },
  },
  plugins: [],
}

export default config
