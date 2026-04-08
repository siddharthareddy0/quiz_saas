/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Poppins', 'ui-sans-serif', 'system-ui'],
        heading: ['Poppins', 'Inter', 'ui-sans-serif', 'system-ui'],
      },
      colors: {
        navy: {
          900: '#0A1F44',
          800: '#0D2857',
          700: '#10316B',
          600: '#143D82',
          500: '#1A4D9E',
        },
        primary: {
          DEFAULT: '#0A1F44',
          light: '#4DA6FF',
        },
        ink: {
          900: '#0B1220',
          800: '#121B2E',
          700: '#1B2740',
          500: '#41506A',
          300: '#93A3BF',
          200: '#C7D2EA',
          100: '#E8EEF9',
        },
      },
      boxShadow: {
        soft: '0 10px 30px rgba(15, 23, 42, 0.08)',
        lift: '0 16px 50px rgba(15, 23, 42, 0.14)',
        card: '0 4px 20px rgba(10, 31, 68, 0.08)',
        'card-hover': '0 8px 30px rgba(10, 31, 68, 0.12)',
      },
      borderRadius: {
        xl2: '1.25rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      backgroundImage: {
        'pastel-radial': 'radial-gradient(1200px circle at 10% 10%, rgba(59,130,246,0.18), transparent 50%), radial-gradient(900px circle at 80% 20%, rgba(236,72,153,0.14), transparent 55%), radial-gradient(1000px circle at 40% 90%, rgba(34,197,94,0.12), transparent 55%)',
        'gradient-navy': 'linear-gradient(135deg, #0A1F44 0%, #143D82 100%)',
        'gradient-accent': 'linear-gradient(135deg, #0A1F44 0%, #4DA6FF 100%)',
      },
    },
  },
  plugins: [],
};
