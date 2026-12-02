import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier/flat'

const restrict = (...patterns) => ({
  'no-restricted-imports': ['error', { patterns }],
})

const noData = {
  group: ['@/data/*', '@/data/**'],
  message: 'Read content through @/lib/content and bookings through @/features/booking.',
}

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
    },
  },
  // Only the two gateways may know where the data comes from (ARQUITECTURA.md, 4.1).
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/data/**', 'src/lib/content/**', 'src/features/booking/repository.ts'],
    rules: restrict(noData),
  },
  {
    files: ['src/domain/**/*.ts'],
    rules: restrict({
      group: ['@/*', 'next', 'next/*', 'react', 'react-dom'],
      message: 'The domain depends on nothing else.',
    }),
  },
  prettier,
  globalIgnores(['.next/**', 'next-env.d.ts', 'playwright-report/**', 'test-results/**']),
])

export default eslintConfig
