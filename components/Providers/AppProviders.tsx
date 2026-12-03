'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { hasAdminAccess } from '@/constants/permissions';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import { createQueryClient } from '@/lib/query-client';
import { broadcastSessionEvent } from '@/lib/session-broadcast';
import { registerHttpClientAuthCallbacks } from '@/services/api/http-client';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import { ToastContainer } from '@/components/UI/Toast/ToastContainer';

export interface AppProvidersProps {
	children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
	const [queryClient] = useState(() => createQueryClient());
	const theme = useUiStore((state) => state.theme);

	useEffect(() => {
		const root = document.documentElement;
		if (theme === 'system') {
			delete root.dataset.theme;
		} else {
			root.dataset.theme = theme;
		}
	}, [theme]);

	useEffect(() => {
		registerHttpClientAuthCallbacks({
			onUnauthorized: () => {
				const authState = useAuthStore.getState();
				const hadActiveSession =
					authState.status === 'authenticated' ||
					authState.user !== null;

				if (hadActiveSession) {
					authState.markSessionExpired();
					broadcastSessionEvent('session_expired');
					useUiStore.getState().addToast({
						title: 'Session expired',
						description: 'Please sign in again to continue.',
						variant: 'warning',
					});
				} else {
					authState.clearSession();
				}

				queryClient.clear();
			},
			onForbidden: () => {
				const authState = useAuthStore.getState();
				if (authState.user && hasAdminAccess(authState.user.role)) {
					useUiStore.getState().addToast({
						title: 'Action not allowed',
						description:
							'You do not have permission to perform this action.',
						variant: 'warning',
					});
					return;
				}
				authState.markForbidden();
			},
		});
	}, [queryClient]);

	return (
		<QueryClientProvider client={queryClient}>
			<FaviconSync />
			{children}
			<ToastContainer />
		</QueryClientProvider>
	);
}

function FaviconSync() {
	const { data: settings } = useStoreSettings();

	useEffect(() => {
		const rawFavicon = settings?.favicon?.trim();
		if (
			!rawFavicon ||
			(!rawFavicon.startsWith('https://') &&
				!rawFavicon.startsWith('http://'))
		) {
			return;
		}
		let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
		if (!link) {
			link = document.createElement('link');
			link.rel = 'icon';
			document.head.appendChild(link);
		}
		link.href = rawFavicon;
	}, [settings?.favicon]);

	return null;
}
