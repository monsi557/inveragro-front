import { heroui } from '@heroui/theme';
import { nextui } from '@nextui-org/react';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    './node_modules/@nextui-org/theme/dist/**/*.{js,ts,jsx,tsx}',
    './node_modules/@heroui/theme/dist/components/modal.js',
  ],
  theme: {
    extend: {
      backgroundImage: {
        '404-image': "url('/statics/error/404.avif')",
        '500-image': "url('/statics/error/500.avif')",
      },
    },
  },
  darkMode: 'class',
  plugins: [
    nextui({ addCommonColors: true }),
    heroui(),
  ],
};
