import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
	plugins: [react()],
	resolve: {
		alias: {
			'@': path.resolve(__dirname, './'),
			'@components': path.resolve(__dirname, './components'),
			'@constants': path.resolve(__dirname, './constants'),
			'@hooks': path.resolve(__dirname, './hooks'),
			'@lib': path.resolve(__dirname, './lib'),
			'@services': path.resolve(__dirname, './services'),
			'@store': path.resolve(__dirname, './store'),
			'@styles': path.resolve(__dirname, './styles'),
			'@types': path.resolve(__dirname, './types'),
		},
	},
	test: {
		environment: 'jsdom',
		globals: true,
		setupFiles: ['./vitest.setup.ts'],
		include: ['**/*.{test,spec}.{ts,tsx}'],
		exclude: ['node_modules', '.next', '**/e2e/**'],
		coverage: {
			provider: 'v8',
			reporter: ['text', 'json', 'html', 'lcov'],
			exclude: [
				'node_modules/**',
				'.next/**',
				'tests/**',
				'**/*.d.ts',
				'**/*.config.{ts,js,mjs}',
				'vitest.setup.ts',
				'types/**',
				'**/index.ts',
				'app/**/page.tsx',
				'app/layout.tsx',
				'app/loading.tsx',
				'app/error.tsx',
				'app/not-found.tsx',
			],
			thresholds: {
				lines: 80,
				functions: 80,
				branches: 80,
				statements: 80,
			},
		},
	},
});
