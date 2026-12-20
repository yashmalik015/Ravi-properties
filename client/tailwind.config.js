/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          950: '#0d221b',
          900: '#133026',
          800: '#1b4335',
          700: '#245845',
          600: '#2d6a4f',
          100: '#e6efe9',
          50: '#f3f7f4',
        },
        gold: {
          700: '#8d682a',
          600: '#a87e38',
          500: '#c49a52',
          400: '#d5b275',
          100: '#f6eedc',
          50: '#fbf8f1',
        },
        ivory: '#fafaf8',
        stone: {
          line: '#e6e3dd',
          muted: '#575a58',
          ink: '#1c1e1d',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(19, 48, 38, 0.06)',
        card: '0 2px 14px rgba(19, 48, 38, 0.05)',
        elevated: '0 20px 50px rgba(19, 48, 38, 0.12)',
      },
    },
  },
  plugins: [],
};
