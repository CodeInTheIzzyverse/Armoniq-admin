import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	broadcastSessionEvent,
	subscribeToSessionEvents,
} from '@/lib/session-broadcast';

describe('session-broadcast utilities', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it('broadcasts and receives events through BroadcastChannel when available', () => {
		const instances = new Set<MockBroadcastChannel>();
		const posted: unknown[] = [];

		class MockBroadcastChannel {
			onmessage: ((event: MessageEvent) => void) | null = null;
			constructor() {
				instances.add(this);
			}
			postMessage(payload: unknown) {
				posted.push(payload);
				instances.forEach((instance) => {
					if (instance !== this && instance.onmessage) {
						instance.onmessage(
							new MessageEvent('message', { data: payload }),
						);
					}
				});
			}
			close() {
				instances.delete(this);
			}
		}

		vi.stubGlobal('BroadcastChannel', MockBroadcastChannel);

		const received: string[] = [];
		const unsubscribe = subscribeToSessionEvents((event) => {
			received.push(event);
		});

		broadcastSessionEvent('logout');
		broadcastSessionEvent('session_expired');

		expect(posted.length).toBe(2);
		expect(received).toEqual(['logout', 'session_expired']);

		unsubscribe();
		broadcastSessionEvent('login');
		expect(received).toEqual(['logout', 'session_expired']);
	});

	it('falls back to window storage events when BroadcastChannel is unavailable', () => {
		vi.stubGlobal('BroadcastChannel', undefined);

		const received: string[] = [];
		const unsubscribe = subscribeToSessionEvents((event) => {
			received.push(event);
		});

		const payload = JSON.stringify({
			type: 'session_expired',
			timestamp: Date.now(),
		});

		window.dispatchEvent(
			new StorageEvent('storage', {
				key: 'armoniq-admin-session-event',
				newValue: payload,
			}),
		);

		// Ignore unrelated or malformed storage events
		window.dispatchEvent(
			new StorageEvent('storage', {
				key: 'other-key',
				newValue: payload,
			}),
		);
		window.dispatchEvent(
			new StorageEvent('storage', {
				key: 'armoniq-admin-session-event',
				newValue: 'not-json',
			}),
		);

		expect(received).toEqual(['session_expired']);

		broadcastSessionEvent('login');
		unsubscribe();
	});
});
