import js from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import reactHooksPlugin from 'eslint-plugin-react-hooks';
import reactPlugin from 'eslint-plugin-react';
import typescriptPlugin from '@typescript-eslint/eslint-plugin';
import typescriptParser from '@typescript-eslint/parser';

export default [
  js.configs.recommended,
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
          languageOptions: {
        parser: typescriptParser,
        parserOptions: {
          ecmaVersion: 'latest',
          sourceType: 'module',
          ecmaFeatures: {
            jsx: true,
          },
        },
        globals: {
          // Browser globals
          window: 'readonly',
          document: 'readonly',
          console: 'readonly',
          alert: 'readonly',
          confirm: 'readonly',
          fetch: 'readonly',
          setTimeout: 'readonly',
          clearTimeout: 'readonly',
          setInterval: 'readonly',
          clearInterval: 'readonly',
          
          // Node.js globals
          process: 'readonly',
          
          // React globals
          React: 'readonly',
          
          // DOM types
          HTMLDivElement: 'readonly',
          HTMLButtonElement: 'readonly',
          HTMLInputElement: 'readonly',
          HTMLTextAreaElement: 'readonly',
          HTMLVideoElement: 'readonly',
          HTMLFormElement: 'readonly',
          HTMLAnchorElement: 'readonly',
          
          // Other globals
          CustomEvent: 'readonly',
          MouseEvent: 'readonly',
          Node: 'readonly',
          File: 'readonly',
          FileList: 'readonly',
          FileReader: 'readonly',
          FormData: 'readonly',
          Buffer: 'readonly',
          MediaQueryListEvent: 'readonly',
          SVGElement: 'readonly',
          localStorage: 'readonly',
          HTMLSelectElement: 'readonly',
          URL: 'readonly',
          require: 'readonly',
        },
      },
    plugins: {
      '@typescript-eslint': typescriptPlugin,
      'react': reactPlugin,
      'react-hooks': reactHooksPlugin,
      '@next/next': nextPlugin,
    },
    rules: {
      // TypeScript rules
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': 'warn',
      '@typescript-eslint/no-empty-object-type': 'warn',
      
      // React rules
      'react/no-unescaped-entities': 'warn',
      'react-hooks/exhaustive-deps': 'warn',
      
      // Next.js rules
      '@next/next/no-img-element': 'warn',
      '@next/next/no-html-link-for-pages': 'warn',
      
      // General rules
      'no-console': 'warn',
      'prefer-const': 'warn',
    },
  },
  {
    ignores: [
      'node_modules/**',
      '.next/**',
      'out/**',
      'dist/**',
      'build/**',
    ],
  },
];
