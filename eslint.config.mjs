import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

/**
 * Game data, game rules and the PDF wrapper stay free of React, Next.js and the page,
 * so they can be tested alone and reused by a mobile app later (ADR 0001).
 */
const frameworkFree = {
  files: ['src/content/**', 'src/core/**', 'src/art/**', 'src/certificate/pdf.ts', 'src/certificate/layout.ts'],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          { group: ['react', 'react-dom', 'react/*', 'react-dom/*', 'next', 'next/*'], message: 'Keep this folder free of React and Next.js.' },
          { group: ['@/app/*', '@/components/*', '@/lib/*'], message: 'Shared code must not depend on the app.' },
        ],
      },
    ],
    'no-restricted-globals': [
      'error',
      ...['window', 'document', 'localStorage', 'sessionStorage', 'navigator', 'location'].map((name) => ({
        name,
        message: 'Keep this folder free of the page. Pass what you need in.',
      })),
    ],
  },
};

const config = [
  { ignores: ['.next/**', 'out/**', '.wrangler/**', 'legacy/**', 'node_modules/**', 'playwright-report/**', 'test-results/**', 'next-env.d.ts'] },
  ...nextVitals,
  ...nextTs,
  frameworkFree,
  {
    files: ['tests/**'],
    rules: { '@typescript-eslint/no-explicit-any': 'off', 'react-hooks/rules-of-hooks': 'off' },
  },
];

export default config;
