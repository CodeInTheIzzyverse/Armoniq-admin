import '@testing-library/jest-dom/vitest';

if (typeof globalThis.ResizeObserver === 'undefined') {
	class ResizeObserverMock {
		observe() {
			// noop for JSDOM
		}
		unobserve() {
			// noop for JSDOM
		}
		disconnect() {
			// noop for JSDOM
		}
	}
	globalThis.ResizeObserver = ResizeObserverMock;
}
