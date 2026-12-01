export type SessionBroadcastEvent = 'logout' | 'session_expired' | 'login';

const CHANNEL_NAME = 'armoniq-admin-session';
const STORAGE_KEY = 'armoniq-admin-session-event';

export function broadcastSessionEvent(event: SessionBroadcastEvent): void {
	if (typeof window === 'undefined') {
		return;
	}

	if (typeof BroadcastChannel !== 'undefined') {
		try {
			const channel = new BroadcastChannel(CHANNEL_NAME);
			channel.postMessage({ type: event, timestamp: Date.now() });
			channel.close();
			return;
		} catch {
			// Fall back to storage event below
		}
	}

	try {
		window.localStorage.setItem(
			STORAGE_KEY,
			JSON.stringify({ type: event, timestamp: Date.now() }),
		);
		window.localStorage.removeItem(STORAGE_KEY);
	} catch {
		// Ignore storage restrictions in private browsing modes
	}
}

export function subscribeToSessionEvents(
	listener: (event: SessionBroadcastEvent) => void,
): () => void {
	if (typeof window === 'undefined') {
		return () => undefined;
	}

	let channel: BroadcastChannel | null = null;

	if (typeof BroadcastChannel !== 'undefined') {
		try {
			channel = new BroadcastChannel(CHANNEL_NAME);
			channel.onmessage = (message: MessageEvent<{ type?: SessionBroadcastEvent }>) => {
				if (message.data?.type) {
					listener(message.data.type);
				}
			};
		} catch {
			channel = null;
		}
	}

	const handleStorage = (event: StorageEvent) => {
		if (event.key !== STORAGE_KEY || !event.newValue) {
			return;
		}
		try {
			const parsed = JSON.parse(event.newValue) as {
				type?: SessionBroadcastEvent;
			};
			if (parsed.type) {
				listener(parsed.type);
			}
		} catch {
			// Ignore malformed payloads
		}
	};

	window.addEventListener('storage', handleStorage);

	return () => {
		window.removeEventListener('storage', handleStorage);
		channel?.close();
	};
}
